-- ============================================================================
-- Migrasi 21 (fn_internal_matching) — TASK-32
-- FR-GAME-02. Skor Matching Pairs server-side.
--
-- score_matching(p_snapshot, p_flips, p_dur_server_ms):
--   snapshot: {pairs:[{pair_id}]}; flips: [{left,right,t}].
--   match sah: pair kiri = pair kanan. Semua pasangan wajib selesai,
--   kalau tidak -> VALIDATION_ERROR.
--   skor = max(0, N*100 - mismatch*10 - floor(T_detik/5)*2).
--   T < N*1.2 detik -> flag reaksi_tak_wajar (return flag true).
--   Return: {skor, mismatch, flag_reaksi}.
-- ============================================================================

CREATE OR REPLACE FUNCTION app_internal.score_matching(
  p_snapshot jsonb,
  p_flips jsonb,
  p_dur_server_ms int
)
RETURNS jsonb
LANGUAGE plpgsql IMMUTABLE
SET search_path = ''
AS $$
DECLARE
  v_n int;
  v_mismatch int := 0;
  v_f record;
  v_left text;
  v_right text;
  v_done int := 0;
  v_t_detik int := greatest(0, p_dur_server_ms / 1000);
  v_skor int;
  v_flag boolean := false;
BEGIN
  v_n := jsonb_array_length(COALESCE(p_snapshot->'pairs', '[]'::jsonb));
  IF v_n = 0 THEN
    RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
  END IF;

  FOR v_f IN SELECT * FROM jsonb_array_elements(COALESCE(p_flips, '[]'::jsonb)) LOOP
    v_left := v_f.value->>'left';
    v_right := v_f.value->>'right';
    IF v_left IS NULL OR v_right IS NULL THEN
      RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
    END IF;
    IF v_left = v_right THEN
      v_done := v_done + 1;
    ELSE
      v_mismatch := v_mismatch + 1;
    END IF;
  END LOOP;

  IF v_done < v_n THEN
    RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
  END IF;

  v_skor := greatest(0, v_n * 100 - v_mismatch * 10 - (v_t_detik / 5) * 2);
  IF p_dur_server_ms < (v_n * 1200) THEN
    v_flag := true;
  END IF;

  RETURN jsonb_build_object(
    'skor', v_skor, 'mismatch', v_mismatch, 'flag_reaksi', v_flag);
END;
$$;

COMMENT ON FUNCTION app_internal.score_matching(jsonb, jsonb, int) IS
'Skor Matching Pairs. Flag reaksi bila terlalu cepat.';
