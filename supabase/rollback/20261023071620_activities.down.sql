-- ============================================================
-- ROLLBACK: activities (migrasi 3)
-- PERINGATAN: forward-fix lebih dipilih. Data akan hilang.
-- ============================================================
DROP TRIGGER IF EXISTS trg_activities_updated_at ON public.activities;
DROP FUNCTION IF EXISTS public.set_updated_at();
REVOKE SELECT, INSERT, UPDATE ON public.activities FROM authenticated;
DROP INDEX IF EXISTS public.idx_activities_teacher;
DROP TABLE IF EXISTS public.activities;
