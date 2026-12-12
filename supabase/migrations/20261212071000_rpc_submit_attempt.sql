-- ============================================================================
-- Migrasi 40 (rpc_submit_attempt) — TASK-47 (RPC-09, Kuis Gelombang 1)
-- TECH_SPEC §4.2, §4.3, §5.4, FR-SCO-01/02, FR-INT-03/05
--
-- Berisi 1 helper internal & 1 RPC publik:
--   1. app_internal.can_auto_submit_integrity(attempt_id)
--      -> memverifikasi syarat server untuk p_reason = 'auto_integrity':
--         total bobot kategori 'keras' >= 5 DAN ada event 'grace_warning_shown'.
--   2. public.submit_attempt(p_token, p_attempt_id, p_payload,
--                            p_idempotency_key, p_integrity_events, p_reason)
--      -> guard idempotensi + rate limit + lock attempt FOR UPDATE,
--         hitung durasi otoritatif server & flag dugaan_spoofing (> 3 detik),
--         validasi auto_integrity, dan finalisasi attempt Kuis in_progress.
--         (Dispatch game non-Kuis ditambahkan pada Gelombang 2 / TASK-52.)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Helper: cek syarat server untuk auto_integrity (bobot keras >= 5 + grace)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION app_internal.can_auto_submit_integrity(p_attempt_id uuid)
RETURNS boolean
LANGUAGE sql STABLE
SET search_path = ''
AS $$
  SELECT
    COALESCE(sum(ie.bobot) FILTER (WHERE ie.kategori = 'keras'), 0) >= 5
    AND COALESCE(bool_or(ie.jenis = 'grace_warning_shown'), false)
  FROM public.integrity_events ie
  WHERE ie.attempt_id = p_attempt_id;
$$;

REVOKE ALL ON FUNCTION app_internal.can_auto_submit_integrity(uuid) FROM PUBLIC, anon, authenticated;

COMMENT ON FUNCTION app_internal.can_auto_submit_integrity(uuid) IS
'True bila total bobot keras di DB >= 5 DAN ada event grace_warning_shown (syarat auto_integrity).';

-- ----------------------------------------------------------------------------
-- 2. RPC-09: public.submit_attempt (Kuis Gelombang 1)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.submit_attempt(
  p_token text,
  p_attempt_id uuid,
  p_payload jsonb,
  p_idempotency_key uuid,
  p_integrity_events jsonb DEFAULT '[]',
  p_reason text DEFAULT 'normal'
)
RETURNS jsonb
LANGUAGE plpgsql VOLATILE SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_now timestamptz := clock_timestamp();
  v_participant record;
  v_saved_response jsonb;
  v_attempt record;
  v_submit_allowed boolean;
  v_client_dur_ms bigint := NULL;
  v_server_dur_ms bigint;
  v_integrity_err text;
  v_final_status text := 'submitted';
  v_fin jsonb;
  v_response jsonb;
