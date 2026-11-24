-- ============================================================================
-- Migrasi 18 (fn_internal_integrity) — TASK-29
-- PRD §7.8.1, TECH_SPEC §5.4. Bobot pelanggaran dihitung server.
--
-- integrity_weights: 10 baris seed (5 keras, 2 lunak, 3 info).
-- process_integrity_events(p_attempt, p_level, p_caps, p_events, p_sumber):
--   max 50 event, metadata <=256 byte, tolak 2 jenis server-only dari klien,
--   level off = catat nol, penalty = jumlah bobot keras,
--   flag lingkungan_terbatas/no_fullscreen -> bobot blur/fullscreen 0.
-- Return: penalty_weight_total (int).
-- ============================================================================

CREATE TABLE IF NOT EXISTS app_internal.integrity_weights (
  jenis    text PRIMARY KEY,
  kategori text NOT NULL CHECK (kategori IN ('keras','lunak','info')),
  bobot    smallint NOT NULL CHECK (bobot BETWEEN 0 AND 2)
);

INSERT INTO app_internal.integrity_weights (jenis, kategori, bobot) VALUES
  ('tab_tersembunyi',      'keras', 1),
  ('keluar_fullscreen',    'keras', 1),
  ('multi_tab',            'keras', 2),
  ('reaksi_tak_wajar',     'keras', 2),
  ('dugaan_spoofing',      'keras', 1),
  ('fokus_hilang_singkat', 'lunak', 0),
  ('koneksi_terputus',     'lunak', 0),
  ('no_fullscreen',        'info',  0),
  ('lingkungan_terbatas',  'info',  0),
  ('grace_warning_shown',  'info',  0)
ON CONFLICT (jenis) DO UPDATE SET kategori = EXCLUDED.kategori, bobot = EXCLUDED.bobot;

CREATE OR REPLACE FUNCTION app_internal.process_integrity_events(
  p_attempt_id uuid,
  p_level text,
  p_caps text[],
  p_events jsonb,
  p_sumber text DEFAULT 'klien'
)
RETURNS int
LANGUAGE plpgsql VOLATILE
SET search_path = ''
AS $$
DECLARE
  v_n int;
  v_ev jsonb;
  v_jenis text;
  v_w record;
  v_bobot smallint;
  v_penalty int := 0;
  v_iab boolean := COALESCE(p_caps @> ARRAY['lingkungan_terbatas'], false)
                OR COALESCE(p_caps @> ARRAY['no_fullscreen'], false);
BEGIN
  IF p_level = 'off' THEN RETURN 0; END IF;
  IF p_events IS NULL THEN RETURN 0; END IF;
  v_n := jsonb_array_length(p_events);
  IF v_n > 50 THEN
    RAISE EXCEPTION 'TOO_MANY_EVENTS' USING ERRCODE = 'P0001';
  END IF;

  FOR v_ev IN SELECT * FROM jsonb_array_elements(p_events) LOOP
    v_jenis := v_ev->>'jenis';
    -- tolak jenis server-only dari klien
    IF p_sumber = 'klien' AND v_jenis IN ('reaksi_tak_wajar','dugaan_spoofing') THEN
      RAISE EXCEPTION 'FORBIDDEN_EVENT' USING ERRCODE = 'P0001';
    END IF;
    IF octet_length(COALESCE(v_ev->'metadata', '{}'::jsonb)::text) > 256 THEN
      RAISE EXCEPTION 'METADATA_TOO_BIG' USING ERRCODE = 'P0001';
    END IF;

    SELECT * INTO v_w FROM app_internal.integrity_weights WHERE jenis = v_jenis;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'UNKNOWN_EVENT' USING ERRCODE = 'P0001';
    END IF;

    v_bobot := v_w.bobot;
    -- IAB: blur/fullscreen berbobot 0
    IF v_iab AND v_jenis IN ('tab_tersembunyi','keluar_fullscreen','fokus_hilang_singkat') THEN
      v_bobot := 0;
    END IF;

    INSERT INTO public.integrity_events (attempt_id, jenis, kategori, bobot, metadata)
    VALUES (p_attempt_id, v_jenis, v_w.kategori, v_bobot,
            COALESCE(v_ev->'metadata', '{}'::jsonb));

    IF v_w.kategori = 'keras' THEN
      v_penalty := v_penalty + v_bobot;
    END IF;
  END LOOP;

  RETURN v_penalty;
END;
$$;

COMMENT ON FUNCTION app_internal.process_integrity_events(uuid, text, text[], jsonb, text) IS
'Proses event integritas server-side. Return penalty (jumlah bobot keras).';
