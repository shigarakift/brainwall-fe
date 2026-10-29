-- ============================================================================
-- Tes pgTAP: profiles (TASK-13) — versi SQL Editor
-- FR-AUTH-02: satu profil per akun, role terkunci guru/siswa.
--
-- Cara jalan: copy seluruh file → SQL Editor dev → Run.
-- Hasil: satu tabel, kolom lulus (true/false) per cek.
--
-- Aman: dibungkus transaksi + ROLLBACK di akhir, tidak menyisakan data.
-- ============================================================================

BEGIN;

-- Siapkan user uji ------------------------------------------------------------
INSERT INTO auth.users (id, raw_user_meta_data)
VALUES ('11111111-1111-1111-1111-111111111111', '{"role":"guru","nama":"Guru Tes"}');

INSERT INTO auth.users (id, raw_user_meta_data)
VALUES ('22222222-2222-2222-2222-222222222222', '{"role":"admin","nama":"Admin Nakal"}');

INSERT INTO auth.users (id, raw_user_meta_data)
VALUES ('33333333-3333-3333-3333-333333333333', '{"nama":"Tanpa Role"}');

-- Kumpulkan hasil -------------------------------------------------------------
SELECT cek, lulus FROM (
  SELECT 1 AS no, 'tabel public.profiles ada' AS cek,
    (to_regclass('public.profiles') IS NOT NULL) AS lulus
  UNION ALL
  SELECT 2, 'kolom id dan role ada',
    ((SELECT count(*) FROM information_schema.columns
      WHERE table_schema='public' AND table_name='profiles'
      AND column_name IN ('id','role')) = 2)
  UNION ALL
  SELECT 3, 'id FK ke auth.users ON DELETE CASCADE',
    ((SELECT delete_rule FROM information_schema.referential_constraints rc
      JOIN information_schema.key_column_usage kcu
        ON rc.constraint_name = kcu.constraint_name
       AND rc.constraint_schema = kcu.constraint_schema
      WHERE kcu.table_schema='public' AND kcu.table_name='profiles'
      AND kcu.column_name='id') = 'CASCADE')
  UNION ALL
  SELECT 4, 'metadata guru menjadi guru',
    ((SELECT role FROM public.profiles
      WHERE id='11111111-1111-1111-1111-111111111111') = 'guru')
  UNION ALL
  SELECT 5, 'metadata admin dipaksa menjadi siswa',
    ((SELECT role FROM public.profiles
      WHERE id='22222222-2222-2222-2222-222222222222') = 'siswa')
  UNION ALL
  SELECT 6, 'metadata kosong menjadi siswa',
    ((SELECT role FROM public.profiles
      WHERE id='33333333-3333-3333-3333-333333333333') = 'siswa')
) hasil
ORDER BY no;

ROLLBACK;
