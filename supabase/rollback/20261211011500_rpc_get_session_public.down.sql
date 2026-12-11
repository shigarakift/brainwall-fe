-- ============================================================
-- ROLLBACK: rpc_get_session_public (migrasi 33)
-- ============================================================
DROP FUNCTION IF EXISTS public.get_session_public(text);
DROP INDEX IF EXISTS public.idx_sessions_kode_opened;
