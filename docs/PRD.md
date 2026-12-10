# PRD — Brainwall

| Atribut | Detail Spesifikasi |
|---|---|
| **Produk** | Brainwall — web app pembuat dan pemain game edukasi interaktif untuk kegiatan belajar di kelas[cite: 1] |
| **Versi** | 2.0 (DoR-Ready — Revisi Mayor Pasca-Audit Konsensus Arsitektur & Produk) |
| **Tanggal** | 20 Oktober 2026[cite: 1] |
| **Tim** | 3 orang: 1 full-stack (integrator), 1 frontend + UI/UX design, 1 backend[cite: 1] |
| **Status** | Lulus *Definition of Ready* (DoR) — Siap dieksekusi ke `tasks.json` dan Sprint 1[cite: 1] |
| **Dokumen terkait** | 4 Dokumen Terpadu: (1) `PRD & Spec` (dokumen ini & `SUMMARY.md`), (2) `DESIGN.md`, (3) `Tech Spec & Security`, (4) `QA & Pilot Report`[cite: 1] |

> **Aturan dokumen ini.** PRD mendefinisikan *apa* dan *kenapa*, kontrak aturan bisnis normatif, batas kepercayaan (*trust boundary*), skema model data inti, serta kriteria penerimaan (*Acceptance Criteria*) dalam format Gherkin yang dapat diuji secara deterministik[cite: 1]. Detail estetika visual dan desain komponen dijabarkan di `DESIGN.md`, sedangkan implementasi kode fungsi RPC dijelaskan di `Tech Spec & Security`[cite: 1].

---

## 1. Ringkasan dan Tujuan

### 1.1 Latar belakang
Proyek akhir dari seorang guru (di luar jurusan tim) berupa web app permainan edukasi interaktif serupa wordwall.net[cite: 1]. Server sekolah telah penuh, sehingga seluruh aplikasi wajib berjalan di atas arsitektur layanan **gratis tanpa kartu kredit** (*zero-cost architecture*)[cite: 1]. Pengguna utamanya adalah guru dan siswa SMP di ruang kelas, yang mayoritas mengakses aplikasi menggunakan **HP Android kelas menengah** melalui jaringan seluler 4G atau satu jaringan Wi-Fi sekolah (NAT)[cite: 1].

### 1.2 Masalah
- Guru membutuhkan cara cepat membuat latihan interaktif yang dapat langsung dimainkan oleh satu kelas (30–40 siswa) dan hasilnya langsung bisa dimasukkan ke buku nilai rapor (skala 0–100)[cite: 1].
- Platform yang ada membatasi fitur gratisnya (jumlah aktivitas, kapasitas pemain, laporan nilai, atau variasi template), sebagian besar berbahasa Inggris, dan tidak dioptimalkan untuk skenario "siswa bermain tanpa akun di HP sendiri melalui link grup WhatsApp"[cite: 1].
- Saat game dipakai untuk penilaian formatif ringan, guru kesulitan mendeteksi apakah siswa membuka tab lain atau mencari bocoran jawaban[cite: 1].

### 1.3 Solusi
Brainwall memungkinkan guru membuat satu set konten pembelajaran dan memainkannya ke dalam 4 jenis game interaktif[cite: 1]. Siswa bergabung dengan cepat lewat **link, kode 6 karakter, atau QR Code** tanpa wajib membuat akun[cite: 1]. Sistem memisahkan identitas publik (`nickname` di papan peringkat) dari identitas privat (`nama_asli` khusus guru pemilik sesi), memvalidasi skor di sisi server sesuai matriks *trust boundary*, menyediakan **Mode Integritas** yang adaptif terhadap keterbatasan browser mobile (iOS Safari & WhatsApp In-App Browser), serta mendukung ekspor nilai CSV yang kompatibel penuh dengan Microsoft Excel Indonesia[cite: 1].

### 1.4 Tujuan
| ID | Tujuan | Cara diverifikasi |
|---|---|---|
| G1 | Guru dapat membuat dan membagikan sesi aktivitas dalam waktu <= 5 menit (atau <= 2 menit via impor CSV)[cite: 1] | Uji pilot terukur melalui event telemetri, lihat KPI-03[cite: 1] |
| G2 | Siswa dapat bergabung dan mulai bermain dari HP tanpa akun dalam waktu <= 60 detik sejak halaman terbuka[cite: 1] | Event telemetri `student_landing` ke `attempt_started`, lihat KPI-02[cite: 1] |
| G3 | 4 jenis game interaktif berjalan mulus (P95 frame interval <= 22 ms) di HP layar >= 360px[cite: 1] | Acceptance criteria modul M4 & KPI-05[cite: 1] |
| G4 | Hasil per siswa tersedia aman untuk guru (`nama_asli` + skor persen 0–100) dan leaderboard hanya mengekspos `nickname`[cite: 1] | Audit RLS & RPC `SECURITY DEFINER` pada Modul M6 & M7[cite: 1] |
| G5 | Kecurangan ditekan melalui validasi server otoritatif dan dicatat secara proporsional tanpa menghukum siswa akibat gangguan jaringan/notifikasi[cite: 1] | Modul M8 (Mode Standar sebagai default, pembobotan pelanggaran)[cite: 1] |
| G6 | Seluruh sistem berjalan gratis (Rp0) tanpa kartu kredit dan aman dari limit kuota gratis selama pilot[cite: 1] | KPI-07 & mitigasi kuota bagian 10.4[cite: 1] |
| G7 | Paket dokumentasi lengkap dan ramping dalam 4 bundel dokumen utama yang mencakup 14 artefak penilaian akademik[cite: 1] | Bagian 17 & KPI-10[cite: 1] |

### 1.5 Bukan tujuan (non-goals)
Bersaing secara komersial dengan platform global, fitur multiplayer sinkron real-time (WebSocket), galeri pencarian aktivitas publik lintas sekolah, dan pembuatan aplikasi mobile native (APK/iOS App)[cite: 1].

---

## 2. Konteks Proyek dan Batasan

| Batasan | Konsekuensi Arsitektural & Operasional |
|---|---|
| Hosting gratis, Rp0 tanpa kartu kredit[cite: 1] | Menggunakan **Vercel Hobby** + **Supabase Free**. Hot path wajib memakai Postgres RPC (bukan Edge Function) dan gambar dikompresi klien <= 80 KB (WebP) agar kuota egress 5 GB tidak habis[cite: 1]. |
| Tim 3 orang, durasi 5 minggu (deadline November/Desember 2026)[cite: 1] | Prioritas MoSCoW dibekukan secara ketat[cite: 1]. 14 dokumen deliverable dikonsolidasikan menjadi **4 bundel dokumen utama**. Pengembangan dimulai dari *Vertical Slice* (1 game Kuis selesai ujung-ke-ujung di Minggu 2)[cite: 1]. |
| Jaringan Kelas (1 Wi-Fi NAT untuk 40 Siswa) | Fitur bawaan Supabase Anonymous Sign-In (batas 30 req/jam/IP) **tidak digunakan** karena akan memblokir kelas. Digantikan oleh arsitektur **Custom Participant Token** via RPC. |
| Distribusi via Grup WhatsApp Kelas | Tautan sesi yang dibuka dari WhatsApp otomatis berjalan di *WhatsApp In-App Browser (IAB)* yang membatasi `localStorage` dan Fullscreen. Sistem wajib mendeteksi IAB dan menampilkan layar arahan buka di Chrome/Safari. |
| Mobile-first (Layar minimal 360px, RAM <= 4 GB)[cite: 1] | Jumlah kartu Matching Pairs dibatasi maksimal 6–8 pasang per ronde layar; interaksi Group Sort wajib memakai *tap-to-select, tap-to-place* sebagai default[cite: 1]. |
| Kepatuhan Hukum Data Anak (UU PDP No. 27/2022)[cite: 1] | Siswa SMP adalah anak di bawah umur (< 18 tahun). Sekolah/Guru bertindak sebagai Pengendali Data (*Data Controller*) dan Brainwall sebagai Pemroses Data (*Data Processor*). Wajib ada lembar persetujuan wali/sekolah atau opsi pengisian inisial[cite: 1]. |
| Repositori GitHub Public sejak Hari 1[cite: 1] | Diputuskan **Public** (`OD-01` Closed) agar seluruh 3 anggota tim dapat men-deploy langsung ke Vercel Hobby tanpa blokir kolaborator repo privat, disertai perlindungan *secret scanning*[cite: 1]. |

---

## 3. Pengguna dan Peran

| Peran | Akun | Kemampuan |
|---|---|---|
| **Guru**[cite: 1] | Wajib (email + password)[cite: 1] | Membuat, mengubah, menghapus (*soft delete*), dan menduplikasi aktivitas[cite: 1]. Mengimpor konten via teks/CSV[cite: 1]. Membuka sesi (membuat *immutable content snapshot*), membagikan link/kode/QR[cite: 1]. Melihat hasil (`nama_asli`, skor mentah, skor persen 0–100, log akurasi soal, dan flag integritas), mengekspor CSV ber-BOM, serta mengatur Mode Integritas[cite: 1]. |
| **Siswa tamu**[cite: 1] | Tidak perlu (Token Sesi Tamu)[cite: 1] | Bergabung ke sesi lewat link/kode/QR, menyetujui pemberitahuan privasi & integritas, mengisi `nama_asli` (atau inisial sesuai izin sekolah) dan `nickname`, bermain (1 percobaan resmi per sesi secara default), melihat skor pribadi dan leaderboard publik[cite: 1]. |
| **Siswa akun** (opsional)[cite: 1] | Email + password[cite: 1] | Seperti siswa tamu, ditambah pengisian identitas otomatis dari profil, penyimpanan riwayat bermain lintas sesi, skor tertinggi, dan posisi leaderboard di halaman akunnya[cite: 1]. |
| **Admin**[cite: 1] | Dikelola lewat dashboard Supabase[cite: 1] | Tidak ada antarmuka khusus admin di MVP[cite: 1]. Kolom `role` (`guru`, `siswa`, `admin`) pada tabel `profiles` disiapkan sejak awal untuk manajemen akses[cite: 1]. |

**Persona & Perangkat Referensi Baku**
- **Bu Rani, Guru SMP:** Mengajar 5 kelas (@ 35–40 siswa), membuat latihan cepat dari daftar kosakata di Microsoft Excel Windows berlokal Indonesia (pemisah titik koma `;`), membagikan link sesi ke grup WhatsApp kelas, dan membutuhkan nilai skala 0–100 untuk langsung disalin ke buku nilai[cite: 1].
- **Dimas, Siswa Kelas 8:** Memakai HP Android kelas menengah (spesifikasi acuan QA: **RAM <= 4 GB, layar 360x800 px, Chrome Android versi terbaru**, seperti Redmi Note 10 / Realme C35) atau **iPhone dengan Safari iOS**, terhubung ke Wi-Fi sekolah bersama 39 teman sekelasnya atau kuota 4G terbatas, dan membuka tautan langsung dari aplikasi WhatsApp[cite: 1].

---

## 4. Success Metrics, KPI, dan Instrumentasi Telemetri

Seluruh target KPI diukur secara objektif pada saat uji coba pilot satu kelas (30–40 siswa) menggunakan instrumentasi tabel telemetri `analytics_events` di database[cite: 1].

### 4.1 Tabel Target KPI Terukur
| ID | Metrik | Definisi Operasional & Rumus Pengukuran | Target Lulus |
|---|---|---|---|
| **KPI-01** | Kelengkapan fitur[cite: 1] | Persentase requirement yang lulus skenario uji Gherkin QA pada tanggal rilis[cite: 1] | 100% *Must* lulus AC, >= 80% *Should* lulus AC[cite: 1] |
| **KPI-02** | Kecepatan siswa mulai bermain[cite: 1] | Median selisih timestamp server `attempt_started.ts_server - student_landing.ts_server` (diukur sejak halaman gabung selesai termuat di browser siswa) | Median <= 60 detik[cite: 1] |
| **KPI-03** | Kecepatan guru menyiapkan sesi[cite: 1] | Median selisih waktu dari klik "Buat Aktivitas" (10 soal) hingga sesi berstatus `open`[cite: 1] | Input manual <= 5 menit; Impor CSV <= 2 menit[cite: 1] |
| **KPI-04** | Performa muat halaman gabung[cite: 1] | *Largest Contentful Paint* (LCP) halaman join pada HP referensi (RAM <= 4 GB, jaringan simulasi/nyata 4G)[cite: 1] | P75 LCP <= 3,0 detik[cite: 1] |
| **KPI-05** | Kelancaran game aksi di HP[cite: 1] | Interval antar-frame pada saat bermain Whack-a-Mole di perangkat referensi Android RAM <= 4 GB[cite: 1] | P95 frame interval <= 22 ms (setara 45–50 fps)[cite: 1] |
| **KPI-06** | Kapasitas konkurensi satu sesi[cite: 1] | Jumlah peserta dalam 1 IP NAT Wi-Fi sekolah yang join dan submit bersamaan tanpa error HTTP 429/5xx[cite: 1] | >= 40 peserta bersamaan dengan 0 error blocking[cite: 1] |
| **KPI-07** | Kepatuhan anggaran & kuota[cite: 1] | Biaya finansial dan persentase pemakaian limit Supabase Free (5 GB egress, 500 MB DB) & Vercel Hobby selama pilot[cite: 1] | Rp0, 0 kartu kredit, pemakaian kuota < 70%[cite: 1] |
| **KPI-08** | Kualitas stabilitas saat demo[cite: 1] | Jumlah bug kategori Blocker/Critical (P0/P1) yang belum tertutup saat hari presentasi[cite: 1] | 0 bug kritis terbuka[cite: 1] |
| **KPI-09** | Akurasi deteksi pindah tab[cite: 1] | Rasio deteksi perpindahan tab/aplikasi > 3 detik pada Chrome Android & Safari iOS, serta0 false-positive auto-submit akibat gangguan < 3 detik[cite: 1] | 100% terdeteksi di browser standar; 0 false auto-submit[cite: 1] |
| **KPI-10** | Kelengkapan dokumentasi[cite: 1] | Penyelesaian 4 bundel dokumen utama yang merangkum seluruh 14 topik deliverable[cite: 1] | 100% selesai sebelum sidang[cite: 1] |
| **KPI-11** | Adopsi nilai guru (*Value Risk*) | Skor kepuasan dan niat memakai ulang dari guru pilot pasca-uji coba kelas | >= 1 guru pilot memberi skor kepuasan >= 8/10 |
| **KPI-12** | Tingkat penyelesaian (*Completion Rate*) | Rasio siswa yang menyelesaikan permainan (`attempt_finished`) dibagi total siswa yang bergabung (`student_joined`) | >= 70% peserta menyelesaikan attempt |

### 4.2 Spesifikasi Event Telemetri (`analytics_events`)
Untuk membuktikan KPI-02, KPI-03, KPI-04, KPI-05, dan KPI-12 secara empiris, sistem mencatat event ringan berikut ke tabel `analytics_events`:
- `student_landing`: Dicatat saat halaman `/join` selesai dimuat di browser siswa.
- `student_joined`: Dicatat saat RPC `join_session` berhasil membuat record peserta.
- `attempt_started`: Dicatat saat siswa menekan tombol "Mulai Main" dan state permainan terinisialisasi.
- `attempt_finished`: Dicatat saat RPC `submit_attempt` / soal terakhir berhasil disimpan di server.
- `web_vital_lcp`: Mengirim nilai milidetik LCP dari API `PerformanceObserver` pada halaman join.
- `frame_sample`: Mengirim metrik P95 frame delta (ms) di akhir permainan Whack-a-Mole bersama payload hasil akhir.

