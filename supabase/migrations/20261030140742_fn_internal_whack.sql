-- ============================================================================
-- Migrasi 23 (fn_internal_whack) — TASK-34
-- FR-GAME-04, OQ-03. Skor Whack-a-Mole server-side.
--
-- score_whack(p_snapshot, p_taps, p_nyawa, p_ronde_detik):
--   snapshot: {items:[{item_id, benar_choice}]} — choice benar per soal.
--   taps: [{item_id, choice_id, spawn_t, hit_t}] ms.
--   benar +100 lanjut; salah -1 nyawa; berhenti nyawa 0 / semua benar /
--   hit_t > ronde_ms. >2 tap hit-spawn <250ms -> flag reaksi_tak_wajar.
--   Return: {skor, benar, salah, flag_reaksi, selesai_sebab}.
-- ============================================================================

CREATE OR REPLACE FUNCTION app_internal.score_whack(
  p_snapshot jsonb,
  p_taps jsonb,
  p_nyawa int DEFAULT 3,
  p_ronde_detik int DEFAULT 60
)
RETURNS jsonb
LANGUAGE plpgsql IMMUTABLE
SET search_path = ''
AS $$
DECLARE
  v_kunci jsonb;
  v_t record;
  v_nyawa int := p_nyawa;
  v_skor int := 0;
  v_benar int := 0;
  v_salah int := 0;
  v_cepat int := 0;
  v_sudah jsonb := '[]'::jsonb;
  v_ronde_ms int := p_ronde_detik * 1000;
  v_sebab text := 'ronde_habis';
BEGIN
  SELECT jsonb_object_agg(x->>'item_id', x->>'benar_choice') INTO v_kunci
  FROM jsonb_array_elements(COALESCE(p_snapshot->'items', '[]'::jsonb)) x;
  IF v_kunci IS NULL THEN
    RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
  END IF;

  FOR v_t IN SELECT * FROM jsonb_array_elements(COALESCE(p_taps, '[]'::jsonb)) LOOP
    IF (v_t.value->>'hit_t')::int > v_ronde_ms THEN
      v_sebab := 'ronde_habis';
      EXIT;
    END IF;
    IF (v_t.value->>'hit_t')::int - (v_t.value->>'spawn_t')::int < 250 THEN
      v_cepat := v_cepat + 1;
    END IF;
    IF (v_t.value->>'choice_id') = (v_kunci->>(v_t.value->>'item_id')) THEN
      IF NOT (v_sudah ? (v_t.value->>'item_id')) THEN
        v_skor := v_skor + 100;
        v_benar := v_benar + 1;
        v_sudah := v_sudah || to_jsonb(v_t.value->>'item_id');
        IF jsonb_array_length(v_sudah) >= (SELECT count(*) FROM jsonb_object_keys(v_kunci)) THEN
          v_sebab := 'semua_benar';
          EXIT;
        END IF;
      END IF;
    ELSE
      v_salah := v_salah + 1;
      v_nyawa := v_nyawa - 1;
      IF v_nyawa <= 0 THEN
        v_sebab := 'nyawa_habis';
        EXIT;
      END IF;
    END IF;
  END LOOP;

  RETURN jsonb_build_object(
    'skor', v_skor, 'benar', v_benar, 'salah', v_salah,
    'flag_reaksi', (v_cepat > 2), 'selesai_sebab', v_sebab);
END;
$$;

COMMENT ON FUNCTION app_internal.score_whack(jsonb, jsonb, int, int) IS
'Skor Whack-a-Mole. Flag reaksi bila >2 tap <250ms.';
