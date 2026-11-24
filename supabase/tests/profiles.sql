-- ============================================================================
-- Tes pgTAP: profiles (TASK-13)
-- FR-AUTH-02: satu profil per akun, role terkunci guru/siswa.
--
-- Dijalankan otomatis lewat `pnpm run test:db` (`supabase test db`) / CI.
-- ============================================================================

BEGIN;

SELECT plan(8);

-- 1. Struktur tabel & relasi --------------------------------------------------
SELECT has_table('public', 'profiles', 'tabel public.profiles ada');
SELECT has_column('public', 'profiles', 'id', 'kolom public.profiles.id ada');
SELECT has_column('public', 'profiles', 'role', 'kolom public.profiles.role ada');
SELECT fk_ok(
  'public', 'profiles', 'id',
  'auth', 'users', 'id',
  'public.profiles.id memiliki FK ke auth.users.id'
);

SELECT is(
  (
    SELECT rc.delete_rule::text
    FROM information_schema.referential_constraints rc
    JOIN information_schema.key_column_usage kcu
      ON rc.constraint_name = kcu.constraint_name
     AND rc.constraint_schema = kcu.constraint_schema
    WHERE kcu.table_schema = 'public'
      AND kcu.table_name = 'profiles'
      AND kcu.column_name = 'id'
  ),
  'CASCADE'::text,
  'FK public.profiles.id ke auth.users bersifat ON DELETE CASCADE'
);

-- 2. Trigger handle_new_user --------------------------------------------------
INSERT INTO auth.users (id, raw_user_meta_data)
VALUES
  ('11111111-1111-1111-1111-111111111111', '{"role":"guru","nama":"Guru Tes"}'::jsonb),
  ('22222222-2222-2222-2222-222222222222', '{"role":"admin","nama":"Admin Nakal"}'::jsonb),
  ('33333333-3333-3333-3333-333333333333', '{"nama":"Tanpa Role"}'::jsonb);

SELECT is(
  (SELECT role FROM public.profiles WHERE id = '11111111-1111-1111-1111-111111111111'),
  'guru'::text,
  'metadata role guru menghasilkan profil guru'
);

SELECT is(
  (SELECT role FROM public.profiles WHERE id = '22222222-2222-2222-2222-222222222222'),
  'siswa'::text,
  'metadata role admin dipaksa menjadi siswa'
);

SELECT is(
  (SELECT role FROM public.profiles WHERE id = '33333333-3333-3333-3333-333333333333'),
  'siswa'::text,
  'metadata tanpa role menghasilkan profil siswa'
);

SELECT * FROM finish();

ROLLBACK;