---

## 5. Analisis Kompetitor

*Riset: Oktober 2026, dari ulasan dan halaman harga pihak ketiga. Angka dan batas gratis dapat berubah sewaktu-waktu[cite: 1].*

| Produk | Karakter | Catatan relevan |
|---|---|---|
| **Wordwall**[cite: 1] | Aktivitas dan template untuk kelas, bisa dicetak[cite: 1] | Bukan game live[cite: 1]. Memiliki > 25 juta aktivitas komunitas, konversi antar template, impor massal[cite: 1]. Paket berbayar sekitar USD 64,8/tahun; paket gratis membatasi maksimal 5 aktivitas[cite: 1]. |
| **Kahoot**[cite: 1] | Kuis live dengan leaderboard[cite: 1] | Batas pemain gratis sempit (10–40 pemain tergantung tipe akun), laporan gratis sangat mendasar[cite: 1]. |
| **Wayground (dulu Quizizz)**[cite: 1] | Kuis, bisa self-paced untuk PR[cite: 1] | Rebrand pertengahan 2025[cite: 1]. Paket gratis membatasi 20 aktivitas tersimpan dan jenis soal dasar, hingga 100 peserta live[cite: 1]. |
| **Blooket**[cite: 1] | Game bervariasi, sangat gamified[cite: 1] | Paket gratis longgar, namun laporan detail per siswa terkunci di paket berbayar dan mode eksklusif Pro dibatasi 5 pemain[cite: 1]. |
| **Gimkit**[cite: 1] | Kuis gamified[cite: 1] | Tidak menyediakan paket gratis permanen yang memadai untuk pemakaian rutin satu kelas[cite: 1]. |

### 5.1 Celah yang dijawab Brainwall
1. **Hasil per siswa dengan nama asli + konversi nilai rapor (0–100%), gratis, dengan ekspor CSV siap-Excel Indonesia**, sementara kompetitor mengunci laporan detail di balik paywall[cite: 1].
2. **Siswa bergabung tanpa akun lewat link/kode/QR** tanpa terblokir batas IP Wi-Fi sekolah, serta tetap bisa menyimpan riwayat jika memilih membuat akun[cite: 1].
3. **Mode Integritas adaptif bawaan** dengan pemisahan tingkat verifikasi skor server (*Full* vs *Partial + Sanity Check*) dan perlindungan terhadap *false positive*[cite: 1].
4. **Antarmuka Bahasa Indonesia, deteksi WhatsApp In-App Browser, dan desain mobile-first (360px)** sebagai kondisi utama[cite: 1].
5. **Satu konten untuk 4 game** (konsep Wordwall) ditambah **impor CSV fleksibel (2–6 opsi)** yang mengenali otomatis pemisah titik koma (`;`) dari Excel lokal Indonesia[cite: 1].

### 5.2 Yang sengaja tidak ditandingi
Skala jutaan aktivitas komunitas, multiplayer sinkron real-time ala Kahoot/Blooket, dan puluhan variasi template Wordwall[cite: 1].

---

## 6. Scope dan Prioritas (Matriks MoSCoW Tersinkronisasi)

Matriks ini menyatukan cakupan antara `PRD.md` dan `SUMMARY.md` agar seluruh fitur pembeda utama terjamin selesai pada rilis MVP[cite: 1]:

| Prioritas | Cakupan Fitur Definitif |
|---|---|
| **Must (Wajib Lulus DoR & Demo)** | - **4 Game Inti:** Kuis Pilihan Ganda, Matching Pairs (batch maks 6–8 pasang/ronde), Group Sort (interaksi *tap-to-place*), Whack-a-Mole dari format konten bersama[cite: 1].<br>- **Autentikasi & Identitas Aman:** Auth guru (email+password), arsitektur *Custom Participant Token* untuk siswa tamu, pemisahan tabel `participants` (`nickname`) dan `participant_identities` (`nama_asli`) dengan RLS ketat[cite: 1].<br>- **Manajemen Aktivitas & Sesi Imutabel:** CRUD aktivitas dengan *soft delete*, pembuatan sesi dengan kode 6 karakter & tautan, mekanisme *Immutable Session Snapshot* (`content_snapshot`), serta *State Machine Sesi* (`open` -> `closed` -> `ended`)[cite: 1].<br>- **Mesin Skor, Idempotensi & Leaderboard:** Perhitungan skor server sesuai matriks verifikasi (*Full* vs *Partial*), wajib `idempotency_key` pada submit, penyimpanan skor mentah & skor persen (0–100%), serta Leaderboard sesi via RPC `SECURITY DEFINER`[cite: 1].<br>- **Impor & Ekspor CSV Siap-Sekolah:** Impor teks/CSV fleksibel (deteksi `,` / `;` / tab, 2–6 opsi kuis) dan Ekspor Hasil CSV dengan UTF-8 BOM, pemisah `;`, serta sanitasi anti-*Formula Injection*[cite: 1].<br>- **Mode Integritas Standar & Kompatibilitas Mobile:** Mode Standar sebagai default sesi (pencatatan flag pindah tab > 3 dtk tanpa auto-submit paksa), deteksi *WhatsApp In-App Browser (IAB)*, pemberitahuan privasi UU PDP & retensi otomatis 90 hari[cite: 1]. |
| **Should (Target 80% Selesai)** | - **Mode Integritas Ketat (Opt-in):** Opsi manual guru dengan bobot pelanggaran (ambang bobot >= 5 + 1 *grace warning*), serta fallback otomatis tanpa penalti untuk Safari iOS (`no_fullscreen`)[cite: 1].<br>- **Analitik & Media:** Laporan akurasi per soal (`attempt_answers`), unggah gambar dengan kompresi klien (WebP <= 80 KB), generator QR Code di sisi klien, akun siswa opsional dengan riwayat bermain, pencarian/filter aktivitas, dan reset password guru[cite: 1]. |
| **Could (Stretch Goals)** | - Interaksi *drag-and-drop* pada Group Sort (melengkapi *tap-to-place*), roster klaim nama kelas dari CSV, Login dengan Google, varian skin *Balloon Pop*, tampilan *Match Up*, dan halaman manajemen admin[cite: 1]. |
| **Won't (Di Luar MVP)** | - Multiplayer sinkron real-time (WebSocket), scraper/impor langsung dari URL Wordwall, galeri publik lintas guru, aplikasi mobile native, dan lebih dari 4 game inti[cite: 1]. |

**Alasan impor langsung dari Wordwall tidak dibuat:** Wordwall tidak menyediakan API publik atau fitur ekspor resmi; teknik web scraping rapuh terhadap perubahan DOM, melanggar *Terms of Service*, dan memiliki risiko hak cipta konten[cite: 1]. Fitur impor teks/CSV dengan template memberikan kecepatan pembuatan konten yang setara secara legal dan stabil[cite: 1].

---

## 7. Requirement Fungsional & Kriteria Penerimaan (Gherkin AC)

Seluruh requirement fungsional menggunakan bahasa baku dan dilengkapi skenario pengujian deterministik (*Given-When-Then*)[cite: 1].

### M1. Autentikasi, Peran, dan Token Peserta Tamu

| ID | Prio | Requirement | Acceptance Criteria (Gherkin) |
|---|---|---|---|
| **FR-AUTH-01** | Must | Guru dapat mendaftar dan login menggunakan email dan password melalui Supabase Auth[cite: 1]. | **Given** pengguna berada di halaman login guru<br>**When** pengguna memasukkan email valid dan password yang benar lalu menekan tombol masuk<br>**Then** sistem membuat sesi terautentikasi dan mengarahkan guru ke dashboard aktivitas<br>**And** jika password salah, sistem menampilkan pesan kesalahan spesifik tanpa membocorkan apakah email terdaftar[cite: 1]. |
| **FR-AUTH-02** | Must | Setiap akun pengguna memiliki atribut `role` (`guru`, `siswa`, `admin`) pada tabel `profiles` yang tidak dapat diubah sendiri oleh klien[cite: 1]. | **Given** pengguna login sebagai `guru` atau `siswa`<br>**When** pengguna mencoba mengirim request `UPDATE profiles SET role = 'admin'` dari klien<br>**Then** kebijakan RLS menolak request tersebut dengan kode error `42501 (insufficient_privilege)`[cite: 1]. |
| **FR-AUTH-03** | Must | Halaman manajemen dan data aktivitas/sesi guru hanya dapat diakses oleh guru pemilik yang sedang login[cite: 1]. | **Given** Guru A sedang login<br>**When** Guru A melakukan query ke tabel `activities` atau `sessions` milik Guru B<br>**Then** database mengembalikan 0 baris data karena isolasi RLS `teacher_id = auth.uid()`[cite: 1]. |
| **FR-AUTH-04** | Must | Siswa tamu dapat bergabung dan bermain tanpa akun menggunakan mekanisme **Custom Participant Token** (bukan Supabase Anonymous Auth) agar tidak terkena batas rate limit 30 req/jam/IP pada Wi-Fi sekolah; siswa juga dapat membuat akun opsional (Should) untuk menyimpan riwayat[cite: 1]. | **Given** 40 siswa tanpa akun berada di balik 1 IP publik Wi-Fi sekolah yang sama<br>**When** ke-40 siswa memanggil RPC `join_session` secara bersamaan dalam waktu 1 menit<br>**Then** seluruh 40 siswa berhasil mendapatkan `participant_token` unik yang tersimpan di `sessionStorage` tanpa error rate limit IP<br>**And** siswa yang login dengan akun opsional otomatis terhubung ke `user_id` miliknya[cite: 1]. |
| **FR-AUTH-05** | Should | Pengguna dengan akun dapat melakukan reset password melalui tautan email[cite: 1]. | **Given** guru meminta reset password untuk email terdaftar<br>**When** guru membuka tautan pemulihan dan memasukkan password baru minimal 8 karakter<br>**Then** password berhasil diperbarui dan dapat digunakan untuk login[cite: 1]. |
| **FR-AUTH-06** | Could | Pengguna dapat login menggunakan OAuth Google[cite: 1]. | **Given** pengguna memilih tombol "Masuk dengan Google"<br>**When** otorisasi Google berhasil<br>**Then** sistem membuat atau memuat record `profiles` dengan role yang sesuai[cite: 1]. |

### M2. Manajemen Aktivitas dan Imutabilitas Konten (Guru)

| ID | Prio | Requirement | Acceptance Criteria (Gherkin) |
|---|---|---|---|
| **FR-ACT-01** | Must | Guru dapat membuat aktivitas yang terdiri dari judul (3–120 karakter), deskripsi singkat (opsional, maks 500 karakter), jenis konten (`qa`, `pairs`, `groups`), pengaturan default, dan daftar item konten[cite: 1]. | **Given** guru berada di halaman editor aktivitas<br>**When** guru mengisi judul, memilih jenis konten `qa`, mengisi minimal 2 item soal valid, dan menekan Simpan<br>**Then** aktivitas tersimpan di tabel `activities` dengan `content_schema_version = 1` dan muncul di daftar aktivitas guru[cite: 1]. |
| **FR-ACT-02** | Must | Guru dapat mengubah dan menghapus (*soft delete* via `deleted_at`) aktivitas miliknya tanpa merusak sesi yang sedang berjalan maupun riwayat sesi lama[cite: 1]. | **Given** Aktivitas X memiliki Sesi S1 yang sedang aktif atau telah selesai<br>**When** guru mengubah soal pada Aktivitas X atau menghapus Aktivitas X<br>**Then** kolom `activities.deleted_at` terisi (untuk hapus) dan `sessions.content_snapshot` pada Sesi S1 tetap utuh tidak berubah<br>**And** laporan hasil serta akurasi soal Sesi S1 tetap terbaca 100% akurat[cite: 1]. |
| **FR-ACT-03** | Must | Guru hanya dapat memilih jenis game yang kompatibel dengan jenis konten aktivitas tersebut[cite: 1]. | **Given** aktivitas memiliki jenis konten `pairs`<br>**When** guru membuka modal pembuatan sesi<br>**Then** sistem hanya mengizinkan pemilihan game `Matching Pairs` (dan `Match Up` jika tersedia) serta menonaktifkan pilihan `Kuis Pilihan Ganda` dan `Group Sort`[cite: 1]. |
| **FR-ACT-04** | Should | Guru dapat menduplikasi aktivitas miliknya menjadi aktivitas baru berstatus `draft`[cite: 1]. | **Given** guru memilih aksi "Duplikasi" pada Aktivitas X<br>**When** proses duplikasi selesai<br>**Then** aktivitas baru terbentuk dengan judul `"Salinan - [Judul X]"`, menyalin seluruh JSON konten, dan berstatus `draft`[cite: 1]. |
| **FR-ACT-05** | Must | Aktivitas memiliki status siklus hidup `draft` dan `siap` (`ready`), di mana hanya aktivitas berstatus `siap` yang lolos validasi minimum item yang dapat dibuka menjadi sesi permainan[cite: 1]. | **Given** aktivitas masih berstatus `draft` atau memiliki 0 item konten<br>**When** guru mencoba membuka sesi dari aktivitas tersebut<br>**Then** sistem menolak pembuatan sesi dan menampilkan pesan validasi item minimum[cite: 1]. |
| **FR-ACT-06** | Should | Guru dapat mengunggah gambar pendamping item konten yang dikompresi otomatis di sisi klien menjadi format WebP (target <= 80 KB, dimensi maks 900x900 px) sebelum diunggah ke Supabase Storage[cite: 1]. | **Given** guru memilih file foto JPG/PNG berukuran 3 MB untuk sebuah soal<br>**When** proses kompresi di klien berjalan sebelum upload<br>**Then** file yang diunggah ke bucket Supabase berformat WebP dengan ukuran <= 80 KB (maksimal absolut 200 KB) dan tampil dengan atribut `loading="lazy"` di layar game[cite: 1]. |
| **FR-ACT-07** | Should | Guru dapat mencari aktivitas berdasarkan kata kunci judul dan memfilter berdasarkan jenis konten atau status[cite: 1]. | **Given** guru memiliki 15 aktivitas berbeda<br>**When** guru mengetik kata kunci di kolom pencarian<br>**Then** daftar aktivitas hanya menampilkan item yang judulnya mengandung kata kunci tersebut dalam waktu <= 300 ms[cite: 1]. |

### M3. Konten Bersama dan Impor Teks/CSV Fleksibel

**Pemetaan Jenis Konten Bersama & Batas Ukuran Layar 360px:**

| Jenis Konten | Struktur Atribut JSON (`konten`) | Game yang Kompatibel | Batas Konten & UI Layar 360px |
|---|---|---|---|
| `qa`[cite: 1] | `[{item_id, pertanyaan, opsi: [{choice_id, teks, is_correct}], gambar_url?}]` | Kuis Pilihan Ganda, Whack-a-Mole[cite: 1] | Min 2 soal, maks 100 soal. Pilihan per soal: **2 s/d 6 opsi** (1 jawaban benar)[cite: 1]. Panjang teks opsi untuk Whack-a-Mole **maks 80 karakter** agar terbaca di atas objek mole. |
| `pairs`[cite: 1] | `[{pair_id, kiri_teks, kanan_teks, kiri_gambar?, kanan_gambar?}]` | Matching Pairs (Could: Match Up)[cite: 1] | Min 3 pasang, maks 100 pasang di database[cite: 1]. **Wajib Batching UI:** Papan permainan menampilkan maksimal **6 pasang (12 kartu)** per ronde pada layar < 640px agar target sentuh >= 44x44 px. |
| `groups`[cite: 1] | `[{group_id, nama_grup, items: [{item_id, teks}]}]` | Group Sort[cite: 1] | **2 s/d 6 grup**[cite: 1], total item 4 s/d 60 item. Pada layar mobile, disajikan bertahap (antrean kartu satu per satu) dengan interaksi *tap-to-place*[cite: 1]. |

