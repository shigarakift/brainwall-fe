-- ============================================================================
-- Migrasi 31 (fix_game_scoring) — Tahap 5
-- Perbaikan forward-only anti-cheat & penyatuan skema snapshot (TASK-32..34):
--   * app_internal.score_matching  : validasi card_id/pair_id terhadap snapshot,
--       cegah fake ID, sisi sama, duplikat pair, log tak lengkap, durasi NULL
--   * app_internal.score_groupsort : dukung snapshot kanonikal groups[] & flat items[],
--       tolak group_id palsu & placement tak lengkap (wajib semua item)
--   * app_internal.score_whack     : dukung snapshot kanonikal qa (opsi[].is_correct)
--       & legacy items[], cast ::numeric (aman float performance.now()), tolak
--       hit_t/spawn_t NULL, hit_t < spawn_t, hit_t mundur, item_id/choice_id palsu
-- ============================================================================

-- 1. app_internal.score_matching ----------------------------------------------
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
  v_mode text;
  v_elem jsonb;
  v_card_id text;
  v_pair_id text;
  v_side text;
  v_card_pair jsonb := '{}'::jsonb;
  v_card_side jsonb := '{}'::jsonb;
  v_all_pairs text[] := ARRAY[]::text[];
  v_matched text[] := ARRAY[]::text[];
  v_n int;
  v_f jsonb;
  v_left text;
  v_right text;
  v_pair_l text;
  v_pair_r text;
  v_side_l text;
  v_side_r text;
  v_mismatch int := 0;
  v_t_detik int;
  v_skor int;
  v_flag boolean := false;
