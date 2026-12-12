# Skrip Demo & Rencana Cadangan Sidang — Brainwall

Dokumen ini menjadi panduan eksekusi demo langsung di hadapan penguji/guru mitra serta rencana cadangan apabila terjadi kendala jaringan atau layanan saat presentasi.

---

## 1. Informasi Akun & Sesi Demo (Tanpa Kata Sandi di Repo)

- **URL Aplikasi Production:** *(isi URL deploy Vercel sebelum hari-H)*
- **Akun Demo Guru:** mengacu ke akun seed demo lokal/staging di `supabase/seed.sql` *(kata sandi disimpan aman di pengelola kata sandi tim, **jangan** ditulis di repositori).*
- **Kode Sesi Demo Siap Pakai (per jenis game):**
  - Kuis (`qa`): *(siapkan H-1 di dashboard)*
  - Whack-a-Mole (`qa`): *(siapkan H-1 di dashboard)*
  - Matching Pairs (`pairs`): *(siapkan H-1 di dashboard)*
  - Group Sort (`groups`): *(siapkan H-1 di dashboard)*

---

## 2. Urutan Demo Live (Estimasi Total ± 7–8 Menit)

1. **Pembukaan & Arsitektur Singkat (1 menit)**
   - Jelaskan masalah yang diselesaikan (kuis gamifikasi mobile-first dengan skor otoritatif server dan mode integritas tanpa kamera/layar).
2. **Sisi Guru — Buat Aktivitas & Impor CSV (1,5 menit)**
   - Masuk sebagai guru di **Creator Studio**.
   - Tunjukkan pembuatan **Aktivitas** cepat memakai **Impor CSV** (unduh/unggah contoh soal `qa`), tunjukkan pratinjau validasi, lalu terbitkan aktivitas.
3. **Sisi Guru — Buka Sesi & Bagikan Kode/QR (1 menit)**
   - Klik **Buka Sesi** pada aktivitas siap -> pilih **Kuis** atau **Whack-a-Mole** -> biarkan **Mode Integritas** default **Standar** -> buka sesi dan tampilkan **Kode Aktivitas** + **QR Code**.
4. **Sisi Siswa — Gabung & Bermain di Ponsel (2,5 menit)**
   - Buka tautan `/join/<KODE>` di browser ponsel (tunjukkan juga tampilan deteksi IAB bila perlu).
   - Isi **Nama Asli**, **Nickname**, dan persetujuan data -> lihat pemberitahuan singkat integritas -> mainkan game (tunjukkan respons cepat Whack-a-Mole 6 lubang / Kuis) sampai selesai dan tampil skor.
5. **Sisi Guru — Pantau Hasil, Kontrol Sesi & Ekspor CSV (1,5 menit)**
   - Buka halaman **Hasil** (`/results/<sessionId>`).
   - Tunjukkan tabel hasil real-time/polling, coba koreksi nama atau **Tutup Sesi** (penjelasan *grace* 10 menit), lalu klik **Ekspor CSV** dan tunjukkan file rapi saat dibuka di Excel.

---

## 3. Checklist Pra-Demo (Wajib H-1 & Latihan Penuh)

- [ ] **Latihan penuh minimal 1 kali di environment production** termasuk simulasi beban **40 peserta** (`join40.mjs`) serta uji perangkat fisik **Android RAM <= 4 GB** dan **iPhone Safari**.
- [ ] Pastikan project Supabase production aktif (tidak ter-pause) dan cek `health_ping` mengembalikan `{ db: true }`.
- [ ] Verifikasi kuota database dan egress Supabase masih **< 70%**.
- [ ] Pastikan variabel environment production menunjuk ke project production (bukan staging).
- [ ] Cek ulang tanggal demo/sidang terkonfirmasi bersama guru mitra (`OD-03`).

---

## 4. Rencana Cadangan (*Contingency Plan*)

Jika jaringan internet ruang sidang tidak stabil, project Supabase mengalami gangguan, atau layanan pihak ketiga bermasalah saat demo:
1. **Cadangan Level 1 (Instance Lokal Docker):**
   - Jalankan `pnpm exec supabase start && pnpm exec supabase db reset` serta `pnpm preview` di laptop presenter (data seed sudah tersedia dari `supabase/seed.sql`).
2. **Cadangan Level 2 (Mode Mock UI):**
   - Jalankan aplikasi dengan `VITE_USE_MOCK=true` untuk tetap mendemonstrasikan seluruh alur UI & 4 game secara interaktif tanpa koneksi backend.
3. **Cadangan Level 3 (Aset Offline Terverifikasi):**
   - Putar **video rekaman demo penuh** (berisi alur guru -> siswa bermain di ponsel -> ekspor CSV Excel) yang direkam saat gladi bersih.
   - Siapkan **salinan dump skema** (`supabase db dump --linked -f backups/schema-<tanggal>.sql`, disimpan di luar repo) dan salinan **seed demo** (`supabase/seed.sql`) serta hasil tangkapan layar ekspor Excel.
