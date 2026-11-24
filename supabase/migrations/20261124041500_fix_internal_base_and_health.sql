-- ============================================================================
-- Migrasi 28 (fix_internal_base_and_health) — Tahap 2
-- Perbaikan forward-only untuk:
--   * app_internal.err          : dukung details opsional + pesan ID default
--   * app_internal.device_hash  : helper hash device+session 12 char (KPI-02)
--   * app_internal.effective_status : VOLATILE + clock_timestamp() + eff_closed_at ended
--   * app_internal.hit_rate_limit   : guard NULL / p_max <= 0
--   * public.health_ping        : VOLATILE + server_time UTC ISO 8601 (...Z)
-- ============================================================================

-- 1. app_internal.err(code, msg_id, details) ----------------------------------
-- Hapus signature lama (text, text) agar tidak ambigu dengan signature baru
-- yang memiliki parameter default.
DROP FUNCTION IF EXISTS app_internal.err(text, text);

CREATE OR REPLACE FUNCTION app_internal.err(
  p_code text,
  p_msg_id text DEFAULT NULL,
  p_details jsonb DEFAULT NULL
)
RETURNS jsonb
LANGUAGE sql IMMUTABLE
SET search_path = ''
AS $$
  SELECT jsonb_build_object(
    'ok', false,
    'error_code', p_code,
    'message_id', COALESCE(
      NULLIF(p_msg_id, ''),
      CASE p_code
        WHEN 'SESSION_NOT_FOUND'         THEN 'Kode sesi tidak ditemukan. Periksa kembali kode dari gurumu.'
        WHEN 'SESSION_CLOSED'            THEN 'Sesi ini sudah ditutup untuk peserta baru.'
        WHEN 'SESSION_ENDED'             THEN 'Sesi sudah berakhir.'
        WHEN 'INVALID_PARTICIPANT_TOKEN' THEN 'Sesi belajarmu tidak valid atau sudah berakhir. Silakan gabung ulang.'
        WHEN 'ATTEMPT_ALREADY_SUBMITTED' THEN 'Jawabanmu sudah terkirim sebelumnya.'
        WHEN 'MAX_ATTEMPTS_REACHED'      THEN 'Kesempatan bermain untuk sesi ini sudah habis.'
        WHEN 'PROFANITY_DETECTED'        THEN 'Nama atau panggilan mengandung kata yang tidak diizinkan.'
        WHEN 'RATE_LIMIT_EXCEEDED'       THEN 'Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi.'
        WHEN 'VALIDATION_ERROR'          THEN 'Data yang dikirim belum sesuai. Periksa kembali isianmu.'
        WHEN 'UNAUTHORIZED'              THEN 'Silakan masuk dengan akun guru terlebih dahulu.'
        WHEN 'FORBIDDEN'                 THEN 'Kamu tidak memiliki izin untuk mengakses data ini.'
        WHEN 'ACTIVITY_NOT_FOUND'        THEN 'Aktivitas tidak ditemukan atau sudah dihapus.'
        WHEN 'ACTIVITY_NOT_READY'        THEN 'Aktivitas belum siap dibuka menjadi sesi.'
        WHEN 'INVALID_TRANSITION'        THEN 'Perubahan status sesi tidak diizinkan.'
        WHEN 'ATTEMPT_NOT_FOUND'         THEN 'Data percobaan tidak ditemukan.'
        WHEN 'ITEM_OUT_OF_ORDER'         THEN 'Soal yang dijawab tidak sesuai urutan aktif.'
        ELSE 'Terjadi kesalahan. Silakan coba lagi.'
      END
    )
  ) || CASE
    WHEN p_details IS NOT NULL THEN jsonb_build_object('details', p_details)
    ELSE '{}'::jsonb
  END;
$$;

COMMENT ON FUNCTION app_internal.err(text, text, jsonb) IS
'Envelope gagal RPC: {ok:false, error_code, message_id, details?}. Pesan Indonesia default per TECH_SPEC §4.5.';

