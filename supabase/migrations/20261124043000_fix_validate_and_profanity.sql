-- ============================================================================
-- Migrasi 29 (fix_validate_and_profanity) — Tahap 3
-- Perbaikan forward-only untuk TASK-27 & TASK-28:
--   * app_internal.validate_content    : cek tipe JSONB aman + struktur qa/pairs/groups
--   * app_internal.validate_settings   : cek tipe object/number/boolean aman + tolak null ilegal
--   * trg_validate_activity_ready      : BEFORE INSERT OR UPDATE, selalu cek saat NEW.status = 'siap'
--   * app_internal.profanity_words     : kurasi hapus normalisasi <=2 char & kata non-kasar
--   * app_internal.contains_profanity  : STABLE, set-based EXISTS, token-aware (cegah FP & FN)
-- ============================================================================

-- 1. app_internal.validate_content --------------------------------------------
CREATE OR REPLACE FUNCTION app_internal.validate_content(
  p_jenis text,
  p_konten jsonb
)
RETURNS text
LANGUAGE plpgsql IMMUTABLE
SET search_path = ''
AS $$
DECLARE
  v_n int;
  v_soal jsonb;
  v_opsi jsonb;
  v_pair jsonb;
  v_grup jsonb;
  v_item jsonb;
  v_nopsi int;
  v_nbenar int;
  v_nitem int := 0;
  v_id text;
  v_seen_items text[] := ARRAY[]::text[];
  v_seen_choices text[];
  v_seen_pairs text[] := ARRAY[]::text[];
  v_seen_groups text[] := ARRAY[]::text[];
  v_has_kiri boolean;
  v_has_kanan boolean;
