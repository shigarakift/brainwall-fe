-- ============================================================================
-- Migrasi 12 (fn_internal_base) — TASK-24
-- TECH_SPEC §4.1, fondasi envelope RPC + token peserta
--
-- 4 fungsi di app_internal (internal, bukan RPC):
--   ok(data)         -> {"ok": true, "data": ...}
--   err(kode, msg)   -> {"ok": false, "error_code, message_id}
--   hash_token(t)    -> sha256 hex 64 char (simpan ini, bukan token asli)
--   generate_token() -> acak 32 byte, base64url tanpa padding
-- ============================================================================

-- Sukses: bungkus data
CREATE OR REPLACE FUNCTION app_internal.ok(p_data jsonb)
RETURNS jsonb
LANGUAGE sql IMMUTABLE
SET search_path = ''
AS $$
  SELECT jsonb_build_object('ok', true, 'data', p_data);
$$;

-- Gagal: bungkus kode error + id pesan
CREATE OR REPLACE FUNCTION app_internal.err(p_code text, p_msg_id text)
RETURNS jsonb
LANGUAGE sql IMMUTABLE
SET search_path = ''
AS $$
  SELECT jsonb_build_object('ok', false, 'error_code', p_code, 'message_id', p_msg_id);
$$;

-- Hash token: sha256 -> hex 64 char. extensions schema (konvensi Supabase).
CREATE OR REPLACE FUNCTION app_internal.hash_token(p_token text)
RETURNS text
LANGUAGE sql IMMUTABLE
SET search_path = ''
AS $$
  SELECT encode(extensions.digest(p_token, 'sha256'), 'hex');
$$;

-- Token acak: 32 byte -> base64url, buang padding '='.
-- ponytail: panjang 43 char; kalau butuh lebih pendek, potong di RPC, bukan di sini.
CREATE OR REPLACE FUNCTION app_internal.generate_token()
RETURNS text
LANGUAGE sql VOLATILE
SET search_path = ''
AS $$
  SELECT replace(replace(replace(
    encode(extensions.gen_random_bytes(32), 'base64'), '+', '-'), '/', '_'), '=', '');
$$;

COMMENT ON FUNCTION app_internal.ok(jsonb) IS 'Envelope sukses RPC: {ok:true, data}';
COMMENT ON FUNCTION app_internal.err(text, text) IS 'Envelope gagal RPC: {ok:false, error_code, message_id}';
COMMENT ON FUNCTION app_internal.hash_token(text) IS 'SHA-256 token peserta, simpan hash bukan token asli.';
COMMENT ON FUNCTION app_internal.generate_token() IS 'Token peserta acak 32 byte base64url.';
