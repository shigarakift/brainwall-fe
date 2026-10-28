-- ============================================================
-- ROLLBACK: assets (migrasi 4)
-- PERINGATAN: forward-fix lebih dipilih. Data akan hilang.
-- ============================================================
REVOKE SELECT, INSERT, DELETE ON public.assets FROM authenticated;
DROP INDEX IF EXISTS public.idx_assets_activity;
DROP TABLE IF EXISTS public.assets;
