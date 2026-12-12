-- ============================================================
-- ROLLBACK: rpc_submit_answer (migrasi 39)
-- ============================================================
DROP FUNCTION IF EXISTS public.submit_answer(text, uuid, text, text, uuid, jsonb);
DROP FUNCTION IF EXISTS app_internal.safe_process_integrity(uuid, text, text[], jsonb, text);
DROP FUNCTION IF EXISTS app_internal.save_idempotency(uuid, uuid, text, jsonb, timestamptz);