-- 2. app_internal.device_hash(device_id, session_id) --------------------------
CREATE OR REPLACE FUNCTION app_internal.device_hash(
  p_device_id text,
  p_session_id uuid DEFAULT NULL
)
RETURNS text
LANGUAGE sql IMMUTABLE
SET search_path = ''
AS $$
  SELECT CASE
    WHEN p_device_id IS NULL OR btrim(p_device_id) = '' THEN NULL
    ELSE left(
      app_internal.hash_token(p_device_id || COALESCE(p_session_id::text, '')),
      12
    )
  END;
$$;

COMMENT ON FUNCTION app_internal.device_hash(text, uuid) IS
'Hash terpotong 12 char hex dari device_id + session_id untuk korelasi telemetri KPI-02.';

-- 3. app_internal.effective_status --------------------------------------------
CREATE OR REPLACE FUNCTION app_internal.effective_status(
  p_status text,
  p_expires_at timestamptz,
  p_closed_at timestamptz,
  p_now timestamptz DEFAULT clock_timestamp()
)
RETURNS TABLE (
  eff_status text,
  eff_closed_at timestamptz,
  submit_allowed boolean
)
LANGUAGE sql VOLATILE
SET search_path = ''
AS $$
  SELECT
    CASE
      WHEN p_status = 'ended' THEN 'ended'
      WHEN p_status = 'closed' THEN 'closed'
      WHEN p_expires_at IS NULL THEN 'open'
      WHEN p_now > p_expires_at + interval '10 minutes' THEN 'ended'
      WHEN p_now >= p_expires_at THEN 'closed'
      ELSE 'open'
    END AS eff_status,
    CASE
      WHEN p_status IN ('closed', 'ended') THEN p_closed_at
      WHEN p_expires_at IS NULL THEN NULL
      WHEN p_now >= p_expires_at THEN p_expires_at
      ELSE NULL
    END AS eff_closed_at,
    CASE
      WHEN p_status = 'ended' THEN false
      WHEN p_status = 'closed' THEN
        (p_closed_at IS NOT NULL AND p_now <= p_closed_at + interval '10 minutes')
      WHEN p_expires_at IS NULL THEN true
      WHEN p_now > p_expires_at + interval '10 minutes' THEN false
      ELSE true
    END AS submit_allowed;
$$;

COMMENT ON FUNCTION app_internal.effective_status(text, timestamptz, timestamptz, timestamptz) IS
'Status efektif sesi + submit_allowed (VOLATILE, default clock_timestamp()). Grace 10 menit.';

-- 4. app_internal.hit_rate_limit ----------------------------------------------
CREATE OR REPLACE FUNCTION app_internal.hit_rate_limit(
  p_scope text,
  p_key text,
  p_max int,
  p_now timestamptz DEFAULT clock_timestamp()
)
RETURNS boolean
LANGUAGE plpgsql VOLATILE
SET search_path = ''
AS $$
DECLARE
  v_window timestamptz := date_trunc('minute', COALESCE(p_now, clock_timestamp()));
  v_hits int;
BEGIN
  IF p_scope IS NULL OR btrim(p_scope) = ''
     OR p_key IS NULL OR btrim(p_key) = ''
     OR p_max IS NULL OR p_max <= 0 THEN
    RETURN false;
  END IF;

  INSERT INTO public.rate_limits (scope, bucket_key, window_start, hits)
  VALUES (p_scope, p_key, v_window, 1)
  ON CONFLICT (scope, bucket_key, window_start)
  DO UPDATE SET hits = public.rate_limits.hits + 1
  RETURNING hits INTO v_hits;

  RETURN v_hits <= p_max;
END;
$$;

COMMENT ON FUNCTION app_internal.hit_rate_limit(text, text, int, timestamptz) IS
'Rate limit per menit per (scope,key). Guard NULL/max<=0; true = lolos, false = lewat batas.';

-- 5. public.health_ping -------------------------------------------------------
CREATE OR REPLACE FUNCTION public.health_ping()
RETURNS jsonb
LANGUAGE sql VOLATILE SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT app_internal.ok(
    jsonb_build_object(
      'db', true,
      'now', clock_timestamp(),
      'server_time', to_char(clock_timestamp() AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"')
    )
  );
$$;

REVOKE ALL ON FUNCTION public.health_ping() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.health_ping() TO anon, authenticated;

COMMENT ON FUNCTION public.health_ping() IS
'RPC-12 keep-alive. Return {ok:true, data:{db:true, now, server_time (UTC ISO 8601)}}.';
