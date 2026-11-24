-- ============================================================================
-- Migrasi 17 (fn_internal_profanity) — TASK-28
-- FR-ID-03. Filter nickname/nama di server.
--
-- Tabel kata + fungsi contains_profanity:
--   kecilkan, buang non-huruf/angka, substitusi 0->o 1->i 3->e 4->a 5->s @->a.
--   kata <=4 char cocok utuh; >4 char cocok substring.
-- Seed awal minimal; tim review tambah lewat migrasi baru (jangan edit ini).
-- ============================================================================

CREATE TABLE IF NOT EXISTS app_internal.profanity_words (
  kata text PRIMARY KEY
);

-- Seed awal (sampel review; tambah via migrasi baru)
INSERT INTO app_internal.profanity_words (kata) VALUES
  ('anjing'), ('bangsat'), ('bajingan'), ('tolol'), ('goblok'),
  ('idiot'), ('kampret'), ('kontol'), ('memek'), ('ngentot')
ON CONFLICT DO NOTHING;

CREATE OR REPLACE FUNCTION app_internal.contains_profanity(p_teks text)
RETURNS boolean
LANGUAGE plpgsql IMMUTABLE
SET search_path = ''
AS $$
DECLARE
  v_norm text;
  v_kata text;
BEGIN
  IF p_teks IS NULL OR p_teks = '' THEN RETURN false; END IF;
  -- kecilkan + substitusi angka umum
  v_norm := lower(p_teks);
  v_norm := replace(replace(replace(replace(replace(replace(
    v_norm, '0', 'o'), '1', 'i'), '3', 'e'), '4', 'a'), '5', 's'), '@', 'a');
  -- singkirkan spasi/tanda baca (simpan huruf saja)
  v_norm := regexp_replace(v_norm, '[^a-z]', '', 'g');

  FOR v_kata IN SELECT kata FROM app_internal.profanity_words LOOP
    IF char_length(v_kata) <= 4 THEN
      IF v_norm = v_kata THEN RETURN true; END IF;
    ELSE
      IF position(v_kata IN v_norm) > 0 THEN RETURN true; END IF;
    END IF;
  END LOOP;
  RETURN false;
END;
$$;

COMMENT ON FUNCTION app_internal.contains_profanity(text) IS 'True bila teks mengandung kata kasar (normalisasi leet).';