**Skema Kolom Template CSV Impor (`FR-IMP-01`):**
- Template `qa` (Fleksibel 2–6 Pilihan): `pertanyaan;jawaban_benar;salah_1;[salah_2];[salah_3];[salah_4];[salah_5]` *(kolom dalam kurung siku bersifat opsional; sel kosong diabaikan sehingga mendukung soal Benar/Salah 2 opsi hingga 6 opsi)*[cite: 1].
- Template `pairs`: `kiri;kanan`[cite: 1].
- Template `groups`: `grup;item`[cite: 1].

| ID | Prio | Requirement | Acceptance Criteria (Gherkin) |
|---|---|---|---|
| **FR-IMP-01** | Must | Guru dapat mengunduh file template CSV untuk setiap jenis konten (`qa`, `pairs`, `groups`) yang sudah dilengkapi UTF-8 BOM dan pemisah titik koma (`;`) beserta contoh baris pengisian[cite: 1]. | **Given** guru menekan tombol "Unduh Template CSV Kuis"<br>**When** file dibuka di Microsoft Excel Windows berlokal Indonesia<br>**Then** kolom `pertanyaan`, `jawaban_benar`, dan `salah_1` s/d `salah_5` terpisah rapi ke dalam kolom A s/d G tanpa menyatu di kolom A[cite: 1]. |
| **FR-IMP-02** | Must | Guru dapat mengimpor soal dengan menempelkan teks (*copy-paste* dari Excel/Word) atau mengunggah file `.csv` / `.txt`[cite: 1]. | **Given** guru menyalin 10 baris tabel dari Excel dan menempelkannya ke area teks impor<br>**When** parser dijalankan<br>**Then** sistem menghasilkan struktur JSON item pratinjau yang identik dengan hasil unggah file CSV[cite: 1]. |
| **FR-IMP-03** | Must | Sistem mendeteksi karakter pemisah secara otomatis (titik koma `;`, koma `,`, atau `Tab`) serta menangani encoding UTF-8 dengan atau tanpa BOM[cite: 1]. | **Given** file CSV menggunakan pemisah titik koma (`;`) atau koma (`,`) dan memuat karakter tanda baca/aksen<br>**When** file diunggah ke sistem<br>**Then** seluruh kolom terurai dengan benar dan tidak ada karakter yang berubah menjadi simbol rusak (`ï»¿` atau `?`)[cite: 1]. |
| **FR-IMP-04** | Must | Sistem memvalidasi setiap baris impor dan menampilkan tabel **pratinjau interaktif** sebelum menyimpan ke database[cite: 1]. | **Given** file CSV berisi 15 baris di mana baris ke-4 tidak memiliki `jawaban_benar` dan baris ke-9 memiliki teks > 80 karakter untuk Whack-a-Mole<br>**When** pratinjau ditampilkan<br>**Then** baris ke-4 ditandai error merah (wajib diperbaiki) dan baris ke-9 diberi peringatan kuning (batas karakter mole) beserta nomor barisnya[cite: 1]. |
| **FR-IMP-05** | Must | Pembatalan proses impor pada tahap pratinjau tidak mengubah atau menyimpan data apa pun ke database[cite: 1]. | **Given** guru sedang berada di layar pratinjau impor CSV<br>**When** guru menekan tombol "Batal"<br>**Then** daftar item pada aktivitas tetap seperti keadaan sebelum modal impor dibuka[cite: 1]. |
| **FR-IMP-06** | Must | Sistem menolak impor yang melebihi batas maksimum 100 baris data per kali impor[cite: 1]. | **Given** guru mengunggah file CSV berisi 125 baris soal<br>**When** file diproses oleh parser klien<br>**Then** sistem menolak file dan menampilkan pesan `"Maksimal 100 baris per impor (file Anda memiliki 125 baris)"`[cite: 1]. |

### M4. Mesin Game Bersama, Matriks Validasi Server, dan Rumus Skor Otoritatif

#### 7.4.1 Matriks Trust Boundary & Formula Skor Matematis per Game (Master Blueprint #1)

| Game | Payload ke Klien | Lokasi & Waktu Penilaian | Tingkat Verifikasi (`verification_level`) | Rumus Skor Otoritatif & Aturan Mekanik Server |
|---|---|---|---|---|
| **Kuis Pilihan Ganda (`FR-GAME-01`)**[cite: 1] | Daftar soal dan teks opsi **tanpa** atribut `is_correct` (`{item_id, pertanyaan, opsi: [{choice_id, teks}]}`)[cite: 1] | **Server** — Divalidasi per soal via RPC `submit_answer`[cite: 1] | **Penuh (`verified_full`)**[cite: 1] | - Jawaban salah = `0 poin`[cite: 1].<br>- Jawaban benar (tanpa timer) = `100 poin`.<br>- Jawaban benar (dengan timer soal `T_total` detik) = `100 + floor(50 * (T_sisa / T_total))` poin (rentang 100–150 poin per soal).<br>- `T_sisa` dihitung otoritatif dari selisih `server_answered_at - server_started_at` pada tabel `attempt_answers` (dikurangi toleransi latensi jaringan 500 ms).<br>- `max_score = N_soal * 150` (jika timer aktif) atau `N_soal * 100` (tanpa timer). |
| **Matching Pairs (`FR-GAME-02`)**[cite: 1] | Pasangan kartu per ronde batch (maks 6–8 pasang per layar) agar umpan balik buka-tutup kartu berjalan instan 50 fps[cite: 1] | **Server** — Divalidasi di akhir attempt via RPC `submit_attempt` beserta log bukaan kartu (*card flips*)[cite: 1] | **Sebagian (`verified_partial`)**[cite: 1] | - `Skor = max(0, (N_pasang * 100) - (N_mismatch * 10) - (floor(T_detik / 5) * 2))`.<br>- `N_mismatch` adalah jumlah percobaan buka sepasang kartu yang tidak cocok.<br>- `max_score = N_pasang * 100`.<br>- **Validasi Kewajaran Biologis:** Jika total durasi penyelesaian `< N_pasang * 1,2 detik`, server menolak klaim waktu tersebut atau menandai flag `reaksi_tak_wajar`. |
| **Group Sort (`FR-GAME-03`)**[cite: 1] | Daftar grup dan daftar item tanpa pemetaan kunci grup di objek item (atau diverifikasi saat submit)[cite: 1] | **Server** — Divalidasi di akhir attempt via RPC `submit_attempt` dengan mencocokkan array `[{item_id, group_id}]` terhadap `content_snapshot`[cite: 1] | **Sebagian (`verified_partial`)**[cite: 1] | - `Skor = max(0, (N_benar * 100) - (N_salah * 25))` jika mode cek instan aktif, atau `N_benar * 100` jika dinilai sekali di akhir.<br>- `max_score = N_total_item * 100`.<br>- **Interaksi Default Mobile:** *Tap-to-select item* lalu *tap-to-place group* (wajib berfungsi tanpa drag-and-drop)[cite: 1]. |
| **Whack-a-Mole (`FR-GAME-04`)**[cite: 1] | Pertanyaan dan teks opsi pada mole yang muncul (wajib ada di klien untuk render loop 50 fps)[cite: 1] | **Server** — Divalidasi di akhir attempt via RPC `submit_attempt` disertai log ketukan bertimestamp[cite: 1] | **Sebagian + Sanity Check (`verified_partial`)**[cite: 1] | - Pengaturan default: **Nyawa = 3**, **Durasi kemunculan mole = 1.500 ms**, **Interval spawn = 900 ms**, **Timer ronde = 60 detik**.<br>- Ketuk mole benar = `+100 poin` (dan lanjut ke soal berikutnya); ketuk mole salah = `-1 nyawa`[cite: 1].<br>- Game selesai saat seluruh soal terjawab benar, waktu habis, atau nyawa = 0[cite: 1].<br>- **Sanity Check Server:** Jika terdapat > 2 ketukan dengan waktu reaksi `< 250 ms` sejak mole muncul (`spawn_ts` ke `hit_ts`), server mencatat flag integritas `reaksi_tak_wajar`. |

**Normalisasi Nilai Rapor Guru (`score_percent`):**
Untuk seluruh game, server otomatis menghitung nilai skala buku rapor guru (0–100):
`score_percent = round((skor_mentah / max_score) * 100, 2)` (dibatasi maksimum `100.00`).

#### 7.4.2 Tabel Requirement Modul Game (M4)

| ID | Prio | Requirement | Acceptance Criteria (Gherkin) |
|---|---|---|---|
| **FR-GAME-00** | Must | Mesin game bersama memuat konten dari `sessions.content_snapshot`, menginisialisasi state permainan, menangani navigasi/pause, dan mengirim hasil ke server menggunakan `idempotency_key`[cite: 1]. | **Given** siswa memulai salah satu dari 4 jenis game<br>**When** siswa menekan tombol Back browser atau memutar orientasi layar HP<br>**Then** sistem menampilkan modal konfirmasi `"Tinggalkan permainan? Progres saat ini akan disimpan"` dan tidak mereset state permainan akibat rotasi layar[cite: 1]. |
| **FR-GAME-01** | Must | **Kuis Pilihan Ganda** menampilkan soal satu per satu (2–6 opsi), memvalidasi jawaban per soal ke server tanpa mengirim kunci jawaban ke jaringan klien, dan menghitung bonus kecepatan dari timestamp server[cite: 1]. | **Given** siswa sedang bermain sesi Kuis Pilihan Ganda<br>**When** siswa membuka tab Network pada browser DevTools dan memeriksa seluruh respons JSON dari Supabase<br>**Then** tidak ada atribut `is_correct` atau `jawaban_benar` pada daftar soal yang belum dijawab<br>**And** saat siswa menjawab benar dengan sisa waktu 10 detik dari 20 detik, server memberikan `100 + floor(50 * (10/20)) = 125 poin`[cite: 1]. |
| **FR-GAME-02** | Must | **Matching Pairs** membagi kartu ke dalam ronde maksimal 6–8 pasang per layar (12–16 kartu) untuk layar 360px, menjaga pasangan yang cocok tetap terbuka, dan menghitung skor berdasarkan rumus penalti mismatch dan waktu[cite: 1]. | **Given** sebuah sesi Matching Pairs memiliki 15 pasang kata di `content_snapshot`<br>**When** siswa bermain di layar HP lebar 360px<br>**Then** sistem membagi permainan menjadi 3 ronde (@ 6, 6, dan 3 pasang) sehingga setiap kartu memiliki area sentuh >= 44x44 px<br>**And** jika 6 pasang diselesaikan dalam 25 detik dengan 2 kali salah buka, server menghitung skor `max(0, 600 - 20 - 10) = 570 poin`[cite: 1]. |
| **FR-GAME-03** | Must | **Group Sort** mendukung 2–6 grup dengan mekanisme utama **ketuk item lalu ketuk grup tujuan (*tap-to-place*)** pada perangkat mobile serta verifikasi hasil di server[cite: 1]. | **Given** siswa bermain Group Sort di layar HP tanpa menggunakan fitur geser (*drag*)<br>**When** siswa mengetuk kartu item `"Harimau"` lalu mengetuk kotak grup `"Karnivora"`<br>**Then** kartu `"Harimau"` berpindah masuk ke grup `"Karnivora"`<br>**And** saat seluruh item selesai ditempatkan dan disubmit, server menghitung ulang kecocokan terhadap `content_snapshot`[cite: 1]. |
| **FR-GAME-04** | Must | **Whack-a-Mole** menggunakan konten `qa`, menampilkan objek mole selama 1.500 ms dengan batas teks 80 karakter, mempertahankan kelancaran P95 frame interval <= 22 ms, dan memvalidasi kewajaran waktu reaksi (>= 250 ms) di server[cite: 1]. | **Given** attempt Whack-a-Mole dikirim ke RPC `submit_attempt`<br>**When** log ketukan menunjukkan lebih dari 2 ketukan memiliki interval reaksi `< 250 ms` sejak mole muncul<br>**Then** attempt tetap disimpan dengan `verification_level = 'verified_partial'`<br>**And** tabel `integrity_events` mencatat jenis `'reaksi_tak_wajar'` serta dashboard guru menampilkan badge `'Perlu Ditinjau'`[cite: 1]. |
| **FR-GAME-05** | Must | Pengaturan permainan (`timer_detik`, `acak_soal`, `acak_opsi`, `jumlah_nyawa`) mengikuti aturan presedensi tegas: nilai pada `sessions.pengaturan` **selalu menimpa** nilai template pada `activities.pengaturan`[cite: 1]. | **Given** `activities.pengaturan` memiliki `jumlah_nyawa = 3`<br>**When** guru membuka sesi baru dan mengubah pengaturan sesi menjadi `jumlah_nyawa = 5`<br>**Then** siswa yang bermain di sesi tersebut memiliki 5 nyawa, sedangkan template aktivitas asli tetap menyimpan angka 3[cite: 1]. |
| **FR-GAME-06** | Could | Skin visual alternatif **Balloon Pop** dapat dipilih untuk menjalankan mekanik game aksi yang sama dengan Whack-a-Mole[cite: 1]. | **Given** guru memilih skin Balloon Pop pada konten `qa`<br>**When** siswa bermain<br>**Then** mesin skor dan validasi server menggunakan kontrak yang sama persis dengan Whack-a-Mole[cite: 1]. |
| **FR-GAME-07** | Could | Mode tampilan **Match Up** (memasangkan daftar kiri ke kanan) tersedia untuk konten `pairs`[cite: 1]. | **Given** guru memilih game Match Up dari konten `pairs`<br>**When** siswa memasangkan item kiri dan kanan menggunakan interaksi ketuk<br>**Then** hasil dinilai di server menggunakan skema `pairs`[cite: 1]. |
| **FR-GAME-08** | Must | Siswa yang terputus koneksi singkat (< 2 menit) atau me-refresh halaman di tengah permainan dapat melanjutkan state attempt yang sedang `in_progress` menggunakan token di `sessionStorage` tanpa kehilangan progres[cite: 1]. | **Given** siswa sedang berada di soal ke-5 dari 10 soal Kuis dan me-refresh browser<br>**When** halaman selesai dimuat ulang dalam waktu < 2 menit<br>**Then** sistem mengenali `participant_token` dari `sessionStorage`, memulihkan siswa ke soal ke-5, dan tidak menghitungnya sebagai pelanggaran keras[cite: 1]. |

### M5. Manajemen Sesi, State Machine, dan Deteksi WhatsApp IAB

#### 7.5.1 State Machine Sesi & Attempt (Master Blueprint #4)
1. **Status Sesi (`sessions.status`):**
   - `open`: Sesi aktif; siswa baru dapat bergabung dan memulai attempt[cite: 1].
   - `closed`: Sesi ditutup bagi peserta baru (RPC `join_session` ditolak dengan kode `SESSION_CLOSED`)[cite: 1]. Namun, peserta yang sudah memiliki attempt berstatus `in_progress` diberikan **Grace Period 10 menit** untuk menyelesaikan dan mengirim skornya (menyelesaikan kontradiksi antara `FR-SES-04` dan `FR-SEC-09`)[cite: 1].
   - `ended`: Sesi diakhiri paksa oleh guru atau melewati batas grace period kedaluwarsa (status terminal). Seluruh attempt yang masih `in_progress` otomatis diubah menjadi `auto_submitted` dengan skor terakhir yang tercatat di server[cite: 1].