BEGIN
  IF p_konten IS NULL OR jsonb_typeof(p_konten) IS DISTINCT FROM 'array' THEN
    RETURN 'ACTIVITY_NOT_READY';
  END IF;
  v_n := jsonb_array_length(p_konten);

  IF p_jenis = 'qa' THEN
    IF v_n < 2 OR v_n > 100 THEN RETURN 'ACTIVITY_NOT_READY'; END IF;

    FOR v_soal IN SELECT * FROM jsonb_array_elements(p_konten) LOOP
      IF jsonb_typeof(v_soal) IS DISTINCT FROM 'object' THEN RETURN 'ACTIVITY_NOT_READY'; END IF;

      -- item_id wajib string non-kosong dan unik
      IF jsonb_typeof(v_soal->'item_id') IS DISTINCT FROM 'string' THEN RETURN 'ACTIVITY_NOT_READY'; END IF;
      v_id := btrim(v_soal->>'item_id');
      IF v_id IS NULL OR v_id = '' OR v_id = ANY (v_seen_items) THEN RETURN 'ACTIVITY_NOT_READY'; END IF;
      v_seen_items := array_append(v_seen_items, v_id);

      -- pertanyaan wajib string non-kosong
      IF jsonb_typeof(v_soal->'pertanyaan') IS DISTINCT FROM 'string'
         OR btrim(v_soal->>'pertanyaan') = '' THEN
        RETURN 'ACTIVITY_NOT_READY';
      END IF;

      -- opsi wajib array 2..6 dengan tepat 1 is_correct = true
      IF jsonb_typeof(v_soal->'opsi') IS DISTINCT FROM 'array' THEN RETURN 'ACTIVITY_NOT_READY'; END IF;
      v_nopsi := jsonb_array_length(v_soal->'opsi');
      IF v_nopsi < 2 OR v_nopsi > 6 THEN RETURN 'ACTIVITY_NOT_READY'; END IF;

      v_seen_choices := ARRAY[]::text[];
      v_nbenar := 0;
      FOR v_opsi IN SELECT * FROM jsonb_array_elements(v_soal->'opsi') LOOP
        IF jsonb_typeof(v_opsi) IS DISTINCT FROM 'object' THEN RETURN 'ACTIVITY_NOT_READY'; END IF;

        IF jsonb_typeof(v_opsi->'choice_id') IS DISTINCT FROM 'string' THEN RETURN 'ACTIVITY_NOT_READY'; END IF;
        v_id := btrim(v_opsi->>'choice_id');
        IF v_id IS NULL OR v_id = '' OR v_id = ANY (v_seen_choices) THEN RETURN 'ACTIVITY_NOT_READY'; END IF;
        v_seen_choices := array_append(v_seen_choices, v_id);

        IF jsonb_typeof(v_opsi->'teks') IS DISTINCT FROM 'string'
           OR btrim(v_opsi->>'teks') = '' THEN
          RETURN 'ACTIVITY_NOT_READY';
        END IF;

        IF jsonb_typeof(v_opsi->'is_correct') IS DISTINCT FROM 'boolean' THEN RETURN 'ACTIVITY_NOT_READY'; END IF;
        IF (v_opsi->>'is_correct') = 'true' THEN
          v_nbenar := v_nbenar + 1;
        END IF;
      END LOOP;

      IF v_nbenar <> 1 THEN RETURN 'ACTIVITY_NOT_READY'; END IF;
    END LOOP;

  ELSIF p_jenis = 'pairs' THEN
    IF v_n < 3 OR v_n > 100 THEN RETURN 'ACTIVITY_NOT_READY'; END IF;

    FOR v_pair IN SELECT * FROM jsonb_array_elements(p_konten) LOOP
      IF jsonb_typeof(v_pair) IS DISTINCT FROM 'object' THEN RETURN 'ACTIVITY_NOT_READY'; END IF;

      IF jsonb_typeof(v_pair->'pair_id') IS DISTINCT FROM 'string' THEN RETURN 'ACTIVITY_NOT_READY'; END IF;
      v_id := btrim(v_pair->>'pair_id');
      IF v_id IS NULL OR v_id = '' OR v_id = ANY (v_seen_pairs) THEN RETURN 'ACTIVITY_NOT_READY'; END IF;
      v_seen_pairs := array_append(v_seen_pairs, v_id);

      v_has_kiri := COALESCE(
        (jsonb_typeof(v_pair->'kiri_teks') = 'string' AND btrim(v_pair->>'kiri_teks') <> '')
        OR (jsonb_typeof(v_pair->'kiri_gambar_url') = 'string' AND btrim(v_pair->>'kiri_gambar_url') <> ''),
        false
      );
      v_has_kanan := COALESCE(
        (jsonb_typeof(v_pair->'kanan_teks') = 'string' AND btrim(v_pair->>'kanan_teks') <> '')
        OR (jsonb_typeof(v_pair->'kanan_gambar_url') = 'string' AND btrim(v_pair->>'kanan_gambar_url') <> ''),
        false
      );

      IF v_has_kiri IS NOT TRUE OR v_has_kanan IS NOT TRUE THEN
        RETURN 'ACTIVITY_NOT_READY';
      END IF;
    END LOOP;

  ELSIF p_jenis = 'groups' THEN
    -- konten groups: array grup {group_id, nama_grup, items:[{item_id, teks}]}
    IF v_n < 2 OR v_n > 6 THEN RETURN 'ACTIVITY_NOT_READY'; END IF;

    FOR v_grup IN SELECT * FROM jsonb_array_elements(p_konten) LOOP
      IF jsonb_typeof(v_grup) IS DISTINCT FROM 'object' THEN RETURN 'ACTIVITY_NOT_READY'; END IF;

      IF jsonb_typeof(v_grup->'group_id') IS DISTINCT FROM 'string' THEN RETURN 'ACTIVITY_NOT_READY'; END IF;
      v_id := btrim(v_grup->>'group_id');
      IF v_id IS NULL OR v_id = '' OR v_id = ANY (v_seen_groups) THEN RETURN 'ACTIVITY_NOT_READY'; END IF;
      v_seen_groups := array_append(v_seen_groups, v_id);

      IF jsonb_typeof(v_grup->'nama_grup') IS DISTINCT FROM 'string'
         OR btrim(v_grup->>'nama_grup') = '' THEN
        RETURN 'ACTIVITY_NOT_READY';
      END IF;

      IF jsonb_typeof(v_grup->'items') IS DISTINCT FROM 'array' THEN RETURN 'ACTIVITY_NOT_READY'; END IF;

      FOR v_item IN SELECT * FROM jsonb_array_elements(v_grup->'items') LOOP
        IF jsonb_typeof(v_item) IS DISTINCT FROM 'object' THEN RETURN 'ACTIVITY_NOT_READY'; END IF;

        IF jsonb_typeof(v_item->'item_id') IS DISTINCT FROM 'string' THEN RETURN 'ACTIVITY_NOT_READY'; END IF;
        v_id := btrim(v_item->>'item_id');
        IF v_id IS NULL OR v_id = '' OR v_id = ANY (v_seen_items) THEN RETURN 'ACTIVITY_NOT_READY'; END IF;
        v_seen_items := array_append(v_seen_items, v_id);

        IF jsonb_typeof(v_item->'teks') IS DISTINCT FROM 'string'
           OR btrim(v_item->>'teks') = '' THEN
          RETURN 'ACTIVITY_NOT_READY';
        END IF;

        v_nitem := v_nitem + 1;
      END LOOP;
    END LOOP;

    IF v_nitem < 4 OR v_nitem > 60 THEN RETURN 'ACTIVITY_NOT_READY'; END IF;

  ELSE
    RETURN 'ACTIVITY_NOT_READY';
  END IF;

  RETURN NULL;