BEGIN
  IF p_dur_server_ms IS NULL OR p_dur_server_ms < 0 THEN
    RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
  END IF;
  IF p_flips IS NULL OR jsonb_typeof(p_flips) IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
  END IF;
  IF jsonb_array_length(p_flips) > 1000 THEN
    RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
  END IF;

  -- Ekstrak peta kartu/pasangan dari snapshot:
  --   Format A (kanonikal TECH_SPEC §4.4): {"cards":[{"card_id","pair_id","side"}]}
  --   Format B (konten pairs / legacy):    [{"pair_id",...}] atau {"pairs":[{"pair_id",...}]}
  IF jsonb_typeof(p_snapshot) = 'object' AND jsonb_typeof(p_snapshot->'cards') = 'array' THEN
    v_mode := 'cards';
    FOR v_elem IN SELECT * FROM jsonb_array_elements(p_snapshot->'cards') LOOP
      IF jsonb_typeof(v_elem) IS DISTINCT FROM 'object' THEN
        RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
      END IF;
      IF jsonb_typeof(v_elem->'card_id') IS DISTINCT FROM 'string'
         OR jsonb_typeof(v_elem->'pair_id') IS DISTINCT FROM 'string'
         OR jsonb_typeof(v_elem->'side') IS DISTINCT FROM 'string' THEN
        RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
      END IF;
      v_card_id := btrim(v_elem->>'card_id');
      v_pair_id := btrim(v_elem->>'pair_id');
      v_side := btrim(v_elem->>'side');
      IF v_card_id = '' OR v_pair_id = '' OR v_side NOT IN ('left', 'right') THEN
        RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
      END IF;
      v_card_pair := jsonb_set(v_card_pair, ARRAY[v_card_id], to_jsonb(v_pair_id));
      v_card_side := jsonb_set(v_card_side, ARRAY[v_card_id], to_jsonb(v_side));
      IF NOT (v_pair_id = ANY (v_all_pairs)) THEN
        v_all_pairs := array_append(v_all_pairs, v_pair_id);
      END IF;
    END LOOP;
  ELSIF jsonb_typeof(p_snapshot) = 'array'
        OR (jsonb_typeof(p_snapshot) = 'object' AND jsonb_typeof(p_snapshot->'pairs') = 'array') THEN
    v_mode := 'pairs';
    FOR v_elem IN
      SELECT * FROM jsonb_array_elements(
        CASE WHEN jsonb_typeof(p_snapshot) = 'array' THEN p_snapshot ELSE p_snapshot->'pairs' END
      )
    LOOP
      IF jsonb_typeof(v_elem) IS DISTINCT FROM 'object'
         OR jsonb_typeof(v_elem->'pair_id') IS DISTINCT FROM 'string' THEN
        RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
      END IF;
      v_pair_id := btrim(v_elem->>'pair_id');
      IF v_pair_id = '' OR v_pair_id = ANY (v_all_pairs) THEN
        RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
      END IF;
      v_all_pairs := array_append(v_all_pairs, v_pair_id);
      -- Daftarkan juga konvensi card_id <pair_id>:L / <pair_id>:R
      v_card_pair := jsonb_set(v_card_pair, ARRAY[v_pair_id || ':L'], to_jsonb(v_pair_id));
      v_card_pair := jsonb_set(v_card_pair, ARRAY[v_pair_id || ':R'], to_jsonb(v_pair_id));
      v_card_side := jsonb_set(v_card_side, ARRAY[v_pair_id || ':L'], to_jsonb('left'::text));
      v_card_side := jsonb_set(v_card_side, ARRAY[v_pair_id || ':R'], to_jsonb('right'::text));
    END LOOP;
  ELSE
    RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
  END IF;

  v_n := COALESCE(array_length(v_all_pairs, 1), 0);
  IF v_n = 0 THEN
    RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
  END IF;

  FOR v_f IN SELECT * FROM jsonb_array_elements(p_flips) LOOP
    IF jsonb_typeof(v_f) IS DISTINCT FROM 'object' THEN
      RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
    END IF;
    IF jsonb_typeof(v_f->'left') IS DISTINCT FROM 'string'
       OR jsonb_typeof(v_f->'right') IS DISTINCT FROM 'string' THEN
      RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
    END IF;
    v_left := btrim(v_f->>'left');
    v_right := btrim(v_f->>'right');
    IF v_left = '' OR v_right = '' THEN
      RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
    END IF;

    IF v_mode = 'cards' THEN
      IF NOT (v_card_pair ? v_left) OR NOT (v_card_pair ? v_right) THEN
        RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
      END IF;
      IF v_left = v_right THEN
        RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
      END IF;
      v_side_l := v_card_side->>v_left;
      v_side_r := v_card_side->>v_right;
      IF v_side_l = v_side_r THEN
        RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
      END IF;
      v_pair_l := v_card_pair->>v_left;
      v_pair_r := v_card_pair->>v_right;
    ELSE
      -- Mode pairs: terima card_id (<pair_id>:L/:R) atau pair_id asli dari snapshot
      IF (v_card_pair ? v_left) AND (v_card_pair ? v_right) THEN
        IF v_left = v_right OR (v_card_side->>v_left) = (v_card_side->>v_right) THEN
          RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
        END IF;
        v_pair_l := v_card_pair->>v_left;
        v_pair_r := v_card_pair->>v_right;
      ELSIF (v_left = ANY (v_all_pairs)) AND (v_right = ANY (v_all_pairs)) THEN
        v_pair_l := v_left;
        v_pair_r := v_right;
      ELSE
        RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
      END IF;
    END IF;

    -- Tolak membuka pasangan yang sudah cocok sebelumnya
    IF (v_pair_l = ANY (v_matched)) OR (v_pair_r = ANY (v_matched)) THEN
      RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
    END IF;

    IF v_pair_l = v_pair_r THEN
      v_matched := array_append(v_matched, v_pair_l);
    ELSE
      v_mismatch := v_mismatch + 1;
    END IF;
  END LOOP;

  IF COALESCE(array_length(v_matched, 1), 0) <> v_n THEN
    RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
  END IF;

  v_t_detik := p_dur_server_ms / 1000;
  v_skor := greatest(0, v_n * 100 - v_mismatch * 10 - (v_t_detik / 5) * 2);
  IF p_dur_server_ms < (v_n * 1200) THEN
    v_flag := true;
  END IF;

  RETURN jsonb_build_object(
    'skor', v_skor,
    'mismatch', v_mismatch,
    'accuracy_percent', 100.00,
    'flag_reaksi', v_flag
  );
END;
$$;

COMMENT ON FUNCTION app_internal.score_matching(jsonb, jsonb, int) IS
'Skor Matching Pairs server-side. Validasi card_id/pair_id snapshot, anti-duplikat, flag reaksi.';

-- 2. app_internal.score_groupsort ---------------------------------------------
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
  v_kunci jsonb := '{}'::jsonb;
  v_valid_groups text[] := ARRAY[]::text[];
  v_grp jsonb;
  v_it jsonb;
  v_gid text;
  v_iid text;
  v_total_items int;
  v_p jsonb;
  v_item text;
  v_grup text;
  v_n_salah int := 0;
  v_terakhir jsonb := '{}'::jsonb;
  v_n_benar int := 0;
  v_k text;
  v_skor int;