2. **Status Attempt (`attempts.status`):**
   - `in_progress` -> `submitted` (selesai normal) | `auto_submitted` (dihentikan Mode Ketat / sesi `ended`) | `abandoned` (ditinggalkan > 30 menit) | `expired` (melewati batas waktu sesi).

| ID | Prio | Requirement | Acceptance Criteria (Gherkin) |
|---|---|---|---|
| **FR-SES-01** | Must | Saat guru membuka sesi dari aktivitas berstatus `siap`, server menyalin (*deep-copy*) seluruh JSON `konten` dan `pengaturan` ke dalam kolom imutabel `sessions.content_snapshot`[cite: 1]. | **Given** guru menekan tombol "Buka Sesi" pada Aktivitas A<br>**When** record sesi baru dibuat di database<br>**Then** kolom `sessions.content_snapshot` berisi salinan lengkap soal dan kunci jawaban saat itu, dan sesi mendapatkan kode unik 6 karakter[cite: 1]. |
| **FR-SES-02** | Must | Kode sesi terdiri dari 6 karakter alfanumerik huruf besar tanpa karakter ambigu (`O`, `0`, `I`, `1`, `L` dikecualikan; alfabet: `ABCDEFGHJKMNPQRSTUVWXYZ23456789`)[cite: 1]. | **Given** sistem men-generate 1.000 kode sesi<br>**When** karakter kode diperiksa<br>**Then** setiap kode tepat 6 karakter, unik untuk sesi aktif, dan tidak mengandung karakter `0`, `O`, `1`, `I`, atau `L`[cite: 1]. |
| **FR-SES-03** | Must | Siswa dapat bergabung ke sesi berstatus `open` melalui tautan langsung (`/join/:code`) atau mengetik kode 6 karakter[cite: 1]. | **Given** sebuah sesi memiliki status `closed` atau kode tidak terdaftar<br>**When** siswa baru mencoba bergabung dengan kode tersebut<br>**Then** sistem mengembalikan kode error `SESSION_CLOSED` atau `SESSION_NOT_FOUND` dengan pesan Bahasa Indonesia yang jelas di layar[cite: 1]. |
| **FR-SES-04** | Must | Guru dapat mengubah status sesi dari `open` ke `closed` (menolak peserta baru tetapi memberi *grace period* 10 menit bagi peserta yang sedang bermain), membuka kembali (`closed` -> `open`), atau mengakhiri paksa (`ended`)[cite: 1]. | **Given** Siswa A sedang bermain (`attempt.status = 'in_progress'`) ketika guru mengubah status sesi menjadi `closed`<br>**When** Siswa A menyelesaikan permainan 4 menit kemudian dan memanggil `submit_attempt`<br>**Then** server menerima dan menyimpan skor Siswa A karena masih dalam *grace period* 10 menit<br>**And** jika Guru memilih tombol "Akhiri Sesi Sekarang" (`ended`), attempt aktif langsung ditutup sebagai `auto_submitted`[cite: 1]. |
| **FR-SES-05** | Should | Guru dapat menampilkan kode **QR** sesi berukuran besar untuk diproyeksikan di depan kelas yang di-generate sepenuhnya di sisi klien[cite: 1]. | **Given** guru menekan tombol "Tampilkan QR" pada halaman sesi<br>**When** modal QR terbuka<br>**Then** QR Code di-render di browser tanpa request API eksternal dan mengarah ke URL `/join/:code` yang valid[cite: 1]. |
| **FR-SES-06** | Must | Sesi dapat memiliki waktu kedaluwarsa opsional (`expires_at`); saat waktu kedaluwarsa tercapai, sesi otomatis beralih ke `closed` (dengan *grace period* 10 menit sebelum `ended`)[cite: 1]. | **Given** sesi memiliki `expires_at = 10:00 WIB`<br>**When** waktu server menunjukkan `10:01 WIB`<br>**Then** peserta baru ditolak masuk, sementara peserta yang sudah bermain sejak `09:55 WIB` masih dapat men-submit jawaban hingga `10:10 WIB`[cite: 1]. |
| **FR-SES-07** | Must | Satu aktivitas dapat dibuka menjadi banyak sesi paralel maupun berurutan (misal untuk Kelas 8A, 8B, 8C) dengan isolasi data peserta dan hasil yang terpisah[cite: 1]. | **Given** Aktivitas X digunakan pada Sesi 8A dan Sesi 8B<br>**When** guru melihat leaderboard dan mengekspor CSV Sesi 8A<br>**Then** hanya data peserta Sesi 8A yang muncul tanpa tercampur peserta Sesi 8B[cite: 1]. |
| **FR-SES-08** | Must | Halaman gabung (`/join`) mendeteksi secara otomatis jika tautan dibuka di dalam **WhatsApp In-App Browser (IAB)** / WebView dan menampilkan layar arahan untuk membuka di browser utama (Chrome/Safari). | **Given** siswa mengetuk tautan sesi dari dalam ruang chat WhatsApp<br>**When** halaman `/join` mendeteksi User-Agent mengandung `WhatsApp` atau lingkungan WebView terbatas<br>**Then** sistem menampilkan banner/interstisial *"Buka di Chrome / Safari agar permainan lancar dan nilai tidak hilang"* lengkap dengan tombol `"Salin Link"` satu ketukan<br>**And** jika siswa tetap memilih "Lanjut di Sini", sistem memberi flag `lingkungan_terbatas` dan menonaktifkan penalti blur/fullscreen otomatis. |

### M6. Identitas Siswa, Isolasi Privasi RLS, dan Aturan Percobaan Ulang

| ID | Prio | Requirement | Acceptance Criteria (Gherkin) |
|---|---|---|---|
| **FR-ID-01** | Must | Saat bergabung, siswa mengisi **nama asli / inisial resmi** (1–60 karakter, dilihat guru) dan **nickname** (2–20 karakter, tampil di leaderboard). Jika terjadi kesamaan `nickname` dalam satu sesi, server otomatis menambahkan sufiks angka unik (misal `Dimas #2`)[cite: 1]. | **Given** di dalam Sesi S1 sudah ada peserta dengan nickname `"Dimas"`<br>**When** peserta kedua bergabung ke Sesi S1 dengan memasukkan nickname `"Dimas"`<br>**Then** server menyimpan nickname peserta kedua sebagai `"Dimas #2"` sehingga tidak terjadi kebingungan di leaderboard[cite: 1]. |
| **FR-ID-02** | Must | Data `nama_asli` disimpan terpisah di tabel `participant_identities` yang **hanya** dapat diakses oleh guru pemilik sesi; role `anon` dan peserta lain dilarang keras melakukan `SELECT` langsung ke tabel identitas[cite: 1]. | **Given** seorang siswa membuka konsol DevTools di browser dan menjalankan `supabase.from('participant_identities').select('*')` atau `supabase.from('participants').select('*')`<br>**When** query dieksekusi menggunakan kunci `anon`<br>**Then** database mengembalikan 0 baris (`[]`) atau error permission denied[cite: 1]. |
| **FR-ID-03** | Must | Input `nickname` dan `nama_asli` divalidasi terhadap daftar kata tidak pantas Bahasa Indonesia (di sisi klien dan fungsi RPC server)[cite: 1]. | **Given** siswa memasukkan nickname yang mengandung kata kasar dari daftar blokir<br>**When** siswa menekan tombol "Gabung Sesi"<br>**Then** RPC `join_session` menolak input dengan kode error `PROFANITY_DETECTED` dan meminta siswa mengganti nama panggilan[cite: 1]. |
| **FR-ID-04** | Should | Siswa yang login dengan akun opsional otomatis terisi `nama_asli` dan `nickname` dari profilnya, serta hasil permainannya tersimpan di riwayat akun[cite: 1]. | **Given** siswa telah login ke akun siswa<br>**When** siswa membuka halaman `/join/:code`<br>**Then** kolom identitas sudah terisi otomatis dan attempt yang selesai muncul di halaman `/riwayat` milik siswa[cite: 1]. |
| **FR-ID-05** | Must | Guru dapat mengoreksi `nama_asli` atau `nickname` peserta pada sesi miliknya, dan setiap perubahan dicatat secara otomatis ke tabel `audit_logs`[cite: 1]. | **Given** seorang siswa salah mengetik nama aslinya menjadi `"Dmas Pratama"`<br>**When** guru pemilik sesi mengubah nama tersebut menjadi `"Dimas Pratama"`<br>**Then** tabel `participant_identities` diperbarui dan tabel `audit_logs` mencatat `actor_id`, `payload_before`, `payload_after`, serta timestamp perubahan[cite: 1]. |
| **FR-ID-06** | Must | **Aturan Percobaan Ulang (*Multiple Attempts*) & Re-entry:** Secara default, setiap peserta dibatasi **1 percobaan resmi (*official attempt*)** per sesi untuk penilaian. Jika guru mengaktifkan opsi `izinkan_main_ulang = true`, peserta dapat bermain kembali dan leaderboard menampilkan skor tertinggi (`best_score`). | **Given** sesi memiliki pengaturan default `izinkan_main_ulang = false`<br>**When** siswa yang sudah berstatus `submitted` mencoba memulai attempt baru dengan token yang sama<br>**Then** server menolak pembuatan attempt baru dengan kode `MAX_ATTEMPTS_REACHED` dan mengarahkan siswa ke layar hasil/leaderboard. |
| **FR-ID-07** | Could | Guru dapat mengunggah daftar nama kelas (*Roster CSV*) sehingga siswa cukup memilih namanya dari dropdown dan mengklaimnya sekali per sesi[cite: 1]. | **Given** sesi menggunakan fitur Roster Kelas<br>**When** Siswa A telah mengklaim nama `"Budi Santoso"`<br>**Then** nama `"Budi Santoso"` tidak dapat dipilih lagi oleh peserta lain di sesi yang sama[cite: 1]. |

### M7. Skor, Idempotensi, Leaderboard, dan Ekspor Hasil Guru

| ID | Prio | Requirement | Acceptance Criteria (Gherkin) |
|---|---|---|---|
| **FR-SCO-01** | Must | Seluruh perhitungan skor dilakukan di server dan setiap RPC pengiriman jawaban/attempt **wajib** menyertakan `idempotency_key (UUID)` yang disimpan di tabel `idempotency_keys` (TTL 24 jam) untuk mencegah duplikasi skor saat retry jaringan[cite: 1]. | **Given** koneksi 4G siswa terputus sesaat ketika mengirim `submit_attempt` dengan `idempotency_key = 'uuid-123'`<br>**When** mekanisme auto-retry klien mengirim ulang payload yang sama 3 kali ke server<br>**Then** server hanya memproses perhitungan skor 1 kali dan mengembalikan respons JSON yang identik untuk ke-3 request tanpa membuat record attempt ganda[cite: 1]. |
| **FR-SCO-02** | Must | Setiap attempt menyimpan `skor_mentah`, `max_score`, `score_percent` (0–100), `duration_ms`, `verification_level`, dan timestamp penyelesaian[cite: 1]. | **Given** siswa menyelesaikan kuis 10 soal (tanpa timer, `max_score = 1000`) dengan 8 jawaban benar (`skor_mentah = 800`)<br>**When** attempt disimpan<br>**Then** database mencatat `skor_mentah = 800`, `max_score = 1000`, dan `score_percent = 80.00`[cite: 1]. |
| **FR-SCO-03** | Must | **Leaderboard per sesi** hanya dapat diakses melalui RPC `get_leaderboard(session_id, participant_token)` (`SECURITY DEFINER`), diurutkan berdasarkan `best_score DESC, best_duration_ms ASC`, serta hanya mengembalikan `rank, nickname, best_score, best_duration_ms, is_current_player`[cite: 1]. | **Given** Siswa A (`skor 800, durasi 45.000 ms`) dan Siswa B (`skor 800, durasi 38.000 ms`) telah menyelesaikan sesi<br>**When** klien memanggil RPC `get_leaderboard`<br>**Then** Siswa B berada di peringkat di atas Siswa A, dan respons JSON sama sekali tidak memuat kolom `nama_asli`[cite: 1]. |
| **FR-SCO-04** | Must | Guru melihat tabel hasil lengkap per sesi yang memuat: `nama_asli`, `nickname`, `skor_mentah`, `score_percent` (nilai 0–100), `durasi`, badge `verification_level` (*Penuh* vs *Sebagian*), jumlah bobot flag integritas, dan status attempt[cite: 1]. | **Given** guru membuka tab Hasil pada halaman detail sesi<br>**When** tabel hasil dimuat<br>**Then** guru dapat melihat seluruh peserta beserta nilai skala 0–100 dan mengurutkan tabel berdasarkan nama, skor, atau jumlah flag integritas[cite: 1]. |
| **FR-SCO-05** | Must | Guru dapat mengekspor hasil sesi ke file CSV yang diawali karakter **UTF-8 BOM (`\uFEFF`)**, menggunakan pemisah titik koma (`;`), dan melakukan **sanitasi anti-CSV Formula Injection**[cite: 1]. | **Given** seorang siswa memasukkan nama asli `"=1+1"` atau `"@SUM(A1:A2)"`<br>**When** guru mengekspor hasil sesi ke CSV dan membukanya di Microsoft Excel Windows Indonesia<br>**Then** sel nama tersebut diawali tanda petik tunggal (`'=1+1`) sehingga tidak dieksekusi sebagai formula oleh Excel, dan seluruh kolom terpisah otomatis dengan rapi[cite: 1]. |
| **FR-SCO-06** | Should | Sistem menyajikan **Laporan Akurasi per Soal** (persentase menjawab benar, distribusi opsi pengecoh yang dipilih, dan rata-rata waktu jawab) berdasarkan tabel `attempt_answers` dan `sessions.content_snapshot`[cite: 1]. | **Given** 30 siswa telah menyelesaikan sesi Kuis Pilihan Ganda<br>**When** guru membuka tab Analisis Soal<br>**Then** sistem menampilkan daftar soal yang diurutkan dari persentase benar terendah (soal tersulit) hingga tertinggi[cite: 1]. |
| **FR-SCO-07** | Should | Guru dapat menghapus/mengarsipkan entri attempt atau peserta yang tidak valid (misal percobaan duplikat) dari tabel hasil dan leaderboard[cite: 1]. | **Given** guru menghapus sebuah entri peserta dari tabel hasil<br>**When** siswa di kelas memuat ulang leaderboard<br>**Then** entri tersebut tidak lagi muncul di leaderboard maupun perhitungan rata-rata kelas[cite: 1]. |
| **FR-SCO-08** | Must | Dashboard guru menampilkan badge tingkat verifikasi skor secara transparan: `"Terverifikasi Penuh (Server)"` untuk Kuis Pilihan Ganda, dan `"Terverifikasi Sebagian (Log Aksi)"` untuk Matching Pairs, Group Sort, dan Whack-a-Mole[cite: 1]. | **Given** guru meninjau hasil sesi Whack-a-Mole<br>**When** halaman hasil ditampilkan<br>**Then** muncul badge `"Terverifikasi Sebagian"` beserta tooltip penjelasan batas kepercayaan game aksi[cite: 1]. |

### M8. Mode Integritas Adaptif (Anti-Curang & Perlindungan False Positive)

