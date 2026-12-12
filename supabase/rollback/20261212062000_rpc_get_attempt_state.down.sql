-- ============================================================
-- ROLLBACK: rpc_get_attempt_state (migrasi 38)
-- ============================================================
DROP FUNCTION IF EXISTS public.get_attempt_state(text, uuid);