END;
$$;

-- 2. app_internal.validate_settings -------------------------------------------
CREATE OR REPLACE FUNCTION app_internal.validate_settings(p jsonb)
RETURNS text
LANGUAGE plpgsql IMMUTABLE
SET search_path = ''
AS $$
DECLARE
  v_kunci text;
  v_allowed text[] := ARRAY[
    'timer_detik','acak_soal','acak_opsi','jumlah_nyawa',
    'ronde_detik','mole_ms','spawn_ms','cek_instan',
    'izinkan_main_ulang','wajib_nama_asli'
  ];
  v_bool_keys text[] := ARRAY[
    'acak_soal','acak_opsi','cek_instan','izinkan_main_ulang','wajib_nama_asli'
  ];
  v_num numeric;
BEGIN
  IF p IS NULL THEN RETURN NULL; END IF;
  IF jsonb_typeof(p) <> 'object' THEN RETURN 'VALIDATION_ERROR'; END IF;

  -- Tolak kunci asing
  FOR v_kunci IN SELECT * FROM jsonb_object_keys(p) LOOP
    IF NOT (v_kunci = ANY (v_allowed)) THEN RETURN 'VALIDATION_ERROR'; END IF;
  END LOOP;

  -- timer_detik: 10/20/30/60 atau JSON null
  IF p ? 'timer_detik' AND jsonb_typeof(p->'timer_detik') <> 'null' THEN
    IF jsonb_typeof(p->'timer_detik') <> 'number'
       OR (p->>'timer_detik') !~ '^-?[0-9]+$' THEN
      RETURN 'VALIDATION_ERROR';
    END IF;
    v_num := (p->>'timer_detik')::numeric;
    IF v_num NOT IN (10, 20, 30, 60) THEN RETURN 'VALIDATION_ERROR'; END IF;
  END IF;

  -- jumlah_nyawa: integer 1..5
  IF p ? 'jumlah_nyawa' THEN
    IF jsonb_typeof(p->'jumlah_nyawa') <> 'number'
       OR (p->>'jumlah_nyawa') !~ '^-?[0-9]+$' THEN
      RETURN 'VALIDATION_ERROR';
    END IF;
    v_num := (p->>'jumlah_nyawa')::numeric;
    IF v_num < 1 OR v_num > 5 THEN RETURN 'VALIDATION_ERROR'; END IF;
  END IF;

  -- ronde_detik: integer 30..120
  IF p ? 'ronde_detik' THEN
    IF jsonb_typeof(p->'ronde_detik') <> 'number'
       OR (p->>'ronde_detik') !~ '^-?[0-9]+$' THEN
      RETURN 'VALIDATION_ERROR';
    END IF;
    v_num := (p->>'ronde_detik')::numeric;
    IF v_num < 30 OR v_num > 120 THEN RETURN 'VALIDATION_ERROR'; END IF;
  END IF;

  -- mole_ms: integer 800..3000
  IF p ? 'mole_ms' THEN
    IF jsonb_typeof(p->'mole_ms') <> 'number'
       OR (p->>'mole_ms') !~ '^-?[0-9]+$' THEN
      RETURN 'VALIDATION_ERROR';
    END IF;
    v_num := (p->>'mole_ms')::numeric;
    IF v_num < 800 OR v_num > 3000 THEN RETURN 'VALIDATION_ERROR'; END IF;
  END IF;

  -- spawn_ms: integer 500..2000
  IF p ? 'spawn_ms' THEN
    IF jsonb_typeof(p->'spawn_ms') <> 'number'
       OR (p->>'spawn_ms') !~ '^-?[0-9]+$' THEN
      RETURN 'VALIDATION_ERROR';
    END IF;
    v_num := (p->>'spawn_ms')::numeric;
    IF v_num < 500 OR v_num > 2000 THEN RETURN 'VALIDATION_ERROR'; END IF;
  END IF;

  -- Kunci boolean wajib bertipe JSON boolean
  FOREACH v_kunci IN ARRAY v_bool_keys LOOP
    IF p ? v_kunci AND jsonb_typeof(p->v_kunci) <> 'boolean' THEN
      RETURN 'VALIDATION_ERROR';
    END IF;
  END LOOP;

  RETURN NULL;