#### 7.8.1 Prinsip & Taksonomi Pembobotan Pelanggaran (Master Blueprint #5)
Web browser tidak dapat mengunci perangkat siswa sepenuhnya[cite: 1]. Untuk mencegah siswa dihukum secara tidak adil akibat notifikasi WhatsApp, panggilan masuk, keterbatasan iOS Safari, atau jeda sinyal 4G:
1. **Default Sistem:** **Mode Standar** adalah level default saat guru membuat sesi baru. **Mode Ketat** merupakan opsi manual (*opt-in*) yang dipilih guru jika diinginkan[cite: 1].
2. **Taksonomi Kejadian & Bobot Pelanggaran:**

| Jenis Kejadian (`event_type`) | Kategori | Bobot | Deteksi Teknis di Klien/Server | Aksi Sistem pada Mode Standar | Aksi Sistem pada Mode Ketat |
|---|---|---|---|---|---|
| `tab_tersembunyi` (> 3 detik kontinu) | **Keras** | **1** | `visibilitychange (hidden)` bertahan > 3.000 ms | Catat flag, tampilkan banner peringatan | Catat flag, tambah bobot `+1`, beri peringatan[cite: 1] |
| `keluar_fullscreen` (Android / Desktop) | **Keras** | **1** | `fullscreenchange` (bukan saat submit selesai) | Tidak diwajibkan | Catat flag, tambah bobot `+1`, minta masuk fullscreen kembali[cite: 1] |
| `multi_tab` (Buka >= 2 tab sesi sama) | **Keras** | **2** | `BroadcastChannel` + lock `localStorage` | Tampilkan modal blokir di tab kedua | Catat flag, tambah bobot `+2`, blokir tab kedua[cite: 1] |
| `reaksi_tak_wajar` (< 250 ms / durasi mustahil) | **Keras** | **2** | Validasi timestamp di RPC server | Catat flag & badge `"Perlu Ditinjau"` | Catat flag, tambah bobot `+2`, badge `"Perlu Ditinjau"` |
| `dugaan_spoofing` (Anomali fokus/waktu) | **Keras** | **1** | Ketidakcocokan timer klien vs delta server | Catat flag untuk ditinjau guru | Catat flag, tambah bobot `+1`[cite: 1] |
| `fokus_hilang_singkat` (< 3 detik) | **Lunak** | **0** | `window.onblur` < 3.000 ms (notifikasi/popup baterai) | Dicatat di log sebagai info, **bobot 0** | Dicatat di log, **bobot 0** (tidak memicu auto-submit) |
| `koneksi_terputus` (< 2 menit) | **Lunak** | **0** | Event `offline` / gagal fetch sementara | Tunggu sambung ulang, **bobot 0** | Tunggu sambung ulang, **bobot 0** |
| `no_fullscreen` (Safari iOS / iPadOS) | **Info Kapabilitas** | **0** | `!document.documentElement.requestFullscreen` | Abaikan | Lewati syarat fullscreen tanpa penalti, beri badge `"Ketat terbatas (iOS)"`[cite: 1] |
| `lingkungan_terbatas` (WhatsApp IAB) | **Info Kapabilitas** | **0** | Heuristik User-Agent WhatsApp / WebView | Tampilkan arahan buka Chrome/Safari | Nonaktifkan penalti blur/fullscreen otomatis, beri badge `"IAB"` |

3. **Aturan Auto-Submit pada Mode Ketat:** Auto-submit paksa hanya dieksekusi apabila **total akumulasi bobot pelanggaran keras mencapai >= 5** DAN siswa telah menerima minimal **1 kali modal peringatan resmi (*grace warning*)** di layar[cite: 1].
4. **Pengiriman Log Integritas Hemat Kuota:** Klien **tidak** mengirim *continuous heartbeat* setiap 10 detik ke Edge Function (untuk menghemat kuota bulanan). Seluruh kejadian integritas dikumpulkan di memori/storage klien dan dikirim secara *event-driven batching* bersama RPC `submit_answer` atau `submit_attempt`.

| ID | Prio | Requirement | Acceptance Criteria (Gherkin) |
|---|---|---|---|
| **FR-INT-01** | Must | Guru dapat memilih level Mode Integritas per sesi: **Off**, **Standar** (default sistem), atau **Ketat**[cite: 1]. | **Given** guru membuka form pembuatan sesi baru<br>**When** form ditampilkan<br>**Then** pilihan Mode Integritas secara default berada pada posisi `Standar`[cite: 1]. |
| **FR-INT-02** | Must | Sistem membedakan kejadian pelanggaran **Lunak** (bobot 0, seperti blur notifikasi < 3 detik) dan **Keras** (bobot 1–2, seperti pindah tab > 3 detik atau multi-tab) sesuai tabel taksonomi[cite: 1]. | **Given** siswa sedang bermain pada sesi Mode Standar atau Mode Ketat<br>**When** muncul notifikasi WhatsApp yang membuat jendela kehilangan fokus selama 1,5 detik (< 3 detik)<br>**Then** counter bobot pelanggaran keras siswa tetap `0` dan siswa tidak di-auto-submit[cite: 1]. |
| **FR-INT-03** | Should | Pada Mode Ketat, auto-submit hanya terpicu jika akumulasi bobot pelanggaran keras >= 5 setelah siswa menerima minimal 1 kali *grace warning*[cite: 1]. | **Given** siswa bermain di sesi Mode Ketat dan telah menerima 1 *grace warning*<br>**When** total bobot pelanggaran keras siswa mencapai 5<br>**Then** sistem menghentikan permainan, mengirim skor saat itu dengan status `auto_submitted`, dan menampilkan alasan penghentian[cite: 1]. |
| **FR-INT-04** | Must | Pada perangkat iPhone/iOS Safari yang tidak mendukung Fullscreen API pada elemen non-video, sistem otomatis melewati kewajiban fullscreen tanpa penalti dan menyematkan flag kapabilitas `no_fullscreen`[cite: 1]. | **Given** siswa menggunakan Safari di iPhone pada sesi Mode Ketat<br>**When** siswa memulai permainan<br>**Then** siswa dapat langsung bermain tanpa diblokir oleh error Fullscreen API, dan di tabel hasil guru tampil badge info `"Ketat terbatas (iOS)"`[cite: 1]. |
| **FR-INT-05** | Must | Guru dapat meninjau rincian riwayat kejadian integritas per siswa dan memegang keputusan akhir (tidak ada diskualifikasi/nilai nol otomatis dari sistem)[cite: 1]. | **Given** seorang siswa memiliki 3 flag `tab_tersembunyi`<br>**When** guru mengklik badge flag pada baris nama siswa tersebut<br>**Then** modal menampilkan rincian jenis kejadian, durasi, dan waktu kejadian, sementara skor asli siswa tetap tersimpan utuh[cite: 1]. |
| **FR-INT-06** | Must | Sebelum permainan dimulai pada sesi Mode Standar atau Ketat, siswa wajib membaca dan menyetujui layar pemberitahuan mengenai apa yang dipantau oleh sistem[cite: 1]. | **Given** sesi mengaktifkan Mode Standar<br>**When** siswa selesai mengisi identitas dan menekan lanjut<br>**Then** tampil pemberitahuan jelas bahwa perpindahan tab akan dicatat untuk guru, dan permainan baru dimulai setelah siswa menekan `"Mengerti & Mulai"`[cite: 1]. |
| **FR-INT-07** | Must | Sistem dilarang meminta izin atau mengakses rekaman layar, kamera, maupun mikrofon perangkat siswa[cite: 1]. | **Given** siswa bermain di Mode Ketat sekalipun<br>**When** permainan berlangsung dari awal hingga akhir<br>**Then** browser tidak pernah memunculkan prompt izin `navigator.mediaDevices.getUserMedia` atau `getDisplayMedia`[cite: 1]. |

---

## 8. Alur Pengguna (End-to-End Flows)

*Rincian tata letak visual dan komponen mengacu ke `DESIGN.md`[cite: 1].*

**A. Guru membuat aktivitas dan membuka sesi (Target <= 5 Menit)**
1. Guru mendaftar atau login ke dashboard[cite: 1].
2. Guru membuat aktivitas baru dan memilih jenis konten (`qa`, `pairs`, atau `groups`)[cite: 1].
3. Guru mengisi item secara manual **atau** mengimpor via teks/CSV (unduh template ber-BOM, tempel/unggah, tinjau tabel pratinjau validasi, simpan)[cite: 1].
4. Guru menambahkan gambar opsional (otomatis dikompresi klien menjadi WebP <= 80 KB) dan mengubah status aktivitas menjadi `siap`[cite: 1].
5. Guru menekan "Buka Sesi": memilih jenis game yang kompatibel, meninjau pengaturan sesi (default Mode Integritas = **Standar**, opsi wajib nama asli/inisial), lalu sistem membuat **Immutable Session Snapshot** (`content_snapshot`)[cite: 1].
6. Guru membagikan tautan, kode 6 karakter, atau menampilkan QR Code ke kelas[cite: 1].

**B. Siswa tamu bermain dari HP (Target <= 60 Detik sejak halaman terbuka)**
1. Siswa mengetuk tautan dari grup WhatsApp, memindai QR, atau mengetik kode 6 karakter[cite: 1].
2. **Deteksi IAB:** Jika tautan terbuka di *WhatsApp In-App Browser*, layar menampilkan tombol salin link cepat dan arahan membuka di Chrome/Safari.
3. Siswa membaca pemberitahuan privasi singkat (UU PDP) dan mengisi `nama_asli` (atau inisial sesuai instruksi guru) serta `nickname`[cite: 1]. Sistem memanggil RPC `join_session` dan menyimpan `participant_token` di `sessionStorage`.
4. Jika Mode Integritas aktif, siswa menyetujui pemberitahuan pemantauan tab[cite: 1].
5. Siswa memainkan game hingga selesai (jawaban/skor dikirim dengan `idempotency_key`)[cite: 1].
6. Siswa melihat ringkasan skor pribadi dan posisi dirinya di Leaderboard sesi (`nickname` saja)[cite: 1].

**C. Siswa dengan akun opsional**
Sama seperti alur B, namun identitas terisi otomatis dari profil akun dan hasil permainan tersimpan ke halaman riwayat pribadi siswa[cite: 1].

**D. Guru meninjau hasil dan mengekspor nilai**
1. Guru memantau tabel hasil sesi secara langsung (`nama_asli`, `nickname`, `skor_mentah`, nilai rapor `score_percent` 0–100%, durasi, badge verifikasi, dan bobot flag integritas)[cite: 1].
2. Guru memeriksa tab **Laporan Akurasi per Soal** untuk membahas soal yang paling banyak dijawab salah oleh kelas[cite: 1].
3. Guru mengoreksi typo nama siswa bila diperlukan (tercatat di `audit_logs`)[cite: 1].
4. Guru mengekspor hasil ke file CSV (UTF-8 BOM, pemisah `;`, aman dari formula injection) untuk langsung dibuka di Microsoft Excel[cite: 1].
5. Guru menutup sesi (`closed` -> memberi grace period 10 menit bagi siswa yang masih bermain) atau mengakhiri sesi (`ended`)[cite: 1].

---

## 9. Model Data Relasional, Kontrak DDL, dan Taksonomi Error RPC

Bagian ini memperbaiki defisit model data awal dengan menambahkan pemisahan identitas privasi, snapshot sesi, tabel jawaban per soal, log audit, idempotensi, dan telemetri[cite: 1].

### 9.1 Katalog Entitas Inti Database (PostgreSQL Supabase)

| Entitas (Tabel) | Kolom Utama | Kebijakan Akses & Catatan Arsitektur |
|---|---|---|
| `profiles`[cite: 1] | `id (UUID PK), nama, role ('guru'\|'siswa'\|'admin'), created_at` | Satu baris per akun Supabase Auth[cite: 1]. Perubahan `role` dikunci dari klien[cite: 1]. |
| `activities`[cite: 1] | `id (UUID PK), teacher_id, judul, deskripsi, jenis_konten, konten (JSONB), pengaturan (JSONB), content_schema_version (SMALLINT), status ('draft'\|'siap'), deleted_at (TIMESTAMPTZ)` | Menggunakan **Soft Delete** (`deleted_at`) agar penghapusan aktivitas oleh guru tidak pernah memutus foreign key riwayat sesi[cite: 1]. |
| `assets`[cite: 1] | `id (UUID PK), activity_id, storage_path, ukuran_bytes, mime_type` | Metadata file gambar WebP di Supabase Storage[cite: 1]. |
| `sessions`[cite: 1] | `id (UUID PK), activity_id, teacher_id, kode (VARCHAR 6), game_type, status ('open'\|'closed'\|'ended'), content_snapshot (JSONB), content_schema_version (SMALLINT), pengaturan (JSONB), integrity_level ('off'\|'standar'\|'ketat'), opened_at, closed_at, expires_at` | `content_snapshot` menyimpan *deep-copy* soal dan kunci jawaban saat sesi dibuat[cite: 1]. Gameplay dan analitik membaca dari kolom ini. |
| `participants`[cite: 1] | `id (UUID PK), session_id, user_id (NULLABLE), nickname, participant_token_hash, capability_flags (TEXT[]), joined_at` | **Tabel Identitas Publik.** Direct `SELECT` dari role `anon` tetap diblokir; hanya diakses via RPC `get_leaderboard`[cite: 1]. |
| `participant_identities` | `participant_id (UUID PK FK), session_id, nama_asli, consent_accepted_at` | **Tabel Identitas Privat (Isolasi UU PDP).** RLS mengizinkan `SELECT/UPDATE` **hanya** untuk guru pemilik sesi (`teacher_id = auth.uid()`). |
| `attempts`[cite: 1] | `id (UUID PK), participant_id, session_id, status ('in_progress'\|'submitted'\|'auto_submitted'\|'abandoned'\|'expired'), skor_mentah, max_score, score_percent (NUMERIC 5,2), duration_ms, verification_level ('verified_full'\|'verified_partial'), penalty_weight_total (INT), started_at, finished_at` | Menyimpan nilai mentah sekaligus nilai konversi skala 0–100 (`score_percent`) untuk buku nilai guru[cite: 1]. |
| `attempt_answers` | `id (UUID PK), attempt_id, item_ref, jawaban_diberikan (JSONB), is_correct (BOOLEAN), poin (INT), server_started_at, server_answered_at, duration_ms` | Mencatat jawaban per item soal untuk menghitung bonus kecepatan otoritatif Kuis dan menyusun **Laporan Akurasi per Soal (`FR-SCO-06`)**[cite: 1]. |
| `integrity_events`[cite: 1] | `id (UUID PK), attempt_id, jenis, kategori ('keras'\|'lunak'\|'info'), bobot (SMALLINT), metadata (JSONB), occurred_at` | Menyimpan rincian kejadian integritas beserta bobotnya[cite: 1]. |
| `audit_logs` | `id (UUID PK), actor_id, aksi, entitas, entitas_id, payload_before (JSONB), payload_after (JSONB), created_at` | Mencatat riwayat koreksi nama peserta oleh guru (`FR-ID-05`) dan aksi moderasi hasil[cite: 1]. |
| `idempotency_keys` | `key (UUID PK), participant_id, rpc_name, response (JSONB), created_at, expires_at` | Menyimpan respons RPC submit selama 24 jam agar retry otomatis (`NFR-04`) bersifat idempoten. |
| `analytics_events` | `id (UUID PK), event_name, session_id, participant_id, ts_server, metadata (JSONB)` | Mencatat telemetri pengukuran KPI-02, KPI-03, KPI-04, KPI-05, dan KPI-12. |

