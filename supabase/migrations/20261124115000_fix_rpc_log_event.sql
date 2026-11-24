-- ============================================================================
-- Migrasi 32 (fix_rpc_log_event) — Tahap 6
-- Perbaikan forward-only untuk RPC-11 log_event (TASK-36):
--   * NULL-safe allowlist check (p_event IS NULL -> VALIDATION_ERROR, bukan 500)
--   * Validasi p_metadata wajib JSON object (tolak array/skalar) + batas <= 1 KB
--   * Rate limit seluruh event publik (rpc_error 20/mnt, lainnya 60/mnt)
--     dengan fallback key 'anon_no_device' bila p_device_id NULL/kosong
--   * Lookup p_code memprioritaskan sesi aktif (status <> 'ended') lalu terbaru
--   * Hash dev memakai app_internal.device_hash (12 char hex, seragam KPI-02)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.log_event(
  p_event text,
  p_metadata jsonb DEFAULT '{}',
  p_code text DEFAULT NULL,
  p_token text DEFAULT NULL,
  p_device_id text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql VOLATILE SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_sess uuid := NULL;
  v_part uuid := NULL;
  v_dev text := NULL;
  v_meta jsonb;
  v_rl_key text;
  v_allowed text[] := ARRAY[
    'student_landing', 'web_vital_lcp', 'teacher_flow_completed', 'rpc_error'
  ];
BEGIN
  IF p_event IS NULL OR NOT (p_event = ANY (v_allowed)) THEN
    RETURN app_internal.err('VALIDATION_ERROR', 'Event telemetri tidak dikenal.');
  END IF;

  v_meta := CASE
    WHEN p_metadata IS NULL OR jsonb_typeof(p_metadata) = 'null' THEN '{}'::jsonb
    ELSE p_metadata
  END;
  IF jsonb_typeof(v_meta) IS DISTINCT FROM 'object' THEN
    RETURN app_internal.err('VALIDATION_ERROR', 'Metadata telemetri harus berupa objek JSON.');
  END IF;
  IF octet_length(v_meta::text) > 1024 THEN
    RETURN app_internal.err('VALIDATION_ERROR', 'Ukuran metadata melebihi batas 1 KB.');
  END IF;

  -- Rate limit semua event publik; fallback key mencegah bypass saat p_device_id NULL
  v_rl_key := COALESCE(NULLIF(btrim(p_device_id), ''), 'anon_no_device');
  IF p_event = 'rpc_error' THEN
    IF NOT app_internal.hit_rate_limit('rpc_error', v_rl_key, 20) THEN
      RETURN app_internal.err('RATE_LIMIT_EXCEEDED');
    END IF;
  ELSE
    IF NOT app_internal.hit_rate_limit('log_event', v_rl_key, 60) THEN
      RETURN app_internal.err('RATE_LIMIT_EXCEEDED');
    END IF;
  END IF;

  -- Session dari kode (prioritaskan sesi aktif, lalu terbaru)
  IF p_code IS NOT NULL AND btrim(p_code) <> '' THEN
    SELECT id INTO v_sess
    FROM public.sessions
    WHERE kode = upper(btrim(p_code))
    ORDER BY (status <> 'ended') DESC, opened_at DESC
    LIMIT 1;
  END IF;

  -- Participant dari token hash
  IF p_token IS NOT NULL AND btrim(p_token) <> '' THEN
    SELECT id INTO v_part
    FROM public.participants
    WHERE participant_token_hash = app_internal.hash_token(p_token)
    LIMIT 1;
  END IF;

  -- Hash dev 12 karakter hex via helper bersama (KPI-02)
  v_dev := app_internal.device_hash(p_device_id, v_sess);

  INSERT INTO public.analytics_events
    (event_name, session_id, participant_id, metadata)
  VALUES (
    p_event,
    v_sess,
    v_part,
    v_meta || jsonb_build_object('dev', v_dev)
  );

  RETURN app_internal.ok(jsonb_build_object('logged', true));
END;
$$;

REVOKE ALL ON FUNCTION public.log_event(text, jsonb, text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.log_event(text, jsonb, text, text, text) TO anon, authenticated;

COMMENT ON FUNCTION public.log_event(text, jsonb, text, text, text) IS
'RPC-11 telemetri klien allowlist (NULL-safe, validasi object <=1KB, rate limit menyeluruh, device_hash 12 char).';
