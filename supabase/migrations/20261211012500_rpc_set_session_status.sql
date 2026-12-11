-- ============================================================================
-- Migrasi 35 (rpc_set_session_status) — TASK-40 (RPC-02)
-- TECH_SPEC §4.2, §4.3, FR-SES-04, FR-SES-06
--
-- Berisi:
--   1. Forward-only fix pada app_internal.finalize_attempt:
--      dukungan format snapshot create_session ({jenis_konten, konten:[...]})
--      saat menghitung total item untuk accuracy_percent.
--   2. public.set_session_status(p_session_id, p_status):
--      transisi open <-> closed dan open|closed -> ended dengan finalisasi
--      otomatis seluruh attempt in_progress menjadi auto_submitted.
-- ============================================================================

-- 1. Forward-only fix app_internal.finalize_attempt ---------------------------
CREATE OR REPLACE FUNCTION app_internal.finalize_attempt(
  p_attempt_id uuid,
  p_status text DEFAULT 'submitted',
  p_skor_luar int DEFAULT NULL,
  p_now timestamptz DEFAULT clock_timestamp(),
  p_accuracy numeric(5,2) DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql VOLATILE
SET search_path = ''
AS $$
DECLARE
  v_a record;
  v_snapshot jsonb;
  v_now timestamptz := COALESCE(p_now, clock_timestamp());
  v_skor int;
  v_benar_cnt int;
  v_ans_cnt int;
  v_total_items int;
  v_persen numeric(5,2);
  v_akurasi numeric(5,2);
  v_dur int;
BEGIN
  SELECT * INTO v_a
  FROM public.attempts
  WHERE id = p_attempt_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'ATTEMPT_NOT_FOUND' USING ERRCODE = 'P0001';
  END IF;
  IF v_a.status <> 'in_progress' THEN
    RAISE EXCEPTION 'ALREADY_FINAL' USING ERRCODE = 'P0001';
  END IF;
  IF p_status IS NULL OR p_status NOT IN ('submitted', 'auto_submitted', 'expired', 'abandoned') THEN
    RAISE EXCEPTION 'BAD_STATUS' USING ERRCODE = 'P0001';
  END IF;

  IF p_skor_luar IS NULL THEN
    SELECT content_snapshot INTO v_snapshot
    FROM public.sessions
    WHERE id = v_a.session_id;

    SELECT
      COALESCE(sum(poin), 0)::int,
      count(*) FILTER (WHERE is_correct IS TRUE)::int,
      count(*)::int
    INTO v_skor, v_benar_cnt, v_ans_cnt
    FROM public.attempt_answers
    WHERE attempt_id = p_attempt_id;

    v_skor := greatest(0, v_skor);
    v_persen := least(100.00, greatest(0.00,
      round((v_skor::numeric / greatest(v_a.max_score, 1) * 100), 2)
    ));

    v_total_items := CASE
      WHEN jsonb_typeof(v_snapshot) = 'array' AND jsonb_array_length(v_snapshot) > 0
        THEN jsonb_array_length(v_snapshot)
      WHEN jsonb_typeof(v_snapshot) = 'object'
           AND jsonb_typeof(v_snapshot->'konten') = 'array'
           AND jsonb_array_length(v_snapshot->'konten') > 0
        THEN jsonb_array_length(v_snapshot->'konten')
      WHEN jsonb_typeof(v_snapshot) = 'object'
           AND jsonb_typeof(v_snapshot->'items') = 'array'
           AND jsonb_array_length(v_snapshot->'items') > 0
        THEN jsonb_array_length(v_snapshot->'items')
      ELSE greatest(v_ans_cnt, 1)
    END;

    v_akurasi := COALESCE(
      p_accuracy,
      least(100.00, greatest(0.00, round((v_benar_cnt::numeric / v_total_items * 100), 2)))
    );
  ELSE
    v_skor := greatest(0, p_skor_luar);
    v_persen := least(100.00, greatest(0.00,
      round((v_skor::numeric / greatest(v_a.max_score, 1) * 100), 2)
    ));
    v_akurasi := least(100.00, greatest(0.00, COALESCE(p_accuracy, v_persen)));
  END IF;

  v_dur := least(
    2147483647,
    greatest(0, floor(extract(epoch FROM (v_now - v_a.started_at)) * 1000)::bigint)
  )::int;

  UPDATE public.attempts SET
    status = p_status,
    skor_mentah = v_skor,
    score_percent = v_persen,
    accuracy_percent = v_akurasi,
    duration_ms = v_dur,
    finished_at = v_now
  WHERE id = p_attempt_id;

  RETURN jsonb_build_object(
    'skor_mentah', v_skor,
    'score_percent', v_persen,
    'accuracy_percent', v_akurasi,
    'duration_ms', v_dur,
    'status', p_status
  );
END;
$$;

COMMENT ON FUNCTION app_internal.finalize_attempt(uuid, text, int, timestamptz, numeric) IS
'Finalisasi attempt (dukungan snapshot konten[] & items[], accuracy_percent terpisah, anti-overflow durasi).';

-- 2. public.set_session_status(p_session_id, p_status) ------------------------
CREATE OR REPLACE FUNCTION public.set_session_status(
  p_session_id uuid,
  p_status text
)
RETURNS jsonb
LANGUAGE plpgsql VOLATILE SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid;
  v_role text;
  v_s record;
  v_now timestamptz := clock_timestamp();
  v_eff_status text;
  v_eff_closed_at timestamptz;
  v_out_closed_at timestamptz;
  v_out_ended_at timestamptz;
  v_finalized int := 0;
  v_att record;
BEGIN
  -- 1. Autentikasi dan role guru
  v_uid := auth.uid();
  IF v_uid IS NULL THEN
    RETURN app_internal.err('UNAUTHORIZED');
  END IF;

  SELECT p.role INTO v_role
  FROM public.profiles p
  WHERE p.id = v_uid;

  IF NOT FOUND OR v_role IS DISTINCT FROM 'guru' THEN
    RETURN app_internal.err('UNAUTHORIZED');
  END IF;

  -- 2. Validasi target status
  IF p_status IS NULL OR p_status NOT IN ('open', 'closed', 'ended') THEN
    RETURN app_internal.err('INVALID_TRANSITION');
  END IF;

  -- 3. Lock baris sesi dan cek kepemilikan
  SELECT s.*
  INTO v_s
  FROM public.sessions s
  WHERE s.id = p_session_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN app_internal.err('SESSION_NOT_FOUND');
  END IF;

  IF v_s.teacher_id IS DISTINCT FROM v_uid THEN
    RETURN app_internal.err('FORBIDDEN');
  END IF;

  -- 4. Hitung status efektif saat ini
  SELECT e.eff_status, e.eff_closed_at
  INTO v_eff_status, v_eff_closed_at
  FROM app_internal.effective_status(v_s.status, v_s.expires_at, v_s.closed_at, v_now) e;

  IF v_eff_status = 'ended' OR v_eff_status = p_status THEN
    RETURN app_internal.err('INVALID_TRANSITION');
  END IF;

  -- 5. Jalankan transisi legal
  IF p_status = 'closed' THEN
    v_out_closed_at := v_now;
    v_out_ended_at := NULL;

    UPDATE public.sessions
    SET status = 'closed',
        closed_at = v_now
    WHERE id = p_session_id;

  ELSIF p_status = 'open' THEN
    v_out_closed_at := NULL;
    v_out_ended_at := NULL;

    UPDATE public.sessions
    SET status = 'open',
        closed_at = NULL,
        expires_at = CASE
          WHEN expires_at IS NOT NULL AND expires_at <= v_now THEN NULL
          ELSE expires_at
        END
    WHERE id = p_session_id;

  ELSIF p_status = 'ended' THEN
    v_out_closed_at := COALESCE(v_s.closed_at, v_eff_closed_at);
    v_out_ended_at := v_now;

    UPDATE public.sessions
    SET status = 'ended',
        closed_at = v_out_closed_at,
        ended_at = v_now
    WHERE id = p_session_id;

    FOR v_att IN
      SELECT a.id
      FROM public.attempts a
      WHERE a.session_id = p_session_id
        AND a.status = 'in_progress'
      ORDER BY a.started_at ASC, a.id ASC
    LOOP
      IF v_s.game_type = 'quiz' THEN
        PERFORM app_internal.finalize_attempt(v_att.id, 'auto_submitted', NULL, v_now);
      ELSE
        PERFORM app_internal.finalize_attempt(v_att.id, 'auto_submitted', 0, v_now, 0.00);
      END IF;
      v_finalized := v_finalized + 1;
    END LOOP;
  END IF;

  RETURN app_internal.ok(
    jsonb_build_object(
      'session_id', p_session_id,
      'status', p_status,
      'closed_at', v_out_closed_at,
      'ended_at', v_out_ended_at,
      'finalized_attempts', v_finalized
    )
  );
END;
$$;

REVOKE ALL ON FUNCTION public.set_session_status(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.set_session_status(uuid, text) TO authenticated;

COMMENT ON FUNCTION public.set_session_status(uuid, text) IS
'RPC-02 transisi state machine sesi (open<->closed, open|closed->ended + auto_submitted attempt in_progress).';