### 9.2 Spesifikasi DDL Inti (Siap Migrasi Sprint 1)

```sql
-- Pemisahan Identitas Publik & Privat Peserta (Solusi P0-01)
CREATE TABLE IF NOT EXISTS participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    nickname VARCHAR(24) NOT NULL,
    participant_token_hash TEXT NOT NULL,
    capability_flags TEXT[] NOT NULL DEFAULT '{}',
    joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (session_id, nickname)
);

CREATE TABLE IF NOT EXISTS participant_identities (
    participant_id UUID PRIMARY KEY REFERENCES participants(id) ON DELETE CASCADE,
    session_id UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
    nama_asli VARCHAR(60) NOT NULL,
    consent_accepted_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Snapshot Konten Sesi, Kedaluwarsa, & Soft Delete Aktivitas (Solusi P0-03 & P0-11)
ALTER TABLE activities ADD COLUMN IF NOT EXISTS content_schema_version SMALLINT NOT NULL DEFAULT 1;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ NULL;

ALTER TABLE sessions ADD COLUMN IF NOT EXISTS content_snapshot JSONB NOT NULL DEFAULT '{}';
ALTER TABLE sessions ADD COLUMN IF NOT EXISTS content_schema_version SMALLINT NOT NULL DEFAULT 1;
ALTER TABLE sessions ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ NULL;

-- Detail Jawaban per Soal (Solusi FR-SCO-06 & Validasi Server Kuis)
CREATE TABLE IF NOT EXISTS attempt_answers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    attempt_id UUID NOT NULL REFERENCES attempts(id) ON DELETE CASCADE,
    item_ref TEXT NOT NULL,
    jawaban_diberikan JSONB,
    is_correct BOOLEAN,
    poin INT NOT NULL DEFAULT 0,
    server_started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    server_answered_at TIMESTAMPTZ,
    duration_ms INT
);

-- Audit Log & Idempotensi Submit (Solusi FR-ID-05 & P0-04)
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    aksi TEXT NOT NULL,
    entitas TEXT NOT NULL,
    entitas_id UUID NOT NULL,
    payload_before JSONB,
    payload_after JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS idempotency_keys (
    key UUID PRIMARY KEY,
    participant_id UUID NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
    rpc_name TEXT NOT NULL,
    response JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '24 hours')
);

-- Telemetri Pengukuran KPI (Solusi P0-08)
CREATE TABLE IF NOT EXISTS analytics_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_name TEXT NOT NULL,
    session_id UUID REFERENCES sessions(id) ON DELETE CASCADE,
    participant_id UUID REFERENCES participants(id) ON DELETE SET NULL,
    ts_server TIMESTAMPTZ NOT NULL DEFAULT now(),
    metadata JSONB NOT NULL DEFAULT '{}'
);
```

### 9.3 Standarisasi Taksonomi Kode Error RPC (Solusi P2-06)
Seluruh fungsi RPC mengembalikan struktur error JSON terstandarisasi `{ error_code, message_id }` agar Frontend menampilkan microcopy Bahasa Indonesia yang ramah pengguna (tidak pernah menampilkan error mentah SQL):
- `SESSION_NOT_FOUND`: Kode sesi tidak ditemukan.
- `SESSION_CLOSED`: Sesi telah ditutup oleh guru untuk peserta baru.
- `SESSION_ENDED`: Sesi telah berakhir sepenuhnya (melewati batas waktu / grace period).
- `INVALID_PARTICIPANT_TOKEN`: Token sesi siswa tidak valid atau kedaluwarsa.
- `ATTEMPT_ALREADY_SUBMITTED`: Jawaban untuk percobaan ini sudah pernah dikirim sebelumnya.
- `MAX_ATTEMPTS_REACHED`: Siswa telah menggunakan jatah bermain pada sesi ini.
- `PROFANITY_DETECTED`: Nama atau nickname mengandung kata yang tidak diizinkan.
- `RATE_LIMIT_EXCEEDED`: Terlalu banyak permintaan dalam waktu singkat dari perangkat ini; silakan tunggu beberapa detik.

---

## 10. Arsitektur, Tech Stack, dan Mitigasi Batas Kuota Gratis

### 10.1 Arsitektur Ringkas
Frontend berupa Single Page Application (SPA) statis di **Vercel Hobby**, berkomunikasi dengan **Supabase Free** menggunakan `supabase-js`[cite: 1]. Seluruh operasi kritis pada jalur cepat (*hot path*: join sesi, ambil soal, submit jawaban per soal, submit attempt akhir, dan ambil leaderboard) wajib diimplementasikan sebagai **PostgreSQL Stored Procedures / RPC (`SECURITY DEFINER`)**, bukan Supabase Edge Functions, untuk mengeliminasi *cold-start latency* dan menjaga kuota bulanan[cite: 1].

### 10.2 Tech Stack Final

| Lapisan | Pilihan Teknologi | Catatan Arsitektural |
|---|---|---|
| **Frontend**[cite: 1] | React 18+, TypeScript, Vite, Tailwind CSS, shadcn/ui[cite: 1] | Ukuran bundle JS utama (*initial entry*) dibatasi <= 180 KB gzipped[cite: 1]. |
| **Animasi**[cite: 1] | **Motion for React** + CSS Hardware-Accelerated Transforms[cite: 1] | GSAP dan Lenis dihapus[cite: 1]. Objek Whack-a-Mole wajib menggunakan `transform: translate3d()` dan `will-change: transform` untuk menjaga 50 fps di HP RAM <= 4 GB. |
| **Database & Auth**[cite: 1] | Supabase: PostgreSQL 15+, Supabase Auth (Guru & Siswa Akun), Storage, RLS[cite: 1] | Siswa tamu menggunakan *Custom Participant Token* di tabel `participants` (bukan Supabase Anonymous Auth). |
| **Logika Server**[cite: 1] | **PostgreSQL RPC (`PL/pgSQL`)** + `pg_cron`[cite: 1] | Seluruh validasi skor, rate limit per sesi/token, keep-alive database, dan pembersihan retensi 90 hari berjalan di dalam PostgreSQL. |
| **Hosting**[cite: 1] | Vercel Hobby ( terhubung ke GitHub Public Repository)[cite: 1] | Repositori dibuat **Public** sejak Hari 1 agar ketiga anggota tim dapat melakukan deployment tanpa terblokir aturan kolaborator Vercel Hobby[cite: 1]. |
| **Library Pendukung**[cite: 1] | Papa Parse (CSV), Zod (validasi skema), `qrcode.react` (QR klien), `browser-image-compression` (WebP klien)[cite: 1] | `dnd-kit` bersifat opsional (Could) karena interaksi utama Group Sort adalah *tap-to-place*[cite: 1]. |
| **Pengujian & QA**[cite: 1] | Vitest (unit test rumus skor & parser CSV), Playwright (uji skenario Gherkin), uji fisik di HP referensi[cite: 1] | Uji beban konkuren 40 peserta disimulasikan melalui skrip lokal terhadap environment staging/lokal[cite: 1]. |

### 10.3 Komponen yang Dihapus dari Rencana Awal (Keputusan Ditutup: `OD-07`)
Backend terpisah (Go + Gin + REST API), Caddy/Nginx, Redis, dan WebSocket dihapus secara permanen dari arsitektur MVP karena seluruh kebutuhannya telah ditangani secara native dan gratis oleh PostgreSQL RPC serta Vercel CDN[cite: 1].

### 10.4 Mitigasi Kuota Layanan Gratis (Supabase Free & Vercel Hobby)

| Batas Kuota Gratis | Skenario Risiko Habis Kuota | Mekanisme Mitigasi Teknis Wajib di Brainwall |
|---|---|---|
| **Supabase Anon Sign-In: 30 req/jam per IP** | 40 siswa dalam 1 Wi-Fi NAT sekolah masuk bersamaan dan terblokir di menit pertama. | **Dihapus dari alur tamu.** Digantikan RPC `join_session` dengan *Custom Participant Token* yang mampu menangani > 500 join/menit dari 1 IP yang sama. |
| **Supabase Bandwidth Egress: 5 GB / bulan**[cite: 1] | 40 siswa x 10 soal bergambar @ 200 KB = 80 MB/sesi (kuota habis dalam ~62 sesi). | Kompresi gambar wajib di browser guru menggunakan `browser-image-compression` ke format **WebP <= 80 KB** (dimensi maks 900 px), `Cache-Control: public, max-age=31536000, immutable`, dan `loading="lazy"`[cite: 1]. |
| **Supabase Edge Functions: 500.000 invokasi / bulan** | Heartbeat anti-cheat setiap 10 detik untuk 40 siswa menguras 4.800 invokasi per sesi. | **Hapus continuous heartbeat.** Log integritas dikumpulkan di klien dan dikirim sekaligus via **Postgres RPC** saat submit jawaban/attempt (0 invokasi Edge Function). |
| **Supabase Inactivity Pause: Pause setelah 7 hari idle**[cite: 1] | Database mati saat hari demo atau setelah libur sekolah[cite: 1]. | Pasang job terjadwal internal **`pg_cron`** setiap 12 jam (ditambah GitHub Actions cron ringan setiap 3 hari ke endpoint health-check RPC) serta pembersihan otomatis `idempotency_keys` > 24 jam dan data sesi > 90 hari[cite: 1]. |
| **Manajemen Lingkungan & Migrasi Skema** | Konflik perubahan tabel antar 3 anggota tim di Supabase Free (maks 2 project). | Gunakan 1 project Supabase untuk `staging/dev` dan 1 project untuk `production`. Seluruh perubahan DDL wajib melalui folder `supabase/migrations/` di Git di bawah kendali 1 *Database Migration Owner* (anggota BE). |

---

## 11. Requirement Non-Fungsional (Dengan Parameter Terukur)

| ID | Kategori | Spesifikasi Requirement Terukur |
|---|---|---|
| **NFR-01** | Kompatibilitas & Layar[cite: 1] | Mendukung penuh Chrome Android dan Safari iOS (2 versi utama terakhir), Chrome/Edge/Firefox desktop, serta mendeteksi *WhatsApp In-App Browser (IAB)*[cite: 1]. Tata letak wajib bebas *horizontal scroll* pada lebar viewport minimal **360 px**[cite: 1]. |
| **NFR-02** | Performa & Ukuran Bundle[cite: 1] | Pada perangkat referensi (HP Android RAM <= 4 GB, jaringan 4G): P75 LCP halaman gabung **<= 3,0 detik** (KPI-04) dan P95 frame interval game aksi **<= 22 ms / 45–50 fps** (KPI-05)[cite: 1]. Ukuran bundle JS awal <= 180 KB gzipped dengan *code-splitting* per modul game[cite: 1]. |
| **NFR-03** | Kapasitas Konkurensi[cite: 1] | Mendukung minimal **40 peserta aktif bersamaan** dalam satu sesi dari 1 IP publik Wi-Fi sekolah yang sama dengan waktu respons P95 RPC `join_session` dan `submit_answer` <= 800 ms serta 0 error HTTP 5xx (KPI-06)[cite: 1]. |
| **NFR-04** | Ketahanan Jaringan & Idempotensi[cite: 1] | Kegagalan pengiriman jawaban/skor akibat koneksi terputus sementara otomatis dicoba ulang (*exponential backoff*: 1 dtk, 2 dtk, 4 dtk) hingga 3 kali menggunakan `idempotency_key` yang sama, dan disimpan sementara di `sessionStorage` agar tidak hilang saat refresh[cite: 1]. |
| **NFR-05** | Ketersediaan (*Availability*)[cite: 1] | Berjalan dengan model *best effort* di atas layanan gratis, dilengkapi job `pg_cron` keep-alive otomatis dan skrip pemulihan cepat < 5 menit sebelum jadwal demo/pilot[cite: 1]. |
| **NFR-06** | Aksesibilitas & Pengecualian WCAG[cite: 1] | Antarmuka manajemen guru, alur gabung siswa, Kuis Pilihan Ganda (tanpa timer), dan Group Sort (*tap-to-place*) mematuhi **WCAG 2.1 Level AA** (rasio kontras teks >= 4.5:1, target sentuh >= 44x44 px, navigasi fokus keyboard)[cite: 1]. **Deklarasi Pengecualian Tertulis:** Game berbasis refleks dan batas waktu ketat (*Whack-a-Mole* dan *Kuis Berwaktu*) dikecualikan secara eksplisit dari *WCAG SC 2.2.1 (Timing Adjustable)* karena waktu reaksi merupakan mekanik inti evaluasi permainan. |
| **NFR-07** | Bahasa & Terminologi[cite: 1] | Seluruh teks antarmuka, pesan validasi, dan kode error menggunakan **Bahasa Indonesia** yang ramah siswa SMP dan guru[cite: 1]. Istilah teknis diseragamkan sesuai Glosarium (§20)[cite: 1]. |
| **NFR-08** | Pemeliharaan & Modularitas[cite: 1] | Setiap game diisolasi dalam modul direktori mandiri (`src/games/quiz`, `matching`, `groupsort`, `whackamole`) yang mengimplementasikan interface TypeScript `GameEngineProps` yang seragam[cite: 1]. |
| **NFR-09** | Observabilitas & Telemetri[cite: 1] | Error RPC dicatat dengan kode taksonomi standar (§9.3) dan metrik performa/alur pengguna dicatat ke tabel `analytics_events` untuk pembuktian KPI saat sidang[cite: 1]. |
| **NFR-10** | Backup, Migrasi & Rollback[cite: 1] | Skema database dikelola via file SQL bernomor urut di `supabase/migrations/` (dilengkapi skrip `down/rollback`). Ekspor dump data (`pg_dump`) dilakukan secara berkala sebelum dan sesudah uji pilot kelas[cite: 1]. |

---

## 12. Keamanan, Privasi, dan Kepatuhan Hukum (UU PDP No. 27/2022)

### 12.1 Kerangka Hukum Pelindungan Data Pribadi Anak (Solusi P0-07)
Karena target pengguna utama mencakup siswa SMP (usia < 18 tahun), sistem wajib mematuhi **UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP)** khususnya Pasal 25 mengenai data pribadi anak:
1. **Kedudukan Hukum:** Pihak **Sekolah / Guru** bertindak sebagai **Pengendali Data Pribadi (*Data Controller*)** yang menentukan tujuan penilaian kelas, sedangkan **Tim Pengembang Brainwall** bertindak sebagai **Pemroses Data Pribadi (*Data Processor*)** yang menyediakan infrastruktur teknis atas instruksi guru.
2. **Persetujuan Tertulis Pilot & Opsi Inisial:** Sebelum uji coba pilot kelas dilaksanakan, tim menyerahkan **Lembar Persetujuan Pemrosesan Data Uji Coba (1 Halaman)** untuk ditandatangani oleh Guru Pembimbing / Kepala Sekolah mewakili wali siswa. Apabila sekolah belum mengizinkan pengumpulan nama lengkap, guru dapat mematikan toggle `wajib_nama_asli` pada sesi atau menginstruksikan siswa mengisi **Inisial + Nomor Absen** (misal: `DP - 12`) pada kolom nama.

### 12.2 Tabel Requirement Keamanan & Privasi