BEGIN
  -- 1. Verifikasi token peserta & pastikan idempotency_key ada
  IF p_token IS NULL OR btrim(p_token) = '' THEN
    RETURN app_internal.err('INVALID_PARTICIPANT_TOKEN');
  END IF;

  SELECT p.id, p.session_id, p.capability_flags
  INTO v_participant
  FROM public.participants p
  WHERE p.participant_token_hash = app_internal.hash_token(p_token)
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN app_internal.err('INVALID_PARTICIPANT_TOKEN');
  END IF;

  IF p_idempotency_key IS NULL THEN
    RETURN app_internal.err(
      'VALIDATION_ERROR',
      NULL,
      jsonb_build_object(
        'fields',
        jsonb_build_array(
          jsonb_build_object('field', 'idempotency_key', 'message', 'Kunci idempotensi wajib disertakan.')
        )
      )
    );
  END IF;

  -- 2. Cek idempotensi jalur cepat (retry jaringan tidak memakan kuota rate limit)
  SELECT ik.response
  INTO v_saved_response
  FROM public.idempotency_keys ik
  WHERE ik.participant_id = v_participant.id
    AND ik.key = p_idempotency_key;

  IF FOUND THEN
    RETURN v_saved_response;
  END IF;

  -- 3. Rate limit per token peserta: 60 submit/menit
  IF NOT app_internal.hit_rate_limit('answer', v_participant.id::text, 60, v_now) THEN
    RETURN app_internal.err('RATE_LIMIT_EXCEEDED');
  END IF;

  -- 4. Lock baris attempt FOR UPDATE (hanya 1 baris siswa, aman konkurensi)
  IF p_attempt_id IS NULL THEN
    RETURN app_internal.err('ATTEMPT_NOT_FOUND');
  END IF;

  SELECT
    a.id,
    a.session_id,
    a.status,
    a.max_score,
    a.verification_level,
    a.started_at,
    s.game_type,
    s.status AS session_status,
    s.integrity_level,
    s.expires_at,
    s.closed_at
  INTO v_attempt
  FROM public.attempts a
  JOIN public.sessions s ON s.id = a.session_id
  WHERE a.id = p_attempt_id
    AND a.participant_id = v_participant.id
  FOR UPDATE OF a;

  IF NOT FOUND THEN
    RETURN app_internal.err('ATTEMPT_NOT_FOUND');
  END IF;

  -- Cek ulang idempotensi setelah lock untuk klik ganda di milidetik sama
  SELECT ik.response
  INTO v_saved_response
  FROM public.idempotency_keys ik
  WHERE ik.participant_id = v_participant.id
    AND ik.key = p_idempotency_key;

  IF FOUND THEN
    RETURN v_saved_response;
  END IF;

  IF v_attempt.status <> 'in_progress' THEN
    RETURN app_internal.err('ATTEMPT_ALREADY_SUBMITTED');
  END IF;

  SELECT e.submit_allowed
  INTO v_submit_allowed
  FROM app_internal.effective_status(
    v_attempt.session_status,
    v_attempt.expires_at,
    v_attempt.closed_at,
    v_now
  ) e;

  IF v_submit_allowed IS NOT TRUE THEN
    RETURN app_internal.err('SESSION_ENDED');
  END IF;

  -- 5. Validasi p_payload, p_reason, dan client_duration_ms opsional
  IF p_payload IS NULL OR jsonb_typeof(p_payload) IS DISTINCT FROM 'object' THEN
    RETURN app_internal.err(
      'VALIDATION_ERROR',
      NULL,
      jsonb_build_object(
        'fields',
        jsonb_build_array(
          jsonb_build_object('field', 'payload', 'message', 'Payload submit harus berupa objek JSON.')
        )
      )
    );
  END IF;

  IF p_reason IS NULL OR p_reason NOT IN ('normal', 'auto_integrity') THEN
    RETURN app_internal.err(
      'VALIDATION_ERROR',
      NULL,
      jsonb_build_object(
        'fields',
        jsonb_build_array(
          jsonb_build_object('field', 'reason', 'message', 'Alasan submit harus normal atau auto_integrity.')
        )
      )
    );
  END IF;

  IF p_payload ? 'client_duration_ms'
     AND jsonb_typeof(p_payload->'client_duration_ms') IS DISTINCT FROM 'null' THEN
    IF jsonb_typeof(p_payload->'client_duration_ms') IS DISTINCT FROM 'number' THEN
      RETURN app_internal.err(
        'VALIDATION_ERROR',
        NULL,
        jsonb_build_object(
          'fields',
          jsonb_build_array(
            jsonb_build_object('field', 'payload', 'message', 'client_duration_ms harus berupa angka >= 0.')
          )
        )
      );
    END IF;

    IF (p_payload->>'client_duration_ms')::numeric < 0 THEN
      RETURN app_internal.err(
        'VALIDATION_ERROR',
        NULL,
        jsonb_build_object(
          'fields',
          jsonb_build_array(
            jsonb_build_object('field', 'payload', 'message', 'client_duration_ms harus berupa angka >= 0.')
          )
        )
      );
    END IF;

    v_client_dur_ms := least(
      2147483647::numeric,
      floor((p_payload->>'client_duration_ms')::numeric)
    )::bigint;
  END IF;

  -- Gelombang 1: finalisasi Kuis (dispatch matching/groupsort/whackamole di TASK-52)
  IF v_attempt.game_type <> 'quiz' THEN
    RETURN app_internal.err('VALIDATION_ERROR', 'Mode game ini belum didukung pada submit_attempt Gelombang 1.');
  END IF;

  -- 6. Proses batch event integritas dari klien (atomik sebelum finalisasi)
  v_integrity_err := app_internal.safe_process_integrity(
    v_attempt.id,
    v_attempt.integrity_level,
    v_participant.capability_flags,
    p_integrity_events,
    'klien'
  );

  IF v_integrity_err IS NOT NULL THEN
    RETURN app_internal.err(
      'VALIDATION_ERROR',
      'Event integritas tidak valid.',
      jsonb_build_object(
        'fields',
        jsonb_build_array(
          jsonb_build_object('field', 'integrity_events', 'message', v_integrity_err)
        )
      )
    );
  END IF;

  -- 7. Hitung durasi otoritatif server & deteksi dugaan_spoofing (selisih > 3 detik)
  v_server_dur_ms := greatest(0, floor(extract(epoch FROM (v_now - v_attempt.started_at)) * 1000)::bigint);

  IF v_client_dur_ms IS NOT NULL AND abs(v_server_dur_ms - v_client_dur_ms) > 3000 THEN
    PERFORM app_internal.process_integrity_events(
      v_attempt.id,
      v_attempt.integrity_level,
      v_participant.capability_flags,
      jsonb_build_array(
        jsonb_build_object(
          'jenis', 'dugaan_spoofing',
          'metadata', jsonb_build_object(
            'client_duration_ms', v_client_dur_ms,
            'server_duration_ms', v_server_dur_ms
          )
        )
      ),
      'server'
    );
  END IF;

  -- 8. Verifikasi p_reason = 'auto_integrity' (hanya diterima bila bobot keras >= 5 + grace)
  IF p_reason = 'auto_integrity' AND app_internal.can_auto_submit_integrity(v_attempt.id) THEN
    v_final_status := 'auto_submitted';
  ELSE
    v_final_status := 'submitted';
  END IF;

  -- 9. Finalisasi attempt Kuis, catat analitik, simpan idempotensi & kembalikan ringkasan
  v_fin := app_internal.finalize_attempt(v_attempt.id, v_final_status, NULL, v_now);

  INSERT INTO public.analytics_events (
    event_name, session_id, participant_id, ts_server, metadata
  )
  VALUES (
    'attempt_finished',
    v_attempt.session_id,
    v_participant.id,
    v_now,
    jsonb_build_object(
      'game_type', v_attempt.game_type,
      'status', v_final_status,
      'reason', CASE WHEN v_final_status = 'auto_submitted' THEN 'auto_integrity' ELSE 'normal' END,
      'skor_mentah', (v_fin->>'skor_mentah')::int,
      'duration_ms', (v_fin->>'duration_ms')::int
    )
  );

  v_response := app_internal.ok(
    jsonb_build_object(
      'attempt_id', v_attempt.id,
      'status', v_fin->>'status',
      'skor_mentah', (v_fin->>'skor_mentah')::int,
      'max_score', v_attempt.max_score,
      'score_percent', (v_fin->>'score_percent')::numeric,
      'accuracy_percent', (v_fin->>'accuracy_percent')::numeric,
      'duration_ms', (v_fin->>'duration_ms')::int,
      'verification_level', v_attempt.verification_level
    )
  );

  PERFORM app_internal.save_idempotency(
    v_participant.id,
    p_idempotency_key,
    'submit_attempt',
    v_response,
    v_now
  );

  RETURN v_response;
END;
$$;

REVOKE ALL ON FUNCTION public.submit_attempt(text, uuid, jsonb, uuid, jsonb, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_attempt(text, uuid, jsonb, uuid, jsonb, text) TO anon, authenticated;

COMMENT ON FUNCTION public.submit_attempt(text, uuid, jsonb, uuid, jsonb, text) IS
'RPC-09 finalisasi attempt (idempoten, durasi server & dugaan_spoofing >3s, verifikasi auto_integrity, Kuis Gelombang 1).';
