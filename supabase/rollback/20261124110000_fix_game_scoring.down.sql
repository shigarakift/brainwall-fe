-- ============================================================
-- ROLLBACK: fix_game_scoring (migrasi 31)
-- PERINGATAN: forward-fix lebih dipilih.
-- Untuk memulihkan definisi awal score_matching / score_groupsort / score_whack,
-- jalankan ulang isi migrasi 21, 22, dan 23 (CREATE OR REPLACE FUNCTION).
-- ============================================================
-- Tidak ada objek tabel/kolom baru yang perlu di-DROP.
SELECT 1;