| ID | Prio | Requirement | Acceptance Criteria (Gherkin) |
|---|---|---|---|
| **FR-SEC-01** | Must | **Row Level Security (RLS) aktif secara ketat di seluruh tabel.** Tabel `participant_identities` hanya boleh dibaca oleh guru pemilik sesi; tabel `participants` dan `attempts` tidak boleh di-`SELECT` langsung oleh role `anon`[cite: 1]. | **Given** klien menggunakan `VITE_SUPABASE_ANON_KEY`<br>**When** klien mengeksekusi query langsung `SELECT * FROM participant_identities` atau `SELECT * FROM attempts`<br>**Then** PostgreSQL RLS memblokir akses dan mengembalikan 0 baris[cite: 1]. |
| **FR-SEC-02** | Must | Hanya kunci publik (`VITE_SUPABASE_ANON_KEY`) yang berada di kode frontend; kunci rahasia (`SUPABASE_SERVICE_ROLE_KEY`) dilarang keras berada di repositori Git atau bundle klien[cite: 1]. | **Given** repositori GitHub bersifat Public<br>**When** pemindaian *secret scanning* dan inspeksi bundle hasil `vite build` dijalankan<br>**Then** tidak ditemukan string `service_role` atau kredensial rahasia apa pun[cite: 1]. |
| **FR-SEC-03** | Must | Seluruh input teks dari guru maupun siswa disanitasi dari celah XSS (HTML escaping di React) dan disanitasi dari **CSV Formula Injection** saat diekspor ke CSV[cite: 1]. | **Given** peserta memasukkan nickname `<script>alert(1)</script>` atau nama asli `=cmd\|'/C calc'!A0`<br>**When** data dirender di layar guru dan diekspor ke CSV<br>**Then** skrip tidak dieksekusi di browser dan di file CSV nilai tersebut diawali tanda petik tunggal (`'=cmd...`)[cite: 1]. |
| **FR-SEC-04** | Must | **Rate Limiting Berbasis Konteks Sesi/Token (Aman untuk NAT Wi-Fi Sekolah):** Pembatasan laju *tidak* menggunakan IP address semata, melainkan menggunakan kombinasi `(session_code, client_fingerprint)` untuk join (maks 10 percobaan/menit per perangkat) dan `(participant_token)` untuk submit jawaban (maks 60 req/menit per peserta)[cite: 1]. | **Given** 40 siswa menggunakan 1 IP publik Wi-Fi sekolah yang sama<br>**When** 39 siswa bermain normal sementara 1 siswa nakal mengirim spam 100 request `submit_answer` dalam 10 detik<br>**Then** hanya `participant_token` milik 1 siswa nakal tersebut yang ditolak dengan `RATE_LIMIT_EXCEEDED`, sedangkan 39 siswa lainnya tetap bermain lancar tanpa gangguan[cite: 1]. |
| **FR-SEC-05** | Must | Unggahan gambar divalidasi hanya menerima tipe MIME `image/jpeg`, `image/png`, atau `image/webp`, wajib melewati kompresi klien menjadi WebP <= 80 KB (batas tolak server absolut 200 KB per file), dan maksimal 20 gambar per aktivitas[cite: 1]. | **Given** pengguna mencoba mengunggah file `.svg` (risiko XSS) atau file gambar 500 KB langsung ke bucket storage<br>**When** kebijakan RLS Storage Supabase memeriksa file tersebut<br>**Then** unggahan ditolak oleh server karena melanggar kebijakan tipe MIME dan batas ukuran bytes[cite: 1]. |
| **FR-SEC-06** | Must | **Retensi Data Otomatis (UU PDP):** Data sesi, `participant_identities` (`nama_asli`), dan `attempts` dihapus secara otomatis setelah **90 hari** melalui job terjadwal `pg_cron`, atau dapat dihapus secara permanen kapan saja oleh guru pemilik sesi[cite: 1]. | **Given** sebuah sesi telah berumur > 90 hari atau guru menekan tombol "Hapus Permanen Data Sesi"<br>**When** fungsi pembersihan dieksekusi<br>**Then** seluruh baris terkait pada `participant_identities`, `participants`, dan `attempts` terhapus permanen dari database[cite: 1]. |
| **FR-SEC-07** | Must | **Minimisasi Data:** Sistem hanya meminta `nama_asli` (atau inisial) dan `nickname` dari siswa tamu; dilarang meminta nomor telepon, alamat rumah, tanggal lahir, atau lokasi GPS[cite: 1]. | **Given** siswa tamu membuka formulir gabung sesi<br>**When** formulir ditampilkan<br>**Then** hanya terdapat 2 kolom input teks (`Nama Lengkap / Inisial` dan `Nickname Leaderboard`)[cite: 1]. |
| **FR-SEC-08** | Must | **Pemberitahuan Privasi Eksplisit:** Sebelum mengisi identitas pada halaman gabung, siswa wajib melihat ringkasan privasi yang menjelaskan: data apa yang disimpan, bahwa nama asli hanya dilihat oleh guru pemilik sesi, dan bahwa data akan dihapus otomatis dalam 90 hari[cite: 1]. | **Given** siswa membuka halaman `/join/:code`<br>**When** formulir identitas ditampilkan<br>**Then** teks pemberitahuan privasi tampil jelas di atas tombol `"Setuju & Gabung"` dan waktu persetujuan dicatat pada kolom `consent_accepted_at`[cite: 1]. |
| **FR-SEC-09** | Must | Fungsi RPC server memvalidasi status sesi dan masa *grace period* sebelum menerima kiriman jawaban: sesi `open` menerima semua attempt aktif; sesi `closed` hanya menerima attempt `in_progress` yang masih berada dalam *grace period* 10 menit; sesi `ended` menolak seluruh kiriman baru[cite: 1]. | **Given** sesi telah berstatus `ended`<br>**When** klien mencoba memanggil RPC `submit_answer` atau `submit_attempt`<br>**Then** server menolak permintaan dengan kode error `SESSION_ENDED`[cite: 1]. |

---

## 13. Kontrak Perilaku UI/UX dan 5 UI States Baku (Dirujuk ke `DESIGN.md`)

Walaupun detail estetika visual (palet warna, tipografi, animasi) diatur di `DESIGN.md`, setiap layar utama pada aplikasi **wajib** mengimplementasikan **Kontrak 5 UI States** berikut agar tim Frontend dan QA memiliki acuan deterministik[cite: 1]:

| Layar Utama | 1. Empty State | 2. Loading State | 3. Partial / Degraded State | 4. Success / Active State | 5. Error State |
|---|---|---|---|---|---|
| **Dashboard Aktivitas Guru** | Ilustrasi kosong + CTA `"Buat Aktivitas Pertama"` & `"Impor dari CSV"` | Skeleton card 3 baris selama fetch daftar aktivitas | Aktivitas berstatus `draft` ditandai badge kuning `"Belum Siap Dimainkan"` | Grid/daftar aktivitas dengan tombol `"Buka Sesi"`, `"Edit"`, `"Duplikasi"` | Banner gagal muat data + tombol `"Coba Lagi"` |
| **Modal Impor CSV** | Tombol unduh 3 template CSV + area drop/paste teks | Indikator progres parsing baris CSV | Tabel pratinjau dengan baris bermasalah ditandai warna merah/kuning + nomor baris | Seluruh baris valid (hijau), tombol `"Simpan X Soal"` aktif | Pesan tolak jika file > 100 baris atau format rusak total |
| **Halaman Gabung Siswa (`/join`)** | Input kode sesi 6 karakter huruf besar otomatis | Spinner validasi kode sesi ke server | **Interstisial WhatsApp IAB** (*"Buka di Chrome/Safari"*) atau peringatan iOS non-fullscreen | Form `Nama Asli/Inisial` + `Nickname` + Pemberitahuan Privasi UU PDP | Pesan spesifik untuk `SESSION_NOT_FOUND`, `SESSION_CLOSED`, atau `PROFANITY_DETECTED` |
| **Layar Arena Permainan (4 Game)** | Layar hitung mundur `3-2-1 Mulai` + ringkasan aturan singkat | Preload aset gambar soal dengan progress bar | Banner kuning `"Koneksi terputus, menyimpan jawaban & mencoba menyambung ulang..."` | Gameplay interaktif (>= 44x44 px target sentuh, maks 6–8 pasang kartu/ronde di 360px) | Modal `"Gagal mengirim skor setelah 3x percobaan"` + tombol `"Kirim Ulang Manual"` |
| **Layar Hasil & Leaderboard** | `"Belum ada peserta yang menyelesaikan sesi ini"` | Skeleton baris tabel peringkat | Badge kuning `"Terverifikasi Sebagian"` atau `"Perlu Ditinjau"` pada baris dengan flag | Tabel peringkat urut skor & waktu + sorotan baris posisi siswa sendiri | Pesan gagal memuat leaderboard + tombol muat ulang |

---

## 14. Prasyarat, Akses, dan Konfigurasi Lingkungan

Diverifikasi pada `TASK-1` saat Sprint 1 dimulai[cite: 1].

**Akun dan Layanan (Rp0, Tanpa Kartu Kredit):**
- **GitHub:** Repositori diset **Public** sejak Hari 1 (`OD-01` Closed) dengan proteksi branch `main` dan GitHub Secret Scanning aktif[cite: 1].
- **Vercel Hobby:** 1 akun terhubung ke repositori GitHub Public untuk auto-deploy preview & production[cite: 1].
- **Supabase Free:** 2 project gratis (1 untuk `dev/staging`, 1 untuk `production`)[cite: 1].

**Variabel Lingkungan (`.env.example`):**
```env
# Frontend (Publik — aman berada di bundle klien karena dilindungi RLS & RPC)
VITE_SUPABASE_URL=[https://your-project.supabase.co](https://your-project.supabase.co)
VITE_SUPABASE_ANON_KEY=your-public-anon-key
VITE_APP_BASE_URL=[https://brainwall.vercel.app](https://brainwall.vercel.app)
```
*(Catatan: Karena seluruh logika server menggunakan PostgreSQL RPC `SECURITY DEFINER` di dalam Supabase, aplikasi tidak memerlukan `SUPABASE_SERVICE_ROLE_KEY` di sisi Vercel, sehingga mengeliminasi risiko kebocoran service role key sepenuhnya).*

**Perangkat Uji Referensi QA (Wajib Konsisten Sepanjang Sprint):**
1. **Android Referensi:** 1 unit HP Android kelas menengah (RAM <= 4 GB, lebar viewport 360 px, Chrome Android terbaru)[cite: 1].
2. **iOS Referensi:** 1 unit iPhone (Safari iOS terbaru) untuk menguji fallback `no_fullscreen` dan interaksi sentuh[cite: 1].

---

## 15. Asumsi dan Ketergantungan

**Asumsi yang Telah Divalidasi:**
1. Deadline pengumpulan berada di bulan November 2026 (jadwal disusun ketat dalam 5 minggu selesai tuntas)[cite: 1].
2. Mayoritas siswa mengakses sesi melalui tautan yang dibagikan guru di grup WhatsApp menggunakan HP dengan jaringan 4G atau Wi-Fi sekolah (NAT)[cite: 1].
3. Satu sesi kelas diikuti oleh sekitar 30–40 siswa secara bersamaan[cite: 1].
4. Guru membutuhkan nilai yang dapat langsung disalin ke buku nilai sekolah, sehingga sistem wajib menyediakan `nama_asli`, normalisasi nilai `score_percent` (0–100), dan ekspor CSV yang kompatibel dengan Excel Indonesia[cite: 1].
5. *Whack-a-Mole* dikunci sebagai game aksi utama MVP (`OD-06` Closed), sedangkan *Balloon Pop* berstatus *Could*[cite: 1].

**Ketergantungan Eksternal:**
- Penandatanganan lembar persetujuan uji coba pilot (UU PDP) oleh pihak guru/sekolah sebelum pengujian di kelas nyata.
- Satu anggota tim Backend memegang otoritas tunggal eksekusi migrasi database (`supabase/migrations/`) ke project Supabase Production.

---

## 16. Analisis Risiko Terkonsolidasi & Matriks Mitigasi Lintas Dimensi

Menggabungkan risiko operasional teknis (R1–R13) dengan evaluasi risiko 5 dimensi produk[cite: 1]:

| ID | Kategori Risiko | Deskripsi Potensi Kegagalan | Dampak | Prob. | Strategi Mitigasi Normatif di PRD v2.0 |
|---|---|---|---|---|---|
| **R1** | **Feasibility** *(Batas Layanan)* | Project Supabase Free ter-pause otomatis setelah 7 hari tanpa aktivitas[cite: 1]. | High | Med | Pasang job internal `pg_cron` setiap 12 jam dan health-check GitHub Actions setiap 3 hari; cek H-1 sebelum demo[cite: 1]. |
| **R2** | **Feasibility** *(Kolaborasi)* | Deploy Vercel Hobby ditolak jika commit berasal dari kolaborator pada repo privat[cite: 1]. | High | Low | **Ditutup (`OD-01`):** Repositori GitHub diset **Public** sejak Hari 1 dengan *secret scanning* ketat[cite: 1]. |
| **R3** | **Feasibility** *(Kuota Gratis)* | Kuota bandwidth egress Supabase 5 GB atau Edge Function 500k habis saat pilot[cite: 1]. | High | High | Kompresi gambar di klien ke WebP <= 80 KB (`FR-ACT-06`), hapus continuous heartbeat, dan gunakan **Postgres RPC** untuk seluruh hot path[cite: 1]. |
| **R4** | **Feasibility** *(Batas IP NAT)* | 40 siswa di 1 Wi-Fi sekolah terblokir oleh limit 30 req/jam/IP Supabase Anon Auth atau rate limiter IP[cite: 1]. | Blocker | Certain | **Ditutup (P0-01 & P1-04):** Gunakan *Custom Participant Token* via RPC `join_session` dan rate limiting berbasis `(session_code + fingerprint/token)`[cite: 1]. |
| **R5** | **Feasibility** *(Kapasitas Tim)* | Tim 3 orang kewalahan menyelesaikan 4 game + anti-cheat + 14 dokumen dalam 5 minggu[cite: 1]. | High | High | Konsolidasikan 14 dokumen menjadi **4 dokumen terpadu** (§17); wajibkan interaksi *tap-to-place* untuk Group Sort; bangun *Vertical Slice* Kuis di Minggu 1–2[cite: 1]. |
| **R6** | **Usability** *(False Positives)* | Siswa ter-auto-submit secara tidak adil akibat notifikasi WhatsApp, jeda 4G, atau ketiadaan Fullscreen API di iPhone[cite: 1]. | High | High | Jadikan **Mode Standar** sebagai default; beri bobot `0` untuk gangguan < 3 detik; naikkan ambang auto-submit Mode Ketat ke bobot >= 5 + 1 *grace warning*; beri fallback otomatis `no_fullscreen` untuk iOS Safari[cite: 1]. |
| **R7** | **Usability** *(Layar 360px & IAB)* | Kartu Matching Pairs terlalu kecil di layar 360px atau game rusak saat dibuka di *WhatsApp In-App Browser (IAB)*. | High | High | Batasi papan Matching Pairs maks 6–8 pasang per ronde (`FR-GAME-02`); batasi teks mole maks 80 karakter; pasang layar deteksi WhatsApp IAB dengan tombol salin link ke Chrome/Safari (`FR-SES-08`). |
| **R8** | **Value Risk** *(Adopsi Guru)* | Guru enggan memakai Brainwall karena hasil skor mentah sulit dikonversi ke nilai rapor atau file CSV berantakan di Excel Indonesia. | High | Med | Sediakan kolom `score_percent` (skala 0–100) otomatis (`FR-SCO-02`) dan ekspor CSV dengan UTF-8 BOM + pemisah `;` (`FR-SCO-05`)[cite: 1]. |
| **R9** | **Security** *(Manipulasi Skor)* | Kunci jawaban atau skor game aksi (50 fps) dimanipulasi dari memori browser klien[cite: 1]. | High | Certain | Terapkan matriks *Trust Boundary*: Kuis divalidasi penuh per soal di server (`verified_full`), sedangkan game aksi menggunakan log aksi + *sanity check* waktu reaksi biologis >= 250 ms (`verified_partial`) dengan badge transparan untuk guru[cite: 1]. |
| **R10** | **Viability / Legal** *(Privasi & UU PDP)* | Kebocoran `nama_asli` siswa lewat celah RLS atau pelanggaran UU PDP No. 27/2022 untuk data anak di bawah umur[cite: 1]. | Blocker | High | Pisahkan tabel `participant_identities` (hanya bisa diakses guru pemilik sesi), tampilkan pemberitahuan privasi, sediakan form izin pilot 1 halaman untuk sekolah, opsi pemakaian inisial, dan hapus otomatis setelah 90 hari[cite: 1]. |
| **R11** | **Data Integrity** *(Mutasi & Retry)* | Guru mengedit soal saat sesi berjalan sehingga merusak hasil, atau siswa terputus sinyal dan mengirim skor ganda saat retry[cite: 1]. | High | High | Terapkan **Immutable Session Snapshot** (`sessions.content_snapshot`), *Soft Delete* aktivitas, dan wajibkan `idempotency_key` pada seluruh RPC pengiriman jawaban/skor[cite: 1]. |