BEGIN
  IF p_placements IS NULL OR jsonb_typeof(p_placements) IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
  END IF;
  IF jsonb_array_length(p_placements) > 1000 THEN
    RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
  END IF;

  -- Ekstrak kunci (item_id -> group_id) dan daftar group_id valid:
  --   Format A (kanonikal activities.konten): [{"group_id","nama_grup","items":[{"item_id","teks"}]}]
  --   Format B (object TECH_SPEC):            {"groups":[{"group_id",...}],"items":[{"item_id","group_id"}]}
  --   Format C (legacy flat):                 {"items":[{"item_id","group_id"}]}
  IF jsonb_typeof(p_snapshot) = 'array' THEN
    FOR v_grp IN SELECT * FROM jsonb_array_elements(p_snapshot) LOOP
      IF jsonb_typeof(v_grp) IS DISTINCT FROM 'object'
         OR jsonb_typeof(v_grp->'group_id') IS DISTINCT FROM 'string'
         OR jsonb_typeof(v_grp->'items') IS DISTINCT FROM 'array' THEN
        RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
      END IF;
      v_gid := btrim(v_grp->>'group_id');
      IF v_gid = '' THEN
        RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
      END IF;
      IF NOT (v_gid = ANY (v_valid_groups)) THEN
        v_valid_groups := array_append(v_valid_groups, v_gid);
      END IF;
      FOR v_it IN SELECT * FROM jsonb_array_elements(v_grp->'items') LOOP
        IF jsonb_typeof(v_it) IS DISTINCT FROM 'object'
           OR jsonb_typeof(v_it->'item_id') IS DISTINCT FROM 'string' THEN
          RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
        END IF;
        v_iid := btrim(v_it->>'item_id');
        IF v_iid = '' THEN
          RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
        END IF;
        v_kunci := jsonb_set(v_kunci, ARRAY[v_iid], to_jsonb(v_gid));
      END LOOP;
    END LOOP;
  ELSIF jsonb_typeof(p_snapshot) = 'object' THEN
    IF jsonb_typeof(p_snapshot->'groups') = 'array' THEN
      FOR v_grp IN SELECT * FROM jsonb_array_elements(p_snapshot->'groups') LOOP
        IF jsonb_typeof(v_grp) IS DISTINCT FROM 'object'
           OR jsonb_typeof(v_grp->'group_id') IS DISTINCT FROM 'string' THEN
          RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
        END IF;
        v_gid := btrim(v_grp->>'group_id');
        IF v_gid <> '' AND NOT (v_gid = ANY (v_valid_groups)) THEN
          v_valid_groups := array_append(v_valid_groups, v_gid);
        END IF;
        IF jsonb_typeof(v_grp->'items') = 'array' THEN
          FOR v_it IN SELECT * FROM jsonb_array_elements(v_grp->'items') LOOP
            IF jsonb_typeof(v_it) = 'object' AND jsonb_typeof(v_it->'item_id') = 'string' THEN
              v_iid := btrim(v_it->>'item_id');
              IF v_iid <> '' THEN
                v_kunci := jsonb_set(v_kunci, ARRAY[v_iid], to_jsonb(v_gid));
              END IF;
            END IF;
          END LOOP;
        END IF;
      END LOOP;
    END IF;

    IF jsonb_typeof(p_snapshot->'items') = 'array' THEN
      FOR v_it IN SELECT * FROM jsonb_array_elements(p_snapshot->'items') LOOP
        IF jsonb_typeof(v_it) IS DISTINCT FROM 'object'
           OR jsonb_typeof(v_it->'item_id') IS DISTINCT FROM 'string'
           OR jsonb_typeof(v_it->'group_id') IS DISTINCT FROM 'string' THEN
          RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
        END IF;
        v_iid := btrim(v_it->>'item_id');
        v_gid := btrim(v_it->>'group_id');
        IF v_iid = '' OR v_gid = '' THEN
          RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
        END IF;
        v_kunci := jsonb_set(v_kunci, ARRAY[v_iid], to_jsonb(v_gid));
        IF NOT (v_gid = ANY (v_valid_groups)) THEN
          v_valid_groups := array_append(v_valid_groups, v_gid);
        END IF;
      END LOOP;
    END IF;
  ELSE
    RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
  END IF;

  SELECT count(*)::int INTO v_total_items FROM jsonb_object_keys(v_kunci);
  IF v_total_items = 0 OR COALESCE(array_length(v_valid_groups, 1), 0) = 0 THEN
    RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
  END IF;

  FOR v_p IN SELECT * FROM jsonb_array_elements(p_placements) LOOP
    IF jsonb_typeof(v_p) IS DISTINCT FROM 'object'
       OR jsonb_typeof(v_p->'item_id') IS DISTINCT FROM 'string'
       OR jsonb_typeof(v_p->'group_id') IS DISTINCT FROM 'string' THEN
      RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
    END IF;
    v_item := btrim(v_p->>'item_id');
    v_grup := btrim(v_p->>'group_id');
    IF NOT (v_kunci ? v_item) OR NOT (v_grup = ANY (v_valid_groups)) THEN
      RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
    END IF;

    IF v_grup <> (v_kunci->>v_item) THEN
      v_n_salah := v_n_salah + 1;
    END IF;
    v_terakhir := jsonb_set(v_terakhir, ARRAY[v_item], to_jsonb(v_grup));
  END LOOP;

  -- Wajib semua item di snapshot memiliki minimal satu penempatan
  IF (SELECT count(*)::int FROM jsonb_object_keys(v_terakhir)) < v_total_items THEN
    RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
  END IF;

  FOR v_k IN SELECT * FROM jsonb_object_keys(v_terakhir) LOOP
    IF (v_terakhir->>v_k) = (v_kunci->>v_k) THEN
      v_n_benar := v_n_benar + 1;
    END IF;
  END LOOP;

  IF p_cek_instan IS TRUE THEN
    v_skor := greatest(0, v_n_benar * 100 - v_n_salah * 25);
  ELSE
    v_skor := v_n_benar * 100;
  END IF;

  RETURN jsonb_build_object(
    'skor', v_skor,
    'n_benar', v_n_benar,
    'n_salah', v_n_salah,
    'accuracy_percent', round((v_n_benar::numeric / v_total_items * 100), 2)
  );
