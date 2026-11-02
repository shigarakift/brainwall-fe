-- ============================================================================
-- Migrasi 24 (rpc_health_ping) — TASK-35
-- RPC-12 health_ping. Keep-alive DB + cek koneksi FE.
-- Return envelope ok {db:true, now}. GRANT anon+authenticated.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.health_ping()
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT app_internal.ok(
    jsonb_build_object('db', true, 'now', now()));
$$;

REVOKE ALL ON FUNCTION public.health_ping() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.health_ping() TO anon, authenticated;

COMMENT ON FUNCTION public.health_ping() IS 'RPC-12 keep-alive. Dipanggil FE/CI tiap 3 hari.';
