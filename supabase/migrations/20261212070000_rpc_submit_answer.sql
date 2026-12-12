-- ============================================================================
-- Migrasi 39 (rpc_submit_answer) — TASK-45 & TASK-46 (RPC-08, Kuis)
-- TECH_SPEC §4.2, §4.3, FR-GAME-01, FR-SCO-01/02, FR-SEC-04/09
--
-- Berisi 2 helper internal bersama (dipakai ulang oleh submit_answer & submit_attempt):
--   1. app_internal.save_idempotency(participant_id, key, rpc_name, response)
--      -> menyimpan respons idempotensi dengan TTL 24 jam.
--   2. app_internal.safe_process_integrity(attempt_id, level, caps, events, sumber)
--      -> membungkus process_integrity_events agar error P0001 menjadi kode
--         validasi bersih (HTTP 200 JSON), sekaligus rollback subtransaksi event.
--
-- Serta 1 RPC publik:
--   3. public.submit_answer(p_token, p_attempt_id, p_item_id, p_choice_id,
--                           p_idempotency_key, p_integrity_events)
--      -> idempoten (aman retry & klik ganda), rate limit 60/mnt/token,
--         nilai otoritatif dari snapshot, majukan soal / finalisasi otomatis.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Helper: simpan respons idempotensi (TTL 24 jam)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION app_internal.save_idempotency(
  p_participant_id uuid,
  p_key uuid,
  p_rpc_name text,
  p_response jsonb,
  p_now timestamptz DEFAULT clock_timestamp()
)
RETURNS void
LANGUAGE sql VOLATILE
SET search_path = ''
AS $$
  INSERT INTO public.idempotency_keys (
    participant_id,
    key,
    rpc_name,
    response,
    created_at,
    expires_at
  )
  VALUES (
    p_participant_id,
    p_key,
    p_rpc_name,
    p_response,
    COALESCE(p_now, clock_timestamp()),
    COALESCE(p_now, clock_timestamp()) + interval '24 hours'
  )
  ON CONFLICT (participant_id, key) DO NOTHING;
$$;

REVOKE ALL ON FUNCTION app_internal.save_idempotency(uuid, uuid, text, jsonb, timestamptz) FROM PUBLIC, anon, authenticated;

COMMENT ON FUNCTION app_internal.save_idempotency(uuid, uuid, text, jsonb, timestamptz) IS
'Simpan respons RPC ke public.idempotency_keys dengan TTL 24 jam (dipakai submit_answer & submit_attempt).';

-- ----------------------------------------------------------------------------
-- 2. Helper: proses event integritas secara aman (ubah P0001 -> kode error)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION app_internal.safe_process_integrity(
  p_attempt_id uuid,
  p_level text,
  p_caps text[],
  p_events jsonb,
  p_sumber text DEFAULT 'klien'
)
RETURNS text
LANGUAGE plpgsql VOLATILE
SET search_path = ''
AS $$
BEGIN
  PERFORM app_internal.process_integrity_events(
    p_attempt_id,
    p_level,
    p_caps,
    p_events,
    p_sumber
  );
  RETURN NULL;
EXCEPTION
  WHEN SQLSTATE 'P0001' THEN
    -- Subtransaksi otomatis rollback seluruh event batch ini bila ada yang tidak valid
    RETURN SQLERRM;
END;
$$;

REVOKE ALL ON FUNCTION app_internal.safe_process_integrity(uuid, text, text[], jsonb, text) FROM PUBLIC, anon, authenticated;

COMMENT ON FUNCTION app_internal.safe_process_integrity(uuid, text, text[], jsonb, text) IS
'Wrapper aman untuk process_integrity_events: mengembalikan NULL bila sukses, atau pesan P0001 bila gagal.';

