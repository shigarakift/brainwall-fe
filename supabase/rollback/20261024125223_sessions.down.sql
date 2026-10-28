-- ============================================================
-- ROLLBACK: sessions (migrasi 5)
-- PERINGATAN: forward-fix lebih dipilih. Data akan hilang.
-- ============================================================
REVOKE SELECT ON public.sessions FROM authenticated;
DROP INDEX IF EXISTS public.idx_sessions_teacher;
DROP INDEX IF EXISTS public.ux_sessions_kode_aktif;
DROP TABLE IF EXISTS public.sessions;
