-- ============================================================================
-- Migrasi 1 (foundation) — TASK-12
-- TECH_SPEC §3.4 urutan 1
--
-- Isi:
--   1. Ekstensi pgcrypto di skema extensions (untuk SHA-256 hash token peserta)
--   2. Skema app_internal untuk fungsi helper yang TIDAK boleh dipanggil klien
--   3. Kunci akses skema app_internal dari PUBLIC/anon/authenticated
--
-- Catatan: pg_cron diaktifkan di migrasi 9 (cron), bukan di sini.
-- ============================================================================

-- 1. Ekstensi kriptografi -----------------------------------------------------
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

-- 2. Skema internal -----------------------------------------------------------
CREATE SCHEMA IF NOT EXISTS app_internal;

COMMENT ON SCHEMA app_internal IS
  'Fungsi helper internal Brainwall. Tidak diekspos PostgREST; hanya dipanggil oleh RPC SECURITY DEFINER di skema public.';

-- 3. Kunci akses skema --------------------------------------------------------
REVOKE ALL ON SCHEMA app_internal FROM PUBLIC;
REVOKE ALL ON SCHEMA app_internal FROM anon;
REVOKE ALL ON SCHEMA app_internal FROM authenticated;

ALTER DEFAULT PRIVILEGES IN SCHEMA app_internal
  REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC, anon, authenticated;

ALTER DEFAULT PRIVILEGES IN SCHEMA app_internal
  REVOKE ALL ON TABLES FROM PUBLIC, anon, authenticated;