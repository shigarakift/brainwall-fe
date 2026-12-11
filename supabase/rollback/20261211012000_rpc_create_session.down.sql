-- ============================================================
-- ROLLBACK: rpc_create_session (migrasi 34)
-- ============================================================
DROP FUNCTION IF EXISTS public.create_session(uuid, text, jsonb, text, timestamptz);
DROP FUNCTION IF EXISTS app_internal.new_session_code();
