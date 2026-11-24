-- ============================================================
-- ROLLBACK: fix_internal_base_and_health (migrasi 28)
-- PERINGATAN: forward-fix lebih dipilih. Menurunkan ke definisi migrasi 12/14/15/25.
-- ============================================================
DROP FUNCTION IF EXISTS app_internal.device_hash(text, uuid);
DROP FUNCTION IF EXISTS app_internal.err(text, text, jsonb);

CREATE OR REPLACE FUNCTION app_internal.err(p_code text, p_msg_id text)
RETURNS jsonb
LANGUAGE sql IMMUTABLE
SET search_path = ''
AS $$
  SELECT jsonb_build_object('ok', false, 'error_code', p_code, 'message_id', p_msg_id);
$$;

CREATE OR REPLACE FUNCTION public.health_ping()
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT app_internal.ok(
    jsonb_build_object('db', true, 'now', now(), 'server_time', now()));
$$;
