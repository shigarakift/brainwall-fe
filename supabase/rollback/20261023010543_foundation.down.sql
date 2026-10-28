-- ============================================================
-- ROLLBACK: foundation (migrasi 1)
-- PERINGATAN: forward-fix lebih dipilih. Data akan hilang.
-- ============================================================
DROP SCHEMA IF EXISTS app_internal;
DROP EXTENSION IF EXISTS pgcrypto;
