# Panduan Pengguna Guru — Brainwall

Panduan ringkas ini membantu guru menyiapkan **Aktivitas**, membuka sesi bermain di kelas, memantau **Hasil**, dan mengekspor nilai ke Excel.

---

## 1. Masuk ke Akun Guru
1. Buka halaman utama Brainwall lalu pilih **Masuk**.
2. Gunakan email dan kata sandi akun guru Anda untuk membuka **Creator Studio**.

---

## 2. Membuat Aktivitas Baru
1. Di **Creator Studio**, klik tombol **Buat Aktivitas**.
2. Pilih jenis konten sesuai kebutuhan belajar:
   - **Tanya Jawab (`qa`)** — dapat dimainkan sebagai **Kuis** atau **Whack-a-Mole**.
   - **Pasangan (`pairs`)** — dimainkan sebagai **Matching Pairs**.
   - **Pengelompokan (`groups`)** — dimainkan sebagai **Group Sort**.
3. Isi pertanyaan/item beserta opsi jawaban. Pastikan aktivitas memenuhi syarat minimal agar statusnya siap diterbitkan.
4. *(Opsional)* Simpan sebagai **Template** bila setelan dan pola aktivitas sering dipakai ulang.

---

## 3. Impor Soal dari CSV
Untuk memasukkan banyak soal sekaligus tanpa mengetik satu per satu:
1. Di editor aktivitas, klik **Impor CSV**.
2. Klik **Unduh Template** sesuai jenis aktivitas (`qa`, `pairs`, atau `groups`) agar pemisah kolom (`;`) dan nama kolom cocok otomatis di Excel Indonesia.
3. Isi maksimal **100 baris** sesuai aturan di [Panduan Impor CSV](PANDUAN_IMPOR_CSV.md), lalu unggah kembali berkas `.csv`.
4. Periksa **Pratinjau Impor**:
   - Baris bertanda **Merah (Error)** wajib diperbaiki terlebih dahulu sebelum bisa diimpor.
   - Baris bertanda **Kuning (Peringatan)** tetap bisa diimpor, namun sebaiknya ditinjau ulang (misalnya teks terlalu panjang untuk Whack-a-Mole).

---

## 4. Membuka Sesi & Membagikan Kode Aktivitas
1. Dari daftar **Aktivitas** yang berstatus siap, klik **Buka Sesi**.
2. Pilih jenis game yang kompatibel dengan aktivitas tersebut.
3. Tentukan **Mode Integritas** (default **Standar**):
   - **Off**: tanpa pemantauan pindah tab.
   - **Standar**: mencatat perpindahan tab untuk guru tanpa menghentikan siswa.
   - **Ketat**: memberi 1 kali peringatan, lalu menghentikan dan mengumpulkan otomatis bila melewati ambang pelanggaran.
4. Atur opsi sesi (`Wajib Nama Asli`, `Izinkan Main Ulang`, `Timer per Soal`, dan batas kedaluwarsa WIB opsional), lalu klik **Buka Sesi**.
5. Setelah sesi terbuka, salin **Kode Aktivitas** (6 karakter), tautan langsung (`/join/<KODE>`), atau tampilkan **QR Code** untuk dibagikan ke grup kelas / layar proyektor.

---

## 5. Memantau & Mengelola Hasil Sesi
Di halaman **Hasil** (`/results/<sessionId>`), guru dapat:
- Memantau peserta yang sedang mengerjakan atau sudah selesai (termasuk indikator **Perlu Ditinjau** atau mode integritas).
- Menggunakan **Kontrol Sesi**:
  - **Tutup Sesi**: menutup peserta baru sambil memberi masa tenggang (*grace*) **10 menit** bagi siswa yang masih mengerjakan.
  - **Buka Kembali**: membuka lagi sesi yang sempat ditutup (selama belum diakhiri permanen).
  - **Akhiri Sesi Sekarang**: mengakhiri sesi secara permanen (semua attempt aktif langsung ditutup sebagai `auto_submitted`).
- **Mengoreksi Nama Asli**: gunakan aksi koreksi pada baris peserta bila ada salah ketik nama (perubahan tercatat di log audit).
- **Hapus Permanen Data Sesi**: menghapus data peserta, skor, dan log sesi secara permanen setelah nilai diunduh (aktivitas sumber di Creator Studio tetap aman).

---

## 6. Mengekspor Nilai ke CSV & Membuka di Excel
1. Klik tombol **Ekspor CSV** pada toolbar halaman Hasil.
2. Berkas `hasil-<KODE>-<TANGGAL>.csv` akan terunduh otomatis (berisi peserta pada sesi tersebut tanpa attempt arsip).
3. Berkas sudah memakai **UTF-8 BOM** dan pemisah **titik koma (`;`)** sehingga dapat dibuka langsung di Microsoft Excel setelan regional Indonesia dengan angka desimal koma (`,`) dan waktu WIB (`dd/MM/yyyy HH:mm`) yang rapi.
