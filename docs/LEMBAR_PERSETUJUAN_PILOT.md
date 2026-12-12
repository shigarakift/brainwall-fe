# Lembar Persetujuan Pemrosesan Data Uji Coba Brainwall

> **Catatan Hukum:** Dokumen ini disiapkan sebagai lembar pemberitahuan dan persetujuan uji coba kelas sesuai **UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP Pasal 25 mengenai data pribadi anak)**, dan **bukan nasihat hukum**. Isi bagian dalam kurung siku `[...]` sebelum dicetak atau ditandatangani. Target panjang: 1 halaman cetak.

---

**Identitas Pelaksanaan Uji Coba**
- **Sekolah:** `[Nama Sekolah]`
- **Kelas:** `[Kelas]`
- **Guru Pembimbing:** `[Nama Guru]`
- **Tanggal Uji Coba:** `[Tanggal Pelaksanaan]`

---

1. **Tujuan Pemrosesan Data**
   Uji coba aplikasi web **Brainwall** (permainan edukasi interaktif) di kelas untuk latihan serta penilaian formatif ringan, sekaligus evaluasi performa dan kegunaan aplikasi oleh tim pengembang.

2. **Data yang Diproses (Prinsip Minimisasi)**
   - Nama lengkap atau inisial (beserta nomor absen) siswa, hanya untuk keperluan rekap nilai guru.
   - Nama panggilan (*nickname*) untuk papan peringkat kelas.
   - Skor, jawaban aktivitas, dan catatan aktivitas permainan di browser (misalnya perpindahan tab selama permainan berlangsung).
   - **Data yang TIDAK pernah diminta atau dikumpulkan:** nomor telepon, alamat rumah, tanggal lahir, lokasi GPS, kamera, mikrofon, maupun rekaman layar perangkat.

3. **Pihak yang Dapat Melihat Data**
   - **Nama asli / inisial** hanya dapat diakses oleh **guru pemilik sesi** yang bersangkutan.
   - Teman sekelas pada papan peringkat hanya melihat **nama panggilan (*nickname*)** dan skor.

4. **Peran Para Pihak (UU PDP)**
   - **Sekolah / Guru** bertindak sebagai **Pengendali Data Pribadi (*Data Controller*)** yang menentukan tujuan pemanfaatan hasil belajar.
   - **Tim Pengembang Brainwall** bertindak sebagai **Pemroses Data Pribadi (*Data Processor*)** yang menyediakan infrastruktur teknis atas instruksi guru.

5. **Penyimpanan, Lokasi Server, dan Retensi Data**
   - Data disimpan pada infrastruktur cloud **Supabase** region **Singapura (`ap-southeast-1`)** *(keputusan sementara `OQ-10`; mohon konfirmasi pihak sekolah terkait transfer data lintas batas negara)*.
   - Seluruh data peserta dan hasil sesi **dihapus otomatis permanen setelah 90 hari** sejak sesi dibuka, atau dapat dihapus lebih cepat kapan saja melalui tombol hapus permanen oleh guru.

6. **Hak Subjek Data**
   Sekolah, guru pembimbing, atau orang tua/wali siswa dapat meminta akses, koreksi nama, atau penghapusan data lebih awal melalui guru pembimbing atau kontak tim pengembang: `[Nama & Kontak Tim Pengembang]`.

7. **Opsi Penggunaan Inisial**
   Apabila sekolah belum mengizinkan pengumpulan nama lengkap siswa, guru dapat menonaktifkan kewajiban nama asli (`wajib_nama_asli = false`) atau menginstruksikan siswa mengisi **Inisial + Nomor Absen** (contoh: `DP - 12`).

---

**Pernyataan Persetujuan**

Saya, `[Nama Penandatangan]`, selaku `[Jabatan: Guru Pembimbing / Kepala Sekolah]`, atas nama wali siswa kelas tersebut, telah membaca informasi di atas dan menyetujui pemrosesan data uji coba aplikasi Brainwall sesuai ketentuan pada lembar ini.

| | |
|---|---|
| **Tanda Tangan:** `______________________________` | **Tanggal:** `____________________` |