END;
$$;

COMMENT ON FUNCTION app_internal.score_groupsort(jsonb, jsonb, boolean) IS
'Skor Group Sort server-side. Validasi item_id & group_id snapshot + kelengkapan item.';

-- 3. app_internal.score_whack -------------------------------------------------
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
  v_items jsonb;
  v_it jsonb;
  v_op jsonb;
  v_iid text;
  v_cid text;
  v_benar_cid text;
  v_ops_arr jsonb;
  v_kunci jsonb := '{}'::jsonb;
  v_valid_choices jsonb := '{}'::jsonb;
  v_total_items int;
  v_t jsonb;
  v_item text;
  v_choice text;
  v_spawn_t numeric;
  v_hit_t numeric;
  v_prev_hit_t numeric := NULL;
  v_nyawa int := p_nyawa;
  v_skor int := 0;
  v_benar int := 0;
  v_salah int := 0;
  v_cepat int := 0;
  v_sudah text[] := ARRAY[]::text[];
  v_ronde_ms numeric;
  v_sebab text := 'ronde_habis';
BEGIN
  IF p_nyawa IS NULL OR p_nyawa < 1 OR p_ronde_detik IS NULL OR p_ronde_detik < 1 THEN
    RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
  END IF;
  IF p_taps IS NULL OR jsonb_typeof(p_taps) IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
  END IF;
  IF jsonb_array_length(p_taps) > 1000 THEN
    RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
  END IF;

  -- Dukung snapshot kanonikal qa (array atau {items:[]} dengan opsi[].is_correct)
  -- maupun format legacy {items:[{item_id, benar_choice}]}.
  IF jsonb_typeof(p_snapshot) = 'array' THEN
    v_items := p_snapshot;
  ELSIF jsonb_typeof(p_snapshot) = 'object' AND jsonb_typeof(p_snapshot->'items') = 'array' THEN
    v_items := p_snapshot->'items';
  ELSE
    RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
  END IF;

  FOR v_it IN SELECT * FROM jsonb_array_elements(v_items) LOOP
    IF jsonb_typeof(v_it) IS DISTINCT FROM 'object'
       OR jsonb_typeof(v_it->'item_id') IS DISTINCT FROM 'string' THEN
      RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
    END IF;
    v_iid := btrim(v_it->>'item_id');
    IF v_iid = '' THEN
      RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
    END IF;

    IF jsonb_typeof(v_it->'opsi') = 'array' THEN
      v_benar_cid := NULL;
      v_ops_arr := '[]'::jsonb;
      FOR v_op IN SELECT * FROM jsonb_array_elements(v_it->'opsi') LOOP
        IF jsonb_typeof(v_op) IS DISTINCT FROM 'object'
           OR jsonb_typeof(v_op->'choice_id') IS DISTINCT FROM 'string' THEN
          RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
        END IF;
        v_cid := btrim(v_op->>'choice_id');
        IF v_cid = '' THEN
          RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
        END IF;
        v_ops_arr := v_ops_arr || to_jsonb(v_cid);
        IF jsonb_typeof(v_op->'is_correct') = 'boolean' AND (v_op->>'is_correct') = 'true' THEN
          v_benar_cid := v_cid;
        END IF;
      END LOOP;
      IF v_benar_cid IS NULL THEN
        RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
      END IF;
      v_kunci := jsonb_set(v_kunci, ARRAY[v_iid], to_jsonb(v_benar_cid));
      v_valid_choices := jsonb_set(v_valid_choices, ARRAY[v_iid], v_ops_arr);
    ELSIF jsonb_typeof(v_it->'benar_choice') = 'string' AND btrim(v_it->>'benar_choice') <> '' THEN
      v_kunci := jsonb_set(v_kunci, ARRAY[v_iid], to_jsonb(btrim(v_it->>'benar_choice')));
    ELSE
      RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
    END IF;
  END LOOP;

  SELECT count(*)::int INTO v_total_items FROM jsonb_object_keys(v_kunci);
  IF v_total_items = 0 THEN
    RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
  END IF;

  v_ronde_ms := p_ronde_detik::numeric * 1000;

  FOR v_t IN SELECT * FROM jsonb_array_elements(p_taps) LOOP
    IF jsonb_typeof(v_t) IS DISTINCT FROM 'object'
       OR jsonb_typeof(v_t->'item_id') IS DISTINCT FROM 'string'
       OR jsonb_typeof(v_t->'choice_id') IS DISTINCT FROM 'string'
       OR jsonb_typeof(v_t->'spawn_t') IS DISTINCT FROM 'number'
       OR jsonb_typeof(v_t->'hit_t') IS DISTINCT FROM 'number' THEN
      RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
    END IF;

    v_item := btrim(v_t->>'item_id');
    v_choice := btrim(v_t->>'choice_id');
    v_spawn_t := (v_t->>'spawn_t')::numeric;
    v_hit_t := (v_t->>'hit_t')::numeric;

    IF NOT (v_kunci ? v_item) THEN
      RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
    END IF;
    IF (v_valid_choices ? v_item) AND NOT ((v_valid_choices->v_item) ? v_choice) THEN
      RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
    END IF;
    IF v_spawn_t < 0 OR v_hit_t < 0 OR v_hit_t < v_spawn_t THEN
      RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
    END IF;
    IF v_prev_hit_t IS NOT NULL AND v_hit_t < v_prev_hit_t THEN
      RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
    END IF;
    v_prev_hit_t := v_hit_t;

    IF v_hit_t > v_ronde_ms THEN
      v_sebab := 'ronde_habis';
      EXIT;
    END IF;

    IF (v_hit_t - v_spawn_t) < 250 THEN
      v_cepat := v_cepat + 1;
    END IF;

    IF v_choice = (v_kunci->>v_item) THEN
      IF NOT (v_item = ANY (v_sudah)) THEN
        v_skor := v_skor + 100;
        v_benar := v_benar + 1;
        v_sudah := array_append(v_sudah, v_item);
        IF v_benar >= v_total_items THEN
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
    'skor', v_skor,
    'benar', v_benar,
    'salah', v_salah,
    'accuracy_percent', round((v_benar::numeric / v_total_items * 100), 2),
    'flag_reaksi', (v_cepat > 2),
    'selesai_sebab', v_sebab
  );
END;
$$;

COMMENT ON FUNCTION app_internal.score_whack(jsonb, jsonb, int, int) IS
'Skor Whack-a-Mole server-side. Aman float performance.now(), validasi item/choice/waktu, flag >2 tap <250ms.';
