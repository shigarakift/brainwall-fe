-- ============================================================================
-- Migrasi 13 (fn_internal_alias_token) — TASK-24 follow-up
-- Samakan nama dengan kanban/TECH_SPEC: new_token() sebagai nama resmi.
-- generate_token() tetap ada (kompatibel, tidak dihapus).
-- ============================================================================

CREATE OR REPLACE FUNCTION app_internal.new_token()
RETURNS text
LANGUAGE sql VOLATILE
SET search_path = ''
AS $$
  SELECT app_internal.generate_token();
$$;

COMMENT ON FUNCTION app_internal.new_token() IS 'Alias resmi kanban untuk generate_token(): 32 byte base64url 43 char.';
