-- ============================================================
-- ROLLBACK: fix_validate_and_profanity (migrasi 29)
-- PERINGATAN: forward-fix lebih dipilih. Data kata yang dihapus dari
-- app_internal.profanity_words tidak otomatis dipulihkan tanpa re-run seed migrasi 27.
-- ============================================================
DROP TRIGGER IF EXISTS validate_activity_ready ON public.activities;
CREATE TRIGGER validate_activity_ready
  BEFORE UPDATE OF status, konten, pengaturan, jenis_konten ON public.activities
  FOR EACH ROW EXECUTE FUNCTION app_internal.trg_validate_activity_ready();
