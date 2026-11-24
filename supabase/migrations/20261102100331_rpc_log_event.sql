-- ============================================================================
-- Migrasi 26 (rpc_log_event) — TASK-36
-- RPC-11 log_event. Telemetri klien aman.
--
-- Allowlist: student_landing, web_vital_lcp, teacher_flow_completed, rpc_error.
-- Lain -> VALIDATION_ERROR. Metadata <=1KB. session dari kode (server),
-- participant dari token hash. dev = hash(device+session) potong 16.
-- rpc_error rate limit 20/mnt per device -> RATE_LIMIT_EXCEEDED.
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
  v_allowed text[] := ARRAY[
    'student_landing','web_vital_lcp','teacher_flow_completed','rpc_error'];
BEGIN
  IF NOT (p_event = ANY (v_allowed)) THEN
    RETURN app_internal.err('VALIDATION_ERROR', 'msg-event-tak-dikenal');
  END IF;
  IF octet_length(COALESCE(p_metadata, '{}'::jsonb)::text) > 1024 THEN
    RETURN app_internal.err('VALIDATION_ERROR', 'msg-metadata-besar');
  END IF;

  -- rpc_error rate limit 20/mnt per device
  IF p_event = 'rpc_error' AND p_device_id IS NOT NULL THEN
    IF NOT app_internal.hit_rate_limit('rpc_error', p_device_id, 20) THEN
      RETURN app_internal.err('RATE_LIMIT_EXCEEDED', 'msg-terlalu-sering');
    END IF;
  END IF;

  -- session dari kode (server, bukan klien)
  IF p_code IS NOT NULL THEN
    SELECT id INTO v_sess FROM public.sessions WHERE kode = upper(p_code) LIMIT 1;
  END IF;
  -- participant dari token hash
  IF p_token IS NOT NULL THEN
    SELECT id INTO v_part FROM public.participants
    WHERE participant_token_hash = app_internal.hash_token(p_token) LIMIT 1;
  END IF;
  -- dev: hash(device+session) potong 16, bukan mentah
  IF p_device_id IS NOT NULL THEN
    v_dev := substring(app_internal.hash_token(
      p_device_id || COALESCE(v_sess::text, '')), 1, 16);
  END IF;

  INSERT INTO public.analytics_events
    (event_name, session_id, participant_id, metadata)
  VALUES (p_event, v_sess, v_part,
    COALESCE(p_metadata, '{}'::jsonb) || jsonb_build_object('dev', v_dev));

  RETURN app_internal.ok(jsonb_build_object('logged', true));
END;
$$;

REVOKE ALL ON FUNCTION public.log_event(text, jsonb, text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.log_event(text, jsonb, text, text, text) TO anon, authenticated;

COMMENT ON FUNCTION public.log_event(text, jsonb, text, text, text) IS 'RPC-11 telemetri klien allowlist.';
