-- ============================================================================
-- Migrasi 2 (profiles) — TASK-13
-- TECH_SPEC §3.2, FR-AUTH-02
--
-- Satu baris profil per akun Supabase Auth.
-- Role dikunci: hanya 'guru' atau 'siswa' dari metadata pendaftaran.
-- Nilai lain (termasuk 'admin') dipaksa menjadi 'siswa'.
-- 'admin' hanya bisa diset lewat dashboard Supabase.
-- ============================================================================

CREATE TABLE public.profiles (
  id         UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nama       VARCHAR(80) NOT NULL DEFAULT '',
  role       TEXT NOT NULL DEFAULT 'siswa' CHECK (role IN ('guru','siswa','admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.profiles IS
  'Profil pengguna. Satu baris per akun Supabase Auth. Role admin hanya lewat dashboard.';

-- ============================================================================
-- Trigger: buat profil otomatis saat user baru mendaftar
-- ============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_role text;
BEGIN
  -- Ambil role dari metadata pendaftaran.
  -- Hanya 'guru' yang diterima; selain itu (termasuk 'admin') menjadi 'siswa'.
  v_role := CASE
    WHEN NEW.raw_user_meta_data->>'role' = 'guru' THEN 'guru'
    ELSE 'siswa'
  END;

  INSERT INTO public.profiles (id, nama, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'nama', ''),
    v_role
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Hak akses dasar; pembatasan per-baris menyusul di migrasi RLS
GRANT SELECT ON public.profiles TO anon;
GRANT SELECT, UPDATE (nama) ON public.profiles TO authenticated;
