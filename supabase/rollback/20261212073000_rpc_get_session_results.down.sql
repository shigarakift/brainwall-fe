-- ============================================================
-- ROLLBACK: rpc_get_session_results (migrasi 42)
-- ============================================================
DROP FUNCTION IF EXISTS public.get_session_results(uuid);
