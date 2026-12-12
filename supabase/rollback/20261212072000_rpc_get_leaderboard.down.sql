-- ============================================================
-- ROLLBACK: rpc_get_leaderboard (migrasi 41)
-- ============================================================
DROP FUNCTION IF EXISTS public.get_leaderboard(uuid, text);
DROP INDEX IF EXISTS public.idx_attempts_leaderboard;
