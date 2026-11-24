-- ============================================================================
-- Migrasi 25 (rpc_health_ping_fixtime) — TASK-35 follow-up
-- Samakan kunci dengan AC: data.server_time (ISO 8601 UTC).
-- now + db tetap (kompatibel), tambah server_time.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.health_ping()
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT app_internal.ok(
    jsonb_build_object('db', true, 'now', now(), 'server_time', now()));
$$;
