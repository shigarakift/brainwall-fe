-- ============================================================================
-- Migrasi 43 (wave1_grant_hardening) — TASK-50 (Audit Keamanan Gelombang 1)
-- TECH_SPEC §3.6, §4.2, FR-SEC-01
--
-- Defense-in-depth:
--   ALTER DEFAULT PRIVILEGES IN SCHEMA app_internal pada migrasi 1 tidak
--   menimpa default global PostgreSQL (GRANT EXECUTE TO PUBLIC) untuk 19
--   fungsi helper lama (migrasi 12-31). Migrasi forward-only ini mencabut
--   hak EXECUTE seluruh fungsi di skema app_internal dari PUBLIC/anon/authenticated.
-- ============================================================================

REVOKE ALL ON SCHEMA app_internal FROM PUBLIC, anon, authenticated;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA app_internal FROM PUBLIC, anon, authenticated;
