-- ============================================================================
-- Migrasi 33 (rpc_get_session_public) — TASK-37 (RPC-04)
-- TECH_SPEC §4.2, §4.3, FR-SES-03, FR-SEC-08
--
-- Informasi publik sesi berdasarkan kode untuk halaman gabung (/join):
--   * Normalisasi kode: upper(btrim(p_code)) + guard panjang tepat 6 char
--   * Lookup 2-tahap bertipe char(6):
--       1) status <> 'ended' (Index Scan via partial index ux_sessions_kode_aktif)
--       2) fallback sesi ended terbaru (Index Scan via idx_sessions_kode_opened)
--   * Status efektif dihitung lewat app_internal.effective_status
--   * Mengembalikan HANYA field publik (tanpa content_snapshot, kunci, PII)
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_sessions_kode_opened
  ON public.sessions (kode, opened_at DESC);

CREATE OR REPLACE FUNCTION public.get_session_public(p_code text)
RETURNS jsonb
LANGUAGE plpgsql VOLATILE SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_code text;
  v_code_char char(6);
  v_s record;
  v_eff_status text;
  v_cfg jsonb;
  v_wajib_nama_asli boolean;
  v_timer_detik int;
  v_izinkan_main_ulang boolean;
BEGIN
  v_code := upper(btrim(COALESCE(p_code, '')));
  IF v_code = '' OR char_length(v_code) <> 6 THEN
    RETURN app_internal.err('SESSION_NOT_FOUND');
  END IF;
  v_code_char := v_code::char(6);

  -- Tahap 1 (jalur cepat): prioritaskan sesi aktif via ux_sessions_kode_aktif
  SELECT
    s.status,
    s.game_type,
    s.integrity_level,
    s.pengaturan,
    s.expires_at,
    s.closed_at
  INTO v_s
  FROM public.sessions s
  WHERE s.kode = v_code_char
    AND s.status <> 'ended'
  LIMIT 1;

  -- Tahap 2 (fallback): sesi ended terbaru via idx_sessions_kode_opened
  IF NOT FOUND THEN
    SELECT
      s.status,
      s.game_type,
      s.integrity_level,
      s.pengaturan,
      s.expires_at,
      s.closed_at
    INTO v_s
    FROM public.sessions s
    WHERE s.kode = v_code_char
    ORDER BY s.opened_at DESC
    LIMIT 1;
  END IF;

  IF NOT FOUND THEN
    RETURN app_internal.err('SESSION_NOT_FOUND');
  END IF;

  SELECT e.eff_status
  INTO v_eff_status
  FROM app_internal.effective_status(v_s.status, v_s.expires_at, v_s.closed_at) e;

  v_cfg := CASE
    WHEN v_s.pengaturan IS NOT NULL AND jsonb_typeof(v_s.pengaturan) = 'object'
      THEN v_s.pengaturan
    ELSE '{}'::jsonb
  END;

  v_wajib_nama_asli := CASE
    WHEN v_cfg ? 'wajib_nama_asli' AND jsonb_typeof(v_cfg->'wajib_nama_asli') = 'boolean'
      THEN (v_cfg->>'wajib_nama_asli')::boolean
    ELSE true
  END;

  v_timer_detik := CASE
    WHEN v_cfg ? 'timer_detik'
         AND jsonb_typeof(v_cfg->'timer_detik') = 'number'
         AND (v_cfg->>'timer_detik') ~ '^-?[0-9]+$'
      THEN (v_cfg->>'timer_detik')::int
    ELSE NULL
  END;

  v_izinkan_main_ulang := CASE
    WHEN v_cfg ? 'izinkan_main_ulang' AND jsonb_typeof(v_cfg->'izinkan_main_ulang') = 'boolean'
      THEN (v_cfg->>'izinkan_main_ulang')::boolean
    ELSE false
  END;

  RETURN app_internal.ok(
    jsonb_build_object(
      'status', v_eff_status,
      'game_type', v_s.game_type,
      'integrity_level', v_s.integrity_level,
      'wajib_nama_asli', v_wajib_nama_asli,
      'pengaturan_publik', jsonb_build_object(
        'timer_detik', v_timer_detik,
        'izinkan_main_ulang', v_izinkan_main_ulang
      )
    )
  );
END;
$$;

REVOKE ALL ON FUNCTION public.get_session_public(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_session_public(text) TO anon, authenticated;

COMMENT ON FUNCTION public.get_session_public(text) IS
'RPC-04 info publik sesi dari kode (normalisasi upper+btrim, effective_status, tanpa bocor snapshot/PII).';
