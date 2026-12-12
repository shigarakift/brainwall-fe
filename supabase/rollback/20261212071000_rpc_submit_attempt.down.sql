-- ============================================================
-- ROLLBACK: rpc_submit_attempt (migrasi 40)
-- ============================================================
DROP FUNCTION IF EXISTS public.submit_attempt(text, uuid, jsonb, uuid, jsonb, text);
DROP FUNCTION IF EXISTS app_internal.can_auto_submit_integrity(uuid);
