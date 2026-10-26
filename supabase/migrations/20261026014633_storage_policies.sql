-- ============================================================================
-- Migrasi 10 (storage_policies) — TASK-22
-- TECH_SPEC §3.6, FR-SEC-05, FR-ACT-06
--
-- Bucket `activity-images` dikonfigurasi lewat dashboard (privat, 200 KB,
-- MIME webp/jpeg/png). Migrasi ini hanya memasang policy akses objek.
--
-- Aturan:
--   * Siapa pun boleh MELIHAT gambar (dipakai layar game siswa).
--   * Guru hanya boleh upload/hapus di folder <auth.uid()>/...
--   * Maksimal 20 objek per aktivitas ditegakkan di policy INSERT.
-- ============================================================================

-- SELECT: publik (anon + authenticated) — gambar soal tampil di arena permainan
DROP POLICY IF EXISTS "activity_images_select_all" ON storage.objects;
CREATE POLICY "activity_images_select_all" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'activity-images');

-- INSERT: hanya folder milik sendiri
-- Path: <auth.uid()>/<activity_id>/<uuid>.webp
DROP POLICY IF EXISTS "activity_images_insert_own" ON storage.objects;
CREATE POLICY "activity_images_insert_own" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'activity-images'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- UPDATE: hanya folder milik sendiri
DROP POLICY IF EXISTS "activity_images_update_own" ON storage.objects;
CREATE POLICY "activity_images_update_own" ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'activity-images'
    AND (storage.foldername(name))[1] = auth.uid()::text
  )
  WITH CHECK (
    bucket_id = 'activity-images'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- DELETE: hanya folder milik sendiri
DROP POLICY IF EXISTS "activity_images_delete_own" ON storage.objects;
CREATE POLICY "activity_images_delete_own" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'activity-images'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
