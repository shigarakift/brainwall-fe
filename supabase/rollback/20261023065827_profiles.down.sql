-- ============================================================
-- ROLLBACK: profiles (migrasi 2)
-- PERINGATAN: forward-fix lebih dipilih. Data akan hilang.
-- ============================================================
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();
REVOKE SELECT ON public.profiles FROM anon;
REVOKE SELECT, UPDATE (nama) ON public.profiles FROM authenticated;
DROP TABLE IF EXISTS public.profiles;
