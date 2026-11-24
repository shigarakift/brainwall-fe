-- ============================================================================
-- Migrasi 22 (fn_internal_groupsort) — TASK-33
-- FR-GAME-03, OQ-11. Skor Group Sort server-side.
--
-- score_groupsort(p_snapshot, p_placements, p_cek_instan):
--   snapshot: {items:[{item_id, group_id}]}.
--   placements: [{item_id, group_id, t}] berurutan waktu.
--   N_benar: item yang penempatan TERAKHIR benar.
--   N_salah: semua kejadian penempatan salah (termasuk dikoreksi).
--   cek_instan: max(0, benar*100 - salah*25); else benar*100.
--   item/grup tak dikenal -> VALIDATION_ERROR. verified_partial (di RPC).
-- ============================================================================

CREATE OR REPLACE FUNCTION app_internal.score_groupsort(
  p_snapshot jsonb,
  p_placements jsonb,
  p_cek_instan boolean DEFAULT false
)
RETURNS jsonb
LANGUAGE plpgsql IMMUTABLE
SET search_path = ''
AS $$
DECLARE
  v_kunci jsonb;
  v_p record;
  v_item text;
  v_grup text;
  v_benar_kunci text;
  v_n_salah int := 0;
  v_terakhir jsonb := '{}'::jsonb;
  v_n_benar int := 0;
  v_k text;
  v_skor int;
BEGIN
  -- peta item -> grup benar
  SELECT jsonb_object_agg(x->>'item_id', x->>'group_id') INTO v_kunci
  FROM jsonb_array_elements(COALESCE(p_snapshot->'items', '[]'::jsonb)) x;
  IF v_kunci IS NULL THEN
    RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
  END IF;

  FOR v_p IN SELECT * FROM jsonb_array_elements(COALESCE(p_placements, '[]'::jsonb)) LOOP
    v_item := v_p.value->>'item_id';
    v_grup := v_p.value->>'group_id';
    IF v_item IS NULL OR v_grup IS NULL OR NOT (v_kunci ? v_item) THEN
      RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
    END IF;
    v_benar_kunci := v_kunci->>v_item;
    IF v_grup <> v_benar_kunci THEN
      v_n_salah := v_n_salah + 1;
    END IF;
    v_terakhir := jsonb_set(v_terakhir, ARRAY[v_item], to_jsonb(v_grup));
  END LOOP;

  FOR v_k IN SELECT * FROM jsonb_object_keys(v_terakhir) LOOP
    IF (v_terakhir->>v_k) = (v_kunci->>v_k) THEN
      v_n_benar := v_n_benar + 1;
    END IF;
  END LOOP;

  IF p_cek_instan THEN
    v_skor := greatest(0, v_n_benar * 100 - v_n_salah * 25);
  ELSE
    v_skor := v_n_benar * 100;
  END IF;

  RETURN jsonb_build_object(
    'skor', v_skor, 'n_benar', v_n_benar, 'n_salah', v_n_salah);
END;
$$;

COMMENT ON FUNCTION app_internal.score_groupsort(jsonb, jsonb, boolean) IS
'Skor Group Sort. Salah termasuk yang dikoreksi.';
