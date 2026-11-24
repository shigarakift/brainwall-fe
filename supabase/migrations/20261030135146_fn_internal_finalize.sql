-- ============================================================================
-- Migrasi 20 (fn_internal_finalize) — TASK-31
-- FR-SCO-02, KEP-05. Finalisasi attempt: durasi server, persen, akurasi.
--
-- finalize_attempt(p_attempt, p_status, p_skor_luar):
--   Kuis (p_skor_luar NULL): skor = sum attempt_answers.poin.
--   Game lain: skor dari fungsi skor game (p_skor_luar wajib).
--   persen = least(100, round(skor/max*100,2)); akurasi = persen (Kuis:
--   benar/total*100 bila state simpan counts — fallback persen).
--   duration = finished - started (server). Sudah final -> exception.
-- ============================================================================

CREATE OR REPLACE FUNCTION app_internal.finalize_attempt(
  p_attempt_id uuid,
  p_status text DEFAULT 'submitted',
  p_skor_luar int DEFAULT NULL,
  p_now timestamptz DEFAULT now()
)
RETURNS jsonb
LANGUAGE plpgsql VOLATILE
SET search_path = ''
AS $$
DECLARE
  v_a record;
  v_skor int;
  v_persen numeric(5,2);
  v_dur int;
BEGIN
  SELECT * INTO v_a FROM public.attempts WHERE id = p_attempt_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'ATTEMPT_NOT_FOUND' USING ERRCODE = 'P0001';
  END IF;
  IF v_a.status <> 'in_progress' THEN
    RAISE EXCEPTION 'ALREADY_FINAL' USING ERRCODE = 'P0001';
  END IF;
  IF p_status NOT IN ('submitted','auto_submitted','expired','abandoned') THEN
    RAISE EXCEPTION 'BAD_STATUS' USING ERRCODE = 'P0001';
  END IF;

  IF p_skor_luar IS NULL THEN
    SELECT COALESCE(sum(poin), 0) INTO v_skor
    FROM public.attempt_answers WHERE attempt_id = p_attempt_id;
  ELSE
    v_skor := p_skor_luar;
  END IF;

  v_persen := least(100.00,
    round((v_skor::numeric / greatest(v_a.max_score, 1) * 100), 2));
  v_dur := greatest(0,
    floor(extract(epoch FROM (p_now - v_a.started_at)) * 1000)::int);

  UPDATE public.attempts SET
    status = p_status,
    skor_mentah = v_skor,
    score_percent = v_persen,
    accuracy_percent = v_persen,
    duration_ms = v_dur,
    finished_at = p_now
  WHERE id = p_attempt_id;

  RETURN jsonb_build_object(
    'skor_mentah', v_skor, 'score_percent', v_persen,
    'duration_ms', v_dur, 'status', p_status);
END;
$$;

COMMENT ON FUNCTION app_internal.finalize_attempt(uuid, text, int, timestamptz) IS
'Finalisasi attempt. Durasi server; sudah final ditolak.';
