-- ============================================================================
-- Migrasi 16 (fn_internal_validate) — TASK-27
-- TECH_SPEC §3.2, FR-ACT-01/05, FR-GAME-05
--
-- validate_content(jenis, konten): batas jumlah + opsi + tepat 1 benar.
--   qa: 2-100 soal, opsi 2-6, tepat 1 benar per soal
--   pairs: 3-100 kartu
--   groups: 2-6 grup, 4-60 item
-- validate_settings(p): kunci + rentang sesuai tabel skema pengaturan.
-- Trigger validate_activity_ready: tolak draft->siap bila konten invalid.
-- Return: NULL = valid; text = kode error (ACTIVITY_NOT_READY).
-- ============================================================================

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
  v_nopsi int;
  v_nbenar int;
  v_ngrup int;
  v_nitem int;
BEGIN
  IF p_konten IS NULL OR jsonb_typeof(p_konten) <> 'array' THEN
    RETURN 'ACTIVITY_NOT_READY';
  END IF;
  v_n := jsonb_array_length(p_konten);

  IF p_jenis = 'qa' THEN
    IF v_n < 2 OR v_n > 100 THEN RETURN 'ACTIVITY_NOT_READY'; END IF;
    FOR v_soal IN SELECT * FROM jsonb_array_elements(p_konten) LOOP
      v_nopsi := jsonb_array_length(COALESCE(v_soal->'opsi', '[]'::jsonb));
      IF v_nopsi < 2 OR v_nopsi > 6 THEN RETURN 'ACTIVITY_NOT_READY'; END IF;
      SELECT count(*) INTO v_nbenar
      FROM jsonb_array_elements(COALESCE(v_soal->'opsi', '[]'::jsonb)) o
      WHERE (o->>'is_correct')::boolean IS TRUE;
      IF v_nbenar <> 1 THEN RETURN 'ACTIVITY_NOT_READY'; END IF;
    END LOOP;
  ELSIF p_jenis = 'pairs' THEN
    IF v_n < 3 OR v_n > 100 THEN RETURN 'ACTIVITY_NOT_READY'; END IF;
  ELSIF p_jenis = 'groups' THEN
    -- konten groups: array grup {grup_id, items:[...]}
    v_ngrup := v_n;
    IF v_ngrup < 2 OR v_ngrup > 6 THEN RETURN 'ACTIVITY_NOT_READY'; END IF;
    SELECT COALESCE(sum(jsonb_array_length(COALESCE(g->'items', '[]'::jsonb))), 0)
      INTO v_nitem FROM jsonb_array_elements(p_konten) g;
    IF v_nitem < 4 OR v_nitem > 60 THEN RETURN 'ACTIVITY_NOT_READY'; END IF;
  ELSE
    RETURN 'ACTIVITY_NOT_READY';
  END IF;

  RETURN NULL;
END;
$$;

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
    'izinkan_main_ulang','wajib_nama_asli'];
  v_timer int;
BEGIN
  IF p IS NULL THEN RETURN NULL; END IF;
  -- tolak kunci asing
  FOR v_kunci IN SELECT * FROM jsonb_object_keys(p) LOOP
    IF NOT (v_kunci = ANY (v_allowed)) THEN RETURN 'VALIDATION_ERROR'; END IF;
  END LOOP;

  -- timer_detik: 10/20/30/60/null
  IF p ? 'timer_detik' AND (p->'timer_detik') IS NOT NULL
     AND jsonb_typeof(p->'timer_detik') <> 'null' THEN
    v_timer := (p->>'timer_detik')::int;
    IF v_timer NOT IN (10, 20, 30, 60) THEN RETURN 'VALIDATION_ERROR'; END IF;
  END IF;

  IF p ? 'jumlah_nyawa' THEN
    IF (p->>'jumlah_nyawa')::int NOT BETWEEN 1 AND 5 THEN RETURN 'VALIDATION_ERROR'; END IF;
  END IF;
  IF p ? 'ronde_detik' THEN
    IF (p->>'ronde_detik')::int NOT BETWEEN 30 AND 120 THEN RETURN 'VALIDATION_ERROR'; END IF;
  END IF;
  IF p ? 'mole_ms' THEN
    IF (p->>'mole_ms')::int NOT BETWEEN 800 AND 3000 THEN RETURN 'VALIDATION_ERROR'; END IF;
  END IF;
  IF p ? 'spawn_ms' THEN
    IF (p->>'spawn_ms')::int NOT BETWEEN 500 AND 2000 THEN RETURN 'VALIDATION_ERROR'; END IF;
  END IF;

  RETURN NULL;
END;
$$;

-- Trigger: cegah draft -> siap bila konten/settings invalid
CREATE OR REPLACE FUNCTION app_internal.trg_validate_activity_ready()
RETURNS trigger
LANGUAGE plpgsql VOLATILE
SET search_path = ''
AS $$
DECLARE
  v_err text;
BEGIN
  IF NEW.status = 'siap' AND (OLD.status IS DISTINCT FROM 'siap') THEN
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
  BEFORE UPDATE OF status, konten, pengaturan, jenis_konten ON public.activities
  FOR EACH ROW EXECUTE FUNCTION app_internal.trg_validate_activity_ready();

COMMENT ON FUNCTION app_internal.validate_content(text, jsonb) IS 'Validasi konten per jenis. NULL=valid, text=kode error.';
COMMENT ON FUNCTION app_internal.validate_settings(jsonb) IS 'Validasi kunci+rentang pengaturan. NULL=valid.';