---

## 17. Paket Dokumentasi Terkonsolidasi (4 Bundel Utama Mencakup 14 Topik)

Untuk menjaga fokus eksekusi kode tim 3 orang tanpa mengorbankan kelengkapan penilaian akademik, ke-14 topik deliverable dikonsolidasikan menjadi **4 Bundel Dokumen Utama**[cite: 1]:

| # Bundel | Nama Dokumen Utama | Cakupan Bab (Memenuhi 14 Deliverable Awal) | Pemilik Utama |
|---|---|---|---|
| **Bundel 1** | **`PRD.md` & `SUMMARY.md`** *(Spesifikasi Produk & Panduan Pengguna)* | Mencakup: (1) PRD v2.0 & Ringkasan Eksekutif, (7) Panduan Pengguna Guru & Siswa, (8) Panduan Impor CSV & Template, (13) Changelog & Catatan Rilis, serta (14) Kerangka Presentasi & Skrip Demo[cite: 1]. | Full-stack[cite: 1] |
| **Bundel 2** | **`DESIGN.md`** *(Sistem Desain & Kontrak UI/UX Mobile-First)* | Mencakup: (2) Identitas Visual, Sistem Komponen, Layout 360px, Kontrak 5 UI States per Layar, Interaksi *Tap-to-Place*, serta Spesifikasi Aksesibilitas WCAG 2.1 AA[cite: 1]. | FE / UI-UX[cite: 1] |
| **Bundel 3** | **`TECH_SPEC.md`** *(Arsitektur, Database, Keamanan, & Operasional)* | Mencakup: (3) Tech Spec & Catatan Keputusan Arsitektur, (4) Skema DDL Database, ERD, & Kebijakan RLS, (5) Kontrak Fungsi RPC Server & Error Taxonomy, (6) README Setup Lokal, (9) Spesifikasi Teknis Mode Integritas, (11) Panduan Deploy, Keep-Alive, & Backup/Restore, serta (12) Kepatuhan Privasi UU PDP & Form Persetujuan Sekolah[cite: 1]. | BE & Full-stack[cite: 1] |
| **Bundel 4** | **`QA_PILOT_REPORT.md`** *(Rencana Uji Gherkin, Telemetri KPI, & Laporan Pilot)* | Mencakup: (10) Test Plan berbasis Gherkin AC, Laporan Pengujian di HP Referensi (Android & iOS), Hasil Uji Konkurensi 40 Peserta, dan Analisis Data Telemetri Pilot Kelas[cite: 1]. | Seluruh Tim[cite: 1] |

---

## 18. Gerbang Kesiapan (Pre-Sprint Gates) dan Rencana Milestone 5 Minggu

### 18.1 Status 5 Gerbang Kesiapan (Definition of Ready)
1. **Gate 1 — Product Scope Freeze (Selesai di PRD v2.0):** Prioritas MoSCoW antara PRD dan SUMMARY telah disamakan; 14 dokumen telah dipadatkan menjadi 4 bundel dokumen utama.
2. **Gate 2 — Contract & Schema Freeze (Selesai di PRD v2.0):** Rumus skor matematis 4 game, matriks *Trust Boundary*, dan DDL tabel tambahan (`participant_identities`, `attempt_answers`, `audit_logs`, `idempotency_keys`, `analytics_events`) telah dikunci.
3. **Gate 3 — Security & Legal Sign-off (Selesai di PRD v2.0):** Arsitektur *Custom Participant Token*, kebijakan RLS, repositori GitHub Public (`OD-01`), dan kerangka kepatuhan UU PDP telah ditetapkan.
4. **Gate 4 — UI States & Gherkin AC (Selesai di PRD v2.0):** Seluruh requirement telah memiliki AC Gherkin dan kontrak 5 UI states telah dimasukkan di §13.
5. **Gate 5 — Sprint 1 Kickoff:** Pembuatan tiket kerja `tasks.json` dimulai dengan mengeksekusi *Vertical Slice* pada Minggu 1–2[cite: 1].

### 18.2 Jadwal Eksekusi 5 Minggu (Mulai 20 Oktober 2026)

| Minggu | Fokus Pengembangan Utama | Target Deliverable yang Dapat Diverifikasi |
|---|---|---|
| **Minggu 1**<br>(20–26 Okt)[cite: 1] | Setup repo GitHub Public, Vercel, Supabase (`dev` & `prod`). Terapkan seluruh DDL §9.2 & RLS. Finalisasi `DESIGN.md` & `TECH_SPEC.md`. Bangun Auth Guru & RPC `join_session`[cite: 1]. | Fondasi database & RLS lulus uji penetrasi `anon`; guru bisa login; siswa tamu bisa join sesi tanpa Anon Auth[cite: 1]. |
| **Minggu 2**<br>(27 Okt–2 Nov)[cite: 1] | **Vertical Slice End-to-End:** CRUD Aktivitas (`soft delete`), *Immutable Session Snapshot*, Mesin Game Bersama, **Kuis Pilihan Ganda** (validasi RPC per soal), Leaderboard RPC, & Deteksi WhatsApp IAB[cite: 1]. | 1 alur utuh selesai dari hulu ke hilir: Guru buat kuis -> buka sesi -> 40 siswa simulasi main di HP -> skor divalidasi server -> tampil di leaderboard & tabel hasil guru[cite: 1]. |
| **Minggu 3**<br>(3–9 Nov)[cite: 1] | Implementasi 3 game berikutnya: **Matching Pairs** (batching 6–8 pasang/ronde), **Group Sort** (*tap-to-place*), dan **Whack-a-Mole** (50 fps + sanity check 250 ms) beserta idempotensi submit[cite: 1]. | Ke-4 game *Must* selesai dan lulus uji kelancaran di perangkat referensi Android RAM <= 4 GB (360px) dan Safari iOS[cite: 1]. |
| **Minggu 4**<br>(10–16 Nov)[cite: 1] | Impor CSV fleksibel (2–6 opsi, pratinjau error), Ekspor CSV (UTF-8 BOM, `;`, anti-formula injection), Mode Integritas (Standar & Ketat berbobot + fallback iOS), Laporan Akurasi per Soal, Kompresi Gambar WebP, & QR Code[cite: 1]. | Seluruh fitur *Must* (100%) dan *Should* utama (>= 80%) selesai terintegrasi[cite: 1]. |
| **Minggu 5**<br>(17–23 Nov)[cite: 1] | Uji QA menyeluruh berbasis Gherkin di HP nyata, uji pilot 1 kelas bersama guru mitra (mengumpulkan telemetri KPI-02 s/d KPI-12), perbaikan bug, dan finalisasi 4 bundel dokumen[cite: 1]. | 0 bug kritis terbuka (KPI-08), laporan telemetri pilot selesai di `QA_PILOT_REPORT.md`, siap demo dan sidang akhir[cite: 1]. |

---

## 19. Status Keputusan Arsitektur & Produk (Closed vs Open Decisions)

### 19.1 Keputusan yang Telah Ditutup (Closed / Decided di PRD v2.0)

| ID | Topik Keputusan | Keputusan Final Normatif |
|---|---|---|
| **OD-01** | Status Repositori GitHub (Public vs Private)[cite: 1] | **CLOSED — Public sejak Hari 1.** Memungkinkan kolaborasi 3 developer di Vercel Hobby tanpa biaya dan tanpa blokir deployment, dilindungi *secret scanning* dan ketiadaan `service_role` di klien[cite: 1]. |
| **OD-04** | Masa Retensi Data Pribadi Siswa[cite: 1] | **CLOSED — 90 Hari.** Dihapus otomatis oleh job `pg_cron` atau dihapus manual kapan saja oleh guru pemilik sesi (`FR-SEC-06`)[cite: 1]. |
| **OD-05** | Pengaturan Default `wajib_nama_asli`[cite: 1] | **CLOSED — Default Aktif**, dengan fleksibilitas bagi guru untuk menginstruksikan pengisian inisial + nomor absen jika sekolah membatasi nama lengkap sesuai kepatuhan UU PDP[cite: 1]. |
| **OD-06** | Game Aksi Utama MVP[cite: 1] | **CLOSED — Whack-a-Mole** ditetapkan sebagai game aksi *Must*; *Balloon Pop* menjadi skin opsional (*Could*)[cite: 1]. |
| **OD-07** | Penggunaan Backend Go vs Supabase Murni[cite: 1] | **CLOSED — Tanpa Go.** Seluruh logika server dijalankan melalui PostgreSQL RPC (`SECURITY DEFINER`) di Supabase[cite: 1]. |
| **OD-08** | Nama Produk & Paket Dokumentasi[cite: 1] | **CLOSED — Brainwall**, dengan 14 artefak dokumentasi yang dikonsolidasikan ke dalam 4 bundel dokumen utama (§17)[cite: 1]. |

### 19.2 Keputusan Terbuka Eksternal (Menunggu Konfirmasi Guru Mitra)

| ID | Pertanyaan Klarifikasi untuk Guru Pemberi Proyek | Batas Waktu Konfirmasi | Fallback Default Tim (Jika Belum Dijawab) |
|---|---|---|---|
| **OD-02** | Bobot spesifik kriteria penilaian akademik (apakah lebih fokus pada variasi game, laporan nilai CSV, atau Mode Integritas?)[cite: 1] | Minggu 2[cite: 1] | Mengikuti matriks MoSCoW §6 yang telah menyeimbangkan keempat aspek tersebut[cite: 1]. |
| **OD-03** | Tanggal pasti pelaksanaan demo/sidang akhir di bulan November/Desember 2026[cite: 1] | Minggu 1[cite: 1] | Mengunci target selesai penuh pada 23 November 2026 (Minggu 5)[cite: 1]. |

---

## 20. Glosarium Baku (Standarisasi Terminologi)

Untuk menghindari ambiguitas antara kode, database, dan antarmuka pengguna, seluruh dokumen menggunakan istilah baku berikut[cite: 1]:
- **Aktivitas (`Activity`):** Satu paket konten pembelajaran buatan guru yang dapat berstatus `draft` atau `siap`[cite: 1].
- **Sesi (`Session`):** Pembukaan sebuah aktivitas untuk dimainkan oleh kelas dengan kode 6 karakter, memiliki salinan konten imutabel (`content_snapshot`), dan berada pada salah satu status: `open`, `closed`, atau `ended`[cite: 1].
- **Snapshot Konten (`Content Snapshot`):** Salinan JSON soal, jawaban, dan pengaturan yang dibekukan di tabel `sessions` saat sesi dibuat agar perubahan aktivitas di kemudian hari tidak merusak sesi.
- **Peserta (`Participant`):** Entitas siswa yang bergabung ke dalam satu sesi menggunakan `participant_token`[cite: 1].
- **Upaya Bermain (`Attempt`):** Satu kali siklus penyelesaian permainan oleh seorang peserta di dalam sebuah sesi yang menghasilkan `skor_mentah` dan `score_percent`[cite: 1]. *(Dibedakan secara tegas dari "Bukaan Kartu")*.
- **Bukaan Kartu (`Card Flip / Pair Try`):** Satu kali tindakan membuka sepasang kartu di dalam permainan *Matching Pairs*. Jika pasangan tidak cocok, dihitung sebagai `mismatch`.
- **Skor Persen (`Score Percent`):** Nilai hasil normalisasi skala 0–100 (`round((skor_mentah / max_score) * 100, 2)`) yang siap dimasukkan guru ke dalam buku nilai rapor.
- **Flag Integritas (`Integrity Event`):** Catatan kejadian selama upaya bermain yang diklasifikasikan menjadi kategori **Keras** (bobot 1–2), **Lunak** (bobot 0), atau **Info Kapabilitas** (bobot 0)[cite: 1].
- **IAB (`In-App Browser`):** Browser internal di dalam aplikasi pesan (seperti WhatsApp WebView) yang memiliki batasan API terhadap penyimpanan lokal dan layar penuh.

---

## 21. Riwayat Revisi

| Versi | Tanggal | Ringkasan Perubahan |
|---|---|---|
| **1.0** | 20 Okt 2026 | Draf awal berdasarkan sesi klarifikasi dan riset kompetitor[cite: 1]. |
| **2.0** | 20 Okt 2026 | **Perombakan Mayor Pasca-Audit Konsensus (Lulus DoR):**<br>1. Memisahkan tabel `participants` dan `participant_identities` serta menerapkan *Custom Participant Token* + RPC `SECURITY DEFINER` (menutup P0-01 & P1-04).<br>2. Menetapkan matriks *Trust Boundary* (*Full* vs *Partial*) dan rumus skor matematis eksplisit untuk ke-4 game beserta konversi nilai rapor 0–100 (menutup P0-02 & P0-10).<br>3. Menambahkan mekanisme *Immutable Session Snapshot* (`content_snapshot`) dan *Soft Delete* aktivitas (menutup P0-03).<br>4. Mendefinisikan *State Machine Sesi* (`open` -> `closed` dengan grace period 10 menit -> `ended`) dan `idempotency_key` pada submit (menutup P0-04).<br>5. Menjadikan Mode Standar sebagai default, menyusun tabel pembobotan pelanggaran (ambang bobot >= 5 + 1 *grace warning*), fallback `no_fullscreen` untuk Safari iOS, serta deteksi *WhatsApp In-App Browser* (menutup P0-05 & P0-06).<br>6. Menambahkan kerangka kepatuhan UU PDP No. 27/2022 untuk data siswa di bawah umur dan retensi otomatis 90 hari via `pg_cron` (menutup P0-07).<br>7. Menambahkan skema telemetri `analytics_events` dan definisi operasional terukur untuk KPI-01 s/d KPI-12 (menutup P0-08).<br>8. Menyinkronkan matriks MoSCoW antara PRD dan SUMMARY serta mengonsolidasikan 14 dokumen menjadi 4 bundel dokumen utama (menutup P0-09).<br>9. Melengkapi DDL database (`attempt_answers`, `audit_logs`, `idempotency_keys`), fleksibilitas CSV 2–6 opsi, batching 6–8 pasang kartu di layar 360px, sanitasi anti-CSV Formula Injection, kontrak 5 UI states, dan mengonversi seluruh AC ke format Gherkin (menutup P0-11, P1-01 s/d P1-10, & P2-01 s/d P2-06). |