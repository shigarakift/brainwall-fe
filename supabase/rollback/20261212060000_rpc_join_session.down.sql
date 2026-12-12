-- ============================================================
-- ROLLBACK: rpc_join_session (migrasi 36)
-- ============================================================
DROP FUNCTION IF EXISTS public.join_session(text, text, text, uuid, boolean, text[]);
DROP FUNCTION IF EXISTS app_internal.pick_unique_nickname(uuid, text);
DROP FUNCTION IF EXISTS app_internal.session_public_settings(jsonb);
