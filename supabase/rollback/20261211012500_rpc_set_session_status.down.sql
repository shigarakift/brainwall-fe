-- ============================================================
-- ROLLBACK: rpc_set_session_status (migrasi 35)
-- PERINGATAN: mengembalikan finalize_attempt ke versi migrasi 30 (tanpa branch snapshot->'konten').
-- ============================================================
DROP FUNCTION IF EXISTS public.set_session_status(uuid, text);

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