END;
$$;

-- 3. Trigger validate_activity_ready (BEFORE INSERT OR UPDATE) ----------------
CREATE OR REPLACE FUNCTION app_internal.trg_validate_activity_ready()
RETURNS trigger
LANGUAGE plpgsql VOLATILE
SET search_path = ''
AS $$
DECLARE
  v_err text;
BEGIN
  IF NEW.status = 'siap' THEN
    v_err := app_internal.validate_content(NEW.jenis_konten, NEW.konten);
    IF v_err IS NOT NULL THEN
      RAISE EXCEPTION 'ACTIVITY_NOT_READY' USING ERRCODE = 'P0001';
    END IF;
    v_err := app_internal.validate_settings(NEW.pengaturan);
    IF v_err IS NOT NULL THEN
      RAISE EXCEPTION 'ACTIVITY_NOT_READY' USING ERRCODE = 'P0001';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS validate_activity_ready ON public.activities;
CREATE TRIGGER validate_activity_ready
  BEFORE INSERT OR UPDATE OF status, konten, pengaturan, jenis_konten ON public.activities
  FOR EACH ROW EXECUTE FUNCTION app_internal.trg_validate_activity_ready();

-- 4. Kurasi app_internal.profanity_words --------------------------------------
-- Hapus entri hasil normalisasi <= 2 karakter (mis. 'a' dari 'a$$', 'sh' dari 'sh**')
-- dan kata non-kasar yang memicu false positive pada nama/konteks sekolah.
DELETE FROM app_internal.profanity_words
WHERE char_length(kata) <= 2
   OR kata IN (
     'taiwan', 'dumbbell', 'tool', 'clown', 'cerewet', 'payah', 'norak',
     'perebut', 'alay', 'lame', 'garbage', 'trash', 'loser', 'looser',
     'useless', 'worthless', 'pathetic', 'freak', 'bozo', 'buffoon',
     'memalukan', 'pengecut', 'pecundang', 'kampungan'
   );

-- 5. app_internal.contains_profanity (STABLE, token-aware, set-based) ---------
CREATE OR REPLACE FUNCTION app_internal.contains_profanity(p_teks text)
RETURNS boolean
LANGUAGE plpgsql STABLE
SET search_path = ''
AS $$
DECLARE
  v_leet text;
  v_compact text;
  v_tokens text[];
BEGIN
  IF p_teks IS NULL OR btrim(p_teks) = '' THEN
    RETURN false;
  END IF;

  -- Kecilkan + substitusi angka/simbol leet umum
  v_leet := replace(replace(replace(replace(replace(replace(
    lower(p_teks),
    '0', 'o'), '1', 'i'), '3', 'e'), '4', 'a'), '5', 's'), '@', 'a');

  v_compact := regexp_replace(v_leet, '[^a-z]', '', 'g');
  IF v_compact = '' THEN
    RETURN false;
  END IF;

  SELECT COALESCE(array_agg(t), ARRAY[]::text[]) INTO v_tokens
  FROM unnest(regexp_split_to_array(v_leet, '[^a-z]+')) AS t
  WHERE t <> '';

  RETURN EXISTS (
    SELECT 1
    FROM app_internal.profanity_words w
    WHERE w.kata = v_compact
       OR w.kata = ANY (v_tokens)
       OR (
         char_length(w.kata) >= 5
         AND EXISTS (
           SELECT 1
           FROM unnest(v_tokens) AS tok
           WHERE position(w.kata IN tok) > 0
         )
       )
       OR (
         char_length(w.kata) >= 6
         AND position(w.kata IN v_compact) > 0
       )
  );
END;
$$;

COMMENT ON FUNCTION app_internal.validate_content(text, jsonb) IS
'Validasi struktur dan batas konten qa/pairs/groups. NULL=valid, text=kode error.';
COMMENT ON FUNCTION app_internal.validate_settings(jsonb) IS
'Validasi kunci, tipe JSON, dan rentang pengaturan sesi. NULL=valid.';
COMMENT ON FUNCTION app_internal.contains_profanity(text) IS
'STABLE. True bila teks mengandung kata kasar (token-aware + anti-obfuskasi spasi/leet).';
