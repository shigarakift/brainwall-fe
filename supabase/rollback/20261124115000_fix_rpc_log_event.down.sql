-- ============================================================
-- ROLLBACK: fix_rpc_log_event (migrasi 32)
-- PERINGATAN: forward-fix lebih dipilih.
-- Untuk memulihkan definisi awal public.log_event, jalankan ulang isi migrasi 26.
-- ============================================================
-- Signature public.log_event(text, jsonb, text, text, text) tidak berubah.
SELECT 1;