-- ----------------------------------------------------------------------------
-- 3. RPC-08: public.submit_answer (Kuis)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.submit_answer(
  p_token text,
  p_attempt_id uuid,
  p_item_id text,
  p_choice_id text,
  p_idempotency_key uuid,
  p_integrity_events jsonb DEFAULT '[]'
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
  v_pub_settings jsonb;
  v_timer_detik int;
  v_konten jsonb;
  v_total_items int;
  v_current_idx int;
  v_active_item_id text;
  v_q jsonb;
  v_selected_opt jsonb;
  v_correct_choice_id text;
  v_is_correct boolean;
  v_integrity_err text;
  v_started_at timestamptz;
  v_elapsed_ms int;
  v_poin int;
  v_next_idx int;
  v_next_item_id text;
  v_next_choice_order jsonb;
  v_next_q jsonb := NULL;
  v_finished boolean := false;
  v_fin jsonb;
  v_summary jsonb := NULL;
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
          jsonb_build_object(
            'field', 'idempotency_key',
            'message', 'Kunci idempotensi wajib disertakan.'
          )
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

  -- 3. Rate limit per token peserta: 60 submit/menit (terisolasi per peserta)
  IF NOT app_internal.hit_rate_limit('answer', v_participant.id::text, 60, v_now) THEN
    RETURN app_internal.err('RATE_LIMIT_EXCEEDED');
  END IF;

  -- 4. Lock baris attempt FOR UPDATE (cegah skor ganda saat klik bersamaan)
  IF p_attempt_id IS NULL THEN
    RETURN app_internal.err('ATTEMPT_NOT_FOUND');
  END IF;

  SELECT
    a.id,
    a.session_id,
    a.status,
    a.max_score,
    a.verification_level,
    a.state,
    s.game_type,
    s.status AS session_status,
    s.integrity_level,
    s.pengaturan,
    s.content_snapshot,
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

  -- Cek ulang idempotensi setelah lock untuk menangani klik ganda di milidetik sama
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

  IF v_attempt.game_type <> 'quiz' THEN
    RETURN app_internal.err('VALIDATION_ERROR', 'submit_answer hanya berlaku untuk mode Kuis.');
  END IF;

  -- 5. Validasi soal aktif (ITEM_OUT_OF_ORDER) & pilihan jawaban (VALIDATION_ERROR)
  v_current_idx    := COALESCE((v_attempt.state->>'current_index')::int, 0);
  v_active_item_id := v_attempt.state->'item_order'->>v_current_idx;

  IF p_item_id IS NULL OR v_active_item_id IS NULL OR p_item_id <> v_active_item_id THEN
    RETURN app_internal.err('ITEM_OUT_OF_ORDER');
  END IF;

  IF p_choice_id IS NULL OR btrim(p_choice_id) = '' THEN
    RETURN app_internal.err(
      'VALIDATION_ERROR',
      NULL,
      jsonb_build_object(
        'fields',
        jsonb_build_array(
          jsonb_build_object('field', 'choice_id', 'message', 'Pilihan jawaban tidak valid.')
        )
      )
    );
  END IF;

  v_konten := CASE
    WHEN jsonb_typeof(v_attempt.content_snapshot) = 'object'
         AND jsonb_typeof(v_attempt.content_snapshot->'konten') = 'array'
      THEN v_attempt.content_snapshot->'konten'
    WHEN jsonb_typeof(v_attempt.content_snapshot) = 'array'
      THEN v_attempt.content_snapshot
    ELSE '[]'::jsonb
  END;
  v_total_items := jsonb_array_length(v_konten);

  -- Baca 1 objek soal dari snapshot sekali saja (hemat CPU di server spek kecil)
  SELECT elem
  INTO v_q
  FROM jsonb_array_elements(v_konten) AS elem
  WHERE elem->>'item_id' = v_active_item_id
  LIMIT 1;

  IF v_q IS NULL OR jsonb_typeof(v_q->'opsi') IS DISTINCT FROM 'array' THEN
    RETURN app_internal.err('ITEM_OUT_OF_ORDER');
  END IF;

  SELECT opt
  INTO v_selected_opt
  FROM jsonb_array_elements(v_q->'opsi') AS opt
  WHERE opt->>'choice_id' = p_choice_id
  LIMIT 1;

  IF v_selected_opt IS NULL THEN
    RETURN app_internal.err(
      'VALIDATION_ERROR',
      NULL,
      jsonb_build_object(
        'fields',
        jsonb_build_array(
          jsonb_build_object('field', 'choice_id', 'message', 'Pilihan jawaban tidak ditemukan pada soal ini.')
        )
      )
    );
  END IF;

  SELECT opt->>'choice_id'
  INTO v_correct_choice_id
  FROM jsonb_array_elements(v_q->'opsi') AS opt
  WHERE (opt->>'is_correct') = 'true'
  LIMIT 1;

  v_is_correct := ((v_selected_opt->>'is_correct') = 'true');

  -- 6. Proses batch event integritas SEBELUM mutasi jawaban (menjaga atomisitas penuh)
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

  -- 7. Hitung poin otoritatif dari waktu server & simpan attempt_answers
  v_pub_settings := app_internal.session_public_settings(v_attempt.pengaturan);
  v_timer_detik  := CASE
    WHEN v_pub_settings ? 'timer_detik' AND jsonb_typeof(v_pub_settings->'timer_detik') = 'number'
      THEN (v_pub_settings->>'timer_detik')::int
    ELSE NULL
  END;

  SELECT aa.server_started_at
  INTO v_started_at
  FROM public.attempt_answers aa
  WHERE aa.attempt_id = v_attempt.id
    AND aa.item_ref = v_active_item_id;

  IF FOUND THEN
    v_elapsed_ms := least(
      2147483647,
      greatest(0, floor(extract(epoch FROM (v_now - v_started_at)) * 1000)::bigint)
    )::int;
    v_poin := app_internal.quiz_points(v_is_correct, v_timer_detik, v_elapsed_ms);

    UPDATE public.attempt_answers
    SET jawaban_diberikan  = jsonb_build_object('choice_id', p_choice_id),
        is_correct         = v_is_correct,
        poin               = v_poin,
        server_answered_at = v_now,
        duration_ms        = v_elapsed_ms
    WHERE attempt_id = v_attempt.id
      AND item_ref = v_active_item_id;
  ELSE
    v_elapsed_ms := 0;
    v_poin := app_internal.quiz_points(v_is_correct, v_timer_detik, v_elapsed_ms);

    INSERT INTO public.attempt_answers (
      attempt_id, item_ref, jawaban_diberikan, is_correct, poin,
      server_started_at, server_answered_at, duration_ms
    )
    VALUES (
      v_attempt.id, v_active_item_id, jsonb_build_object('choice_id', p_choice_id),
      v_is_correct, v_poin, v_now, v_now, v_elapsed_ms
    );
  END IF;

  -- 8. Majukan state ke soal berikutnya atau finalisasi bila soal terakhir
  v_next_idx := v_current_idx + 1;

  IF v_next_idx < v_total_items THEN
    v_next_item_id      := v_attempt.state->'item_order'->>v_next_idx;
    v_next_choice_order := v_attempt.state->'option_orders'->v_next_item_id;

    UPDATE public.attempts
    SET state = COALESCE(state, '{}'::jsonb) || jsonb_build_object(
      'current_index', v_next_idx,
      'last_activity_at', v_now
    )
    WHERE id = v_attempt.id;

    INSERT INTO public.attempt_answers (attempt_id, item_ref, server_started_at)
    VALUES (v_attempt.id, v_next_item_id, v_now)
    ON CONFLICT (attempt_id, item_ref) DO NOTHING;

    v_next_q := app_internal.quiz_question_public(
      v_konten, v_next_item_id, v_next_choice_order, v_timer_detik
    );
  ELSE
    v_finished := true;

    UPDATE public.attempts
    SET state = COALESCE(state, '{}'::jsonb) || jsonb_build_object(
      'current_index', v_next_idx,
      'last_activity_at', v_now
    )
    WHERE id = v_attempt.id;

    v_fin := app_internal.finalize_attempt(v_attempt.id, 'submitted', NULL, v_now);

    v_summary := jsonb_build_object(
      'attempt_id', v_attempt.id,
      'status', v_fin->>'status',
      'skor_mentah', (v_fin->>'skor_mentah')::int,
      'max_score', v_attempt.max_score,
      'score_percent', (v_fin->>'score_percent')::numeric,
      'accuracy_percent', (v_fin->>'accuracy_percent')::numeric,
      'duration_ms', (v_fin->>'duration_ms')::int,
      'verification_level', v_attempt.verification_level
    );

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
        'status', 'submitted',
        'skor_mentah', (v_fin->>'skor_mentah')::int,
        'duration_ms', (v_fin->>'duration_ms')::int
      )
    );
  END IF;

  -- 9. Susun respons, simpan ke idempotency_keys (TTL 24 jam), dan kembalikan
  v_response := app_internal.ok(
    jsonb_build_object(
      'is_correct', v_is_correct,
      'poin', v_poin,
      'correct_choice_id', v_correct_choice_id,
      'finished', v_finished,
      'next', v_next_q,
      'summary', v_summary
    )
  );

  PERFORM app_internal.save_idempotency(
    v_participant.id,
    p_idempotency_key,
    'submit_answer',
    v_response,
    v_now
  );

  RETURN v_response;
END;
$$;

REVOKE ALL ON FUNCTION public.submit_answer(text, uuid, text, text, uuid, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_answer(text, uuid, text, text, uuid, jsonb) TO anon, authenticated;

COMMENT ON FUNCTION public.submit_answer(text, uuid, text, text, uuid, jsonb) IS
'RPC-08 menilai 1 soal Kuis (idempoten, rate limit 60/mnt, bonus timer server, integritas, auto-finalisasi soal terakhir).';
