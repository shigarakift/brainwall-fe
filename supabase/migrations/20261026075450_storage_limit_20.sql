-- ============================================================================
-- Migrasi 11 (storage_limit_20) — TASK-22 AC-3
-- TECH_SPEC §3.6, FR-SEC-05
--
-- Batas maksimal 20 objek pada prefix <uid>/<activity_id>/ di bucket
-- activity-images. Ditegakkan di policy INSERT Storage.
-- ============================================================================

DROP POLICY IF EXISTS "activity_images_insert_own" ON storage.objects;

CREATE POLICY "activity_images_insert_own" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'activity-images'
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND (
      SELECT count(*)
      FROM storage.objects o
      WHERE o.bucket_id = 'activity-images'
        AND (storage.foldername(o.name))[1] = auth.uid()::text
        AND (storage.foldername(o.name))[2] = (storage.foldername(name))[2]
    ) < 20
  );
