# Brainwall — Design System & UI Specification (desing-revision-v3.md)

> **Versi 3.0.0** · Diperbarui 19 Oktober 2026 · Menggantikan `designui-v1.md` dan `designui-v2.md`  
> Dokumen ini menuntaskan seluruh **23 Temuan Konsolidasi Audit** (P0 Kritis, P1 Mayor, P2 Minor, dan P3 Opsional) ke dalam spesifikasi yang siap diimplementasikan langsung oleh developer maupun AI coding agent.

---

## 0. Cara Memakai Dokumen Ini

Dokumen ini adalah **satu-satunya sumber kebenaran (Single Source of Truth)** untuk desain antarmuka dan implementasi frontend **Brainwall**.

- **Urutan prioritas jika terjadi konflik:** `src/styles/tokens.css` (§2.9) → Spesifikasi Komponen & State (§5) → Spesifikasi Modul Halaman (§7) → Prinsip Umum (§1).
- **MUST / WAJIB** = aturan mutlak yang tidak boleh dilanggar. **SHOULD / SEBAIKNYA** = standar utama yang hanya boleh disimpangi dengan alasan teknis tertulis pada Pull Request (PR).
- **Dilarang mengarang nilai visual:** Seluruh warna, tipografi, jarak (spacing), lengkungan sudut (radius), bayangan (shadow), z-index, dan durasi animasi **WAJIB** menggunakan token resmi. Dilarang menulis nilai heksadesimal, piksel, atau durasi mentah langsung di dalam komponen JSX/CSS.
- Jika ada kebutuhan UI yang belum tercakup, gunakan komponen yang paling mendekati dari `@/components/ui/`, tambahkan komentar `TODO(design)`, dan ajukan perubahan mengikuti tata kelola di §12.

---

## 1. Identitas Desain, Karakter Visual & Microcopy

### 1.1 Identitas Resmi Produk (Solusi Temuan #01)

- **Nama produk resmi adalah Brainwall.** Nama *EduPlay* tidak boleh digunakan dalam UI, copywriting, title bar (`<title>`), metadata, kode sumber, maupun dokumentasi.
- **Jenis produk:** Platform pembuatan dan permainan aktivitas edukasi interaktif berbasis web.
- **Target pengguna utama:**
  1. **Guru (Kreator & Fasilitator):** Membuat aktivitas di Creator Studio, mengelola kelas, dan menganalisis hasil evaluasi siswa (antarmuka padat data, jelas, profesional, efisien).
  2. **Siswa (Pemain):** Memainkan aktivitas pembelajaran secara interaktif, mayoritas mengakses dari perangkat seluler (antarmuka ramah, ceria, fokus visual tinggi, area sentuh besar).
- **Prinsip utama:** Mudah dipelajari, interaktif, konsisten, responsif (*mobile-first*), tidak membingungkan, dan memenuhi standar aksesibilitas **WCAG 2.2 Level AA** secara default.

### 1.2 Karakter Visual Operasional & Metrik Terukur (Solusi Temuan #18)

Seluruh deskripsi kualitatif telah diterjemahkan menjadi metrik CSS yang terukur:

| Karakter / Istilah | Aturan Metrik CSS & Spesifikasi Terukur |
| :--- | :--- |
| **Modern & Bersih** | Latar halaman `--color-background` (`#F5F8FE`), permukaan kartu `--color-surface` (`#FFFFFF`), tipografi utama **Nunito**, tipografi data **Inter**, dan pustaka ikon **Lucide Icons** (`stroke-width: 2px`). |
| **Hover Ringan** | `transform: translateY(-2px); box-shadow: var(--shadow-md); transition: transform 200ms var(--ease-standard), box-shadow 200ms var(--ease-standard);` (hanya aktif di `@media (hover: hover)`). |
| **Area Sentuh Besar** | Seluruh kontrol interaktif memiliki ukuran minimal `min-width: 44px; min-height: 44px;`. Tombol opsi jawaban gameplay wajib memiliki tinggi minimal `56px`. |
| **Kartu Ringkas** | `padding: 16px;` (mobile) atau `padding: 20px;` (default kartu), `border-radius: var(--radius-lg);` (`16px`), `border: var(--border-default);` (`1px solid #E1EAF7`). |
| **Fokus Visual Jelas** | Setiap elemen interaktif wajib menampilkan `:focus-visible { outline: 3px solid #246BFD; outline-offset: 2px; }`. |
| **Animasi Perayaan** | Animasi confetti hanya berjalan pada halaman hasil jika **skor ≥ 75%**, berdurasi maksimal **2,5 detik**, dan **wajib nonaktif** jika `@media (prefers-reduced-motion: reduce)` aktif. |

**Dilarang digunakan:** Gradien gelap pekat, sudut tajam (`border-radius: 0`), bayangan hitam pekat tanpa tint biru tua, mencampur lebih dari satu pustaka ikon, atau mengimpor font di luar **Nunito** dan **Inter**.

### 1.3 Glosarium Resmi & Panduan Microcopy / Tone of Voice (Solusi Temuan #19)

#### A. Kamus Istilah Produk

| Istilah Sistem / Kode | Label Resmi di UI (Bahasa Indonesia) | Definisi Operasional | Istilah yang Dilarang |
| :--- | :--- | :--- | :--- |
| `Activity` | **Aktivitas** | Paket soal/permainan edukasi yang dibuat guru dan dikerjakan siswa. | Kuis, Game, Ujian (sebagai pengganti nama entitas) |
| `Template` | **Template** | Pola mekanika permainan siap pakai (mis. Pilihan Ganda, Benar/Salah). | Cetakan, Pola, Contoh |
| `Creator Studio` | **Creator Studio** | Area kerja guru untuk membuat dan menyunting aktivitas. | Editor, Studio Kuis, Pembuat Soal |
| `Gameplay` | *(Tidak ditampilkan sebagai label menu)* | Arena bermain interaktif tempat siswa menjawab soal. | Layar Main, Mode Ujian |
| `Results` | **Hasil** | Halaman rekap nilai, analitik kelas, dan riwayat pengerjaan siswa. | Laporan, Skor, Rapor |
| `Activity Code` | **Kode Aktivitas** | Kode unik 6 karakter yang dimasukkan siswa untuk mulai bermain. | PIN, Token, Kode Room |

#### B. Nada Bicara (Tone of Voice) Berdasarkan Peran

1. **Untuk Siswa (Gameplay, Join Screen, Layar Hasil Siswa):**
   - **Karakter:** Ramah, membimbing, positif, dan menyemangati tanpa menghakimi.
   - **Contoh benar:** *"Belum tepat, yuk perhatikan petunjuknya dan lanjut ke soal berikutnya!"*
   - **Contoh salah (dilarang):** *"Jawaban salah! Skor dikurangi."* atau *"Error 404: Session ID invalid."*
2. **Untuk Guru (Creator Studio, Dashboard, Results & Analytics):**
   - **Karakter:** Jelas, profesional, ringkas, dan berorientasi tindakan (*action-oriented*).
   - **Contoh benar:** *"Perubahan belum disimpan. Simpan sekarang agar pembaruan soal tidak hilang."*
   - **Contoh salah (dilarang):** *"Ups, jangan lupa klik simpan ya Bu/Pak Guru!"*

#### C. Standar Label Tombol Aksi (CTA)

- Memulai aktivitas bagi siswa: **"Mulai Bermain"** (bukan "Main", "Kerjakan", atau "Start").
- Melanjutkan ke soal berikutnya: **"Lanjut"** (bukan "Berikutnya" atau "Next").
- Membuat aktivitas baru bagi guru: **"Buat Aktivitas"** (bukan "Tambah Kuis" atau "Buat Baru").
- Menyimpan draf di Creator Studio: **"Simpan Perubahan"** dan untuk mempublikasikan: **"Terbitkan Aktivitas"**.
- Mengunduh data nilai di Results: **"Ekspor CSV"**.

---

## 2. Design Tokens

### 2.1 Warna: Peran Semantik, Pasangan Status & Palet Aksen Kategori (Solusi Temuan #05 & #23)

Seluruh warna **WAJIB** diakses melalui variabel CSS berbasis peran (*functional/semantic naming*). Untuk mendukung perluasan ke **Dark Mode** di masa depan tanpa merombak komponen, alias fungsional (`--bg-page`, `--bg-surface`, `--text-primary`, `--text-secondary`) dipetakan langsung ke token utama.

#### A. Token Warna Inti & Permukaan

| Token Utama | Alias Fungsional | Nilai Hex (Light) | Kegunaan Utama | Larangan Penggunaan |
| :--- | :--- | :--- | :--- | :--- |
| `--color-background` | `--bg-page` | `#F5F8FE` | Latar dasar seluruh halaman (`body`). | Dilarang untuk latar kartu. |
| `--color-surface` | `--bg-surface` | `#FFFFFF` | Latar kartu, modal, input, header, bottom nav. | Dilarang untuk latar halaman. |
| `--color-surface-muted` | `--bg-surface-muted` | `#EEF4FC` | Header tabel, baris skeleton, kontainer sekunder di dalam kartu. | Dilarang untuk warna teks. |
| `--color-primary` | `--brand-primary` | `#246BFD` | Tombol primer, progress bar fill, outline fokus, border elemen aktif. | Dilarang untuk teks kecil di atas `#F5F8FE` atau `#EAF3FF`. |
| `--color-primary-hover` | `--color-link` | `#1649B8` | State hover tombol primer, teks tautan, ikon aktif di atas latar terang. | — |
| `--color-primary-active` | — | `#113A96` | State active/pressed tombol primer. | — |
| `--color-primary-subtle` | `--bg-brand-subtle` | `#EAF3FF` | Latar item terpilih, chip aktif, tombol sekunder, lingkaran ikon. | Dilarang untuk latar halaman utama. |
| `--color-text-primary` | `--text-primary` | `#15284B` | Seluruh judul (heading), teks soal, dan teks isi utama. | — |
| `--color-text-secondary` | `--text-secondary` | `#52637A` | Teks pendukung, helper text, meta, deskripsi kartu, placeholder. | *(Menggantikan `#71829E` yang gagal kontras WCAG AA).* |
| `--color-text-muted` | `--text-muted` | `#71829E` | Khusus ikon dekoratif non-teks, border input, atau teks berukuran ≥ 24px. | **Dilarang untuk teks normal (< 24px).** |
| `--color-border` | `--border-color` | `#E1EAF7` | Garis batas kartu, garis pemisah tabel, track progress bar. | — |
| `--color-border-strong` | — | `#71829E` | Garis batas interaktif pada kontrol form dan tombol opsi jawaban. | — |
| `--color-disabled-bg` | — | `#E8EDF5` | Latar belakang elemen yang dinonaktifkan (`disabled`). | — |
| `--color-text-disabled` | — | `#8E9BB2` | Teks pada elemen yang dinonaktifkan (`disabled`). | — |
| `--color-overlay` | — | `rgba(21, 40, 75, 0.55)` | Backdrop untuk modal dialog dan bottom sheet. | — |

#### B. Token Warna Status Semantik (Lolos Kontras WCAG 2.2 AA — Solusi Temuan #05)

Warna aksen murni (`#17B889`, `#F5B942`, `#EF5B69`) hanya boleh dipakai sebagai indikator grafis/ikon dekoratif berukuran besar. Untuk komponen berteks (badge, alert, toast, feedback jawaban), **WAJIB** menggunakan pasangan token `*-surface` dan `*-text`:

| Status | Token Aksen Grafis | Token Latar (`-surface` / `-subtle`) | Token Teks & Ikon (`-text` / `-strong`) | Rasio Kontras (`-text` di atas `-surface` / `#FFFFFF`) |
| :--- | :--- | :--- | :--- | :--- |
| **Success** | `--color-success: #17B889` | `--color-success-surface: #E6F9F3` | `--color-success-text: #0D6E52` | **5,20 : 1** (Lolos AA ✔) |
| **Warning** | `--color-warning: #F5B942` | `--color-warning-surface: #FEF6E6` | `--color-warning-text: #8C5E0A` | **5,80 : 1** (Lolos AA ✔) |
| **Error** | `--color-error: #EF5B69` | `--color-error-surface: #FDECEE` | `--color-error-text: #A62633` | **6,10 : 1** (Lolos AA ✔) |

#### C. Palet Aksen Kategori Mata Pelajaran / Template (Solusi Temuan #23)

Digunakan khusus untuk membedakan kategori kartu template dan mata pelajaran pada halaman Beranda/Katalog:

| Kategori | Token Aksen Utama | Token Latar Halus (`-surface`) | Token Teks Kontras Tinggi (`-text`) | Pemakaian Kategori |
| :--- | :--- | :--- | :--- | :--- |
| **Ungu Kreatif** | `--color-cat-creative: #8B5CF6` | `--color-cat-creative-surface: #F3EEFF` | `--color-cat-creative-text: #5B21B6` (7,1:1 ✔) | Seni, Bahasa, Sastra, Kreativitas |
| **Oranye Petualangan** | `--color-cat-adventure: #F97316` | `--color-cat-adventure-surface: #FFF3E8` | `--color-cat-adventure-text: #9A3412` (6,4:1 ✔) | Matematika, Logika, Teka-Teki |
| **Hijau Alam** | `--color-cat-nature: #10B981` | `--color-cat-nature-surface: #E6F9F3` | `--color-cat-nature-text: #065F46` (6,8:1 ✔) | IPA, Biologi, Geografi, Lingkungan |
| **Merah Muda Sosial** | `--color-cat-social: #EC4899` | `--color-cat-social-surface: #FCE7F3` | `--color-cat-social-text: #9D174D` (6,6:1 ✔) | IPS, Sejarah, Kewarganegaraan, Kolaborasi |

### 2.2 Tabel Verifikasi Kontras Warna (WCAG 2.2 Level AA — Solusi Temuan #05 & #06)

| Pasangan Warna | Rasio Kontras | Status WCAG AA | Aturan Pemakaian |
| :--- | :---: | :---: | :--- |
| `--color-text-primary` (`#15284B`) di atas `--color-surface` (`#FFFFFF`) | **14,60 : 1** | ✔ Lolos AAA | Teks utama dan seluruh heading. |
| `--color-text-primary` (`#15284B`) di atas `--color-background` (`#F5F8FE`) | **13,70 : 1** | ✔ Lolos AAA | Teks utama di latar halaman. |
| `--color-text-secondary` (`#52637A`) di atas `--color-surface` (`#FFFFFF`) | **6,08 : 1** | ✔ Lolos AA | Helper text, deskripsi, meta, label sekunder. |
| `--color-text-secondary` (`#52637A`) di atas `--color-background` (`#F5F8FE`) | **5,72 : 1** | ✔ Lolos AA | Teks sekunder di atas latar halaman. |
| `--color-primary-hover` (`#1649B8`) di atas `--color-surface` (`#FFFFFF`) | **7,80 : 1** | ✔ Lolos AAA | Tautan teks biru dan label aktif. |
| Putih (`#FFFFFF`) di atas `--color-primary` (`#246BFD`) | **4,60 : 1** | ✔ Lolos AA | Teks tombol primer (`font-weight: 700`). |
| Putih (`#FFFFFF`) di atas `--color-error-text` (`#A62633`) | **6,85 : 1** | ✔ Lolos AA | Teks tombol `danger` (hapus). |
| `--color-success-text` (`#0D6E52`) di atas `--color-success-surface` (`#E6F9F3`) | **5,20 : 1** | ✔ Lolos AA | Badge, banner, dan opsi jawaban benar. |
| `--color-warning-text` (`#8C5E0A`) di atas `--color-warning-surface` (`#FEF6E6`) | **5,80 : 1** | ✔ Lolos AA | Badge, timer peringatan, dan banner warning. |
| `--color-error-text` (`#A62633`) di atas `--color-error-surface` (`#FDECEE`) | **6,10 : 1** | ✔ Lolos AA | Pesan error form, banner gagal, jawaban salah. |

### 2.3 Tipografi & Type Scale Terukur (Solusi Temuan #02 & #16)

- **Keluarga Font Terkunci (Maksimal 2 Font):**
  1. **Font Utama (`--font-family-base`): `Nunito`** — wajib digunakan untuk seluruh elemen antarmuka, heading, teks soal, tombol, kartu, dan navigasi. Bobot yang dimuat: `400`, `600`, `700`, `800`.
  2. **Font Data (`--font-family-data`): `Inter`** — khusus untuk angka padat pada tabel nilai analitik, timestamp timer, dan sel data. Wajib mengaktifkan `font-variant-numeric: tabular-nums`. Bobot yang dimuat: `400`, `600`, `700`.
- **Pencegahan Font Drift:** Font alternatif dari draf lama (*Plus Jakarta Sans* dan *Poppins*) **dihapus sepenuhnya** dan dilarang diimpor ke dalam proyek.
- **Implementasi Next.js:** Gunakan `next/font/google` dengan `display: 'swap'` dan subset `'latin'`.

| Token Skala | Keluarga Font | Ukuran (`rem` / `px`) | Bobot (`font-weight`) | Tinggi Baris (`line-height`) | `letter-spacing` | Konteks Pemakaian |
| :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| `--text-display` | Nunito | `clamp(2.25rem, 4vw, 3rem)` (36–48px) | `800` | `1.15` | `-0.01em` | Angka skor akhir siswa & judul hero utama. |
| `--text-h1` | Nunito | `clamp(1.75rem, 3vw, 2.25rem)` (28–36px) | `700` | `1.20` | `-0.01em` | Judul utama halaman (maksimal satu `<h1>` per rute). |
| `--text-h2` | Nunito | `clamp(1.375rem, 2.2vw, 1.75rem)` (22–28px) | `700` | `1.25` | `0` | Judul seksi halaman & teks soal utama di `QuestionCard`. |
| `--text-h3` | Nunito | `1.25rem` (20px) | `700` | `1.35` | `0` | Judul kartu, judul modal dialog, judul Empty/Error state. |
| `--text-body-lg` | Nunito | `1.125rem` (18px) | `600` | `1.50` | `0` | Teks soal panjang, label tombol opsi jawaban gameplay. |
| `--text-body-md` | Nunito | `1rem` (16px) | `400` (`600` tegas) | `1.50` | `0` | Teks paragraf standar, teks input form (mencegah auto-zoom iOS). |
| `--text-body-sm` | Nunito | `0.875rem` (14px) | `400` / `600` | `1.40` | `0` | Teks bantuan (*helper text*), pesan error form, deskripsi kartu. |
| `--text-caption` | Nunito | `0.75rem` (12px) | `600` | `1.40` | `0.01em` | Badge, label meta, label `BottomNav`. **(Ukuran terkecil yang diizinkan).** |
| `--text-data` | Inter | `0.875rem` (14px) | `400` (`600` header) | `1.40` | `0` | Sel tabel nilai, statistik analitik, dan angka timer (`tabular-nums`). |

### 2.4 Skala Spacing Semantik (Solusi Temuan #11)

Menggunakan sistem kelipatan 4px hingga 64px. Dilarang membuat nilai spacing di luar token ini:

| Token | Nilai | Peran Semantik & Panduan Penggunaan |
| :--- | ---: | :--- |
| `--space-1` | `4px` | Margin internal mikro, jarak antara input dengan pesan bantuan/error di bawahnya. |
| `--space-2` | `8px` | Padding internal badge, jarak antara ikon dengan teks di dalam tombol/navigasi. |
| `--space-3` | `12px` | Padding vertikal input/kontrol, padding horizontal tombol ukuran `sm`. |
| `--space-4` | `16px` | Padding kartu di mobile, jarak antar-field form, gap grid mobile, gutter halaman mobile. |
| `--space-6` | `24px` | Padding kartu besar/desktop, gap grid desktop, gutter halaman tablet. |
| `--space-8` | `32px` | Jarak antar-kelompok elemen form, gutter halaman desktop, jarak seksi mobile. |
| `--space-12` | `48px` | Jarak vertikal antar-seksi halaman pada layar desktop (*desktop section gap*). |
| `--space-16` | `64px` | Margin vertikal area hero dan ruang bernapas kontainer utama gameplay. |

### 2.5 Token Radius Sudut Pasti (Solusi Temuan #04)

Seluruh nilai rentang dihapus dan dikunci menjadi token tunggal:

| Token | Nilai | Pemetaan Komponen |
| :--- | ---: | :--- |
| `--radius-sm` | `8px` | Badge kotak kecil, checkbox, tooltip, thumbnail mikro. |
| `--radius-md` | `12px` | Tombol standar (`sm`, `md`, `lg`), text field, select, input pencarian, item menu. |
| `--radius-lg` | `16px` | Kartu template aktivitas, panel dashboard, tombol opsi jawaban, toast, banner alert. |
| `--radius-xl` | `24px` | Kontainer utama `QuestionCard` gameplay, modal dialog, bottom sheet, kartu skor akhir. *(Alias: `--radius-2xl`)*. |
| `--radius-full` | `9999px` | Pill badge, chip filter, `TimerChip`, progress bar, avatar lingkaran. |

### 2.6 Token Elevasi (Shadow), Border & Layer Z-Index (Solusi Temuan #09)

Kartu putih `#FFFFFF` di atas latar `#F5F8FE` wajib memiliki kombinasi `--border-default` dan `--shadow-sm` agar batas kontainer terlihat tegas di proyektor kelas maupun layar dengan kontras rendah.

| Kategori | Token | Nilai CSS | Penggunaan |
| :--- | :--- | :--- | :--- |
| **Border** | `--border-default` | `1px solid #E1EAF7` | Garis tepi standar untuk seluruh kartu, panel, header, dan pembatas tabel. |
| **Border** | `--border-strong` | `1px solid #71829E` | Garis tepi default pada kontrol form (Input, Select, Textarea). |
| **Border** | `--border-focus` | `2px solid #246BFD` | Garis tepi aktif saat input fokus, opsi jawaban dipilih, atau tab aktif. |
| **Shadow** | `--shadow-sm` | `0 1px 3px rgba(21, 40, 75, 0.05)` | Elevasi dasar kartu, header saat di-scroll, dan tombol opsi jawaban. |
| **Shadow** | `--shadow-md` | `0 4px 12px rgba(21, 40, 75, 0.08)` | Elevasi kartu saat di-hover dan elevasi tetap untuk `QuestionCard`. |
| **Shadow** | `--shadow-lg` | `0 12px 28px rgba(21, 40, 75, 0.12)` | Elevasi untuk modal dialog, bottom sheet, dropdown menu, dan toast. |
| **Shadow** | `--shadow-focus` | `0 0 0 3px rgba(36, 107, 253, 0.25)` | Halo fokus tambahan pendamping outline `:focus-visible` pada kontrol form. |
| **Z-Index** | `--z-dropdown` | `100` | Menu dropdown, popover, dan kolom sticky pada tabel. |
| **Z-Index** | `--z-sticky-nav` | `200` | Top Header sticky, Bottom Navigation Bar, dan panel preview sticky Creator Studio. |
| **Z-Index** | `--z-modal-backdrop` | `400` | Lapisan overlay gelap di belakang modal atau bottom sheet. |
| **Z-Index** | `--z-modal` | `500` | Kontainer dialog modal dan bottom sheet. |
| **Z-Index** | `--z-toast` | `1000` | Notifikasi toast dan banner pemulihan koneksi darurat. |

### 2.7 Token Motion & Kurva Easing (Solusi Temuan #12)

| Token | Nilai | Penggunaan |
| :--- | :--- | :--- |
| `--duration-fast` | `150ms` | Transisi warna hover, active press (`scale(0.98)`), focus ring, toggle switch. |
| `--duration-normal` | `240ms` | Transisi pergantian soal gameplay, hover elevasi kartu, dan fade modal desktop. |
| `--duration-slow` | `350ms` | Animasi masuk/keluar bottom sheet di mobile dan perluasan panel akordion. |
| `--ease-standard` | `cubic-bezier(0.2, 0.0, 0.0, 1.0)` | Kurva percepatan standar untuk transisi state interaktif sehari-hari. |
| `--ease-out` | `cubic-bezier(0.16, 1.0, 0.3, 1.0)` | Kurva perlambatan halus untuk elemen yang muncul ke layar (toast, modal, kartu soal baru). |

### 2.8 Sistem Ikon, Thumbnail & Media (Solusi Temuan #13)

- **Pustaka Ikon Resmi:** **`lucide-react`** (Lucide Icons). Dilarang menginstal atau mencampur pustaka ikon lain (seperti FontAwesome, Heroicons, atau Material Icons).
- **Spesifikasi Visual Ikon:** Gaya garis (*outline*) dengan sudut membulat, `strokeWidth={2}`, warna mengikuti `currentColor`.
- **Ukuran Standar Ikon:**
  - `16px`: Di dalam badge, chip filter, dan pesan error form.
  - `20px`: Di dalam tombol (`md`/`lg`), input dengan ikon, dan navigasi header desktop.
  - `24px`: Pada item `BottomNav`, `IconButton`, `Toast`, `Alert`, dan indikator opsi jawaban.
  - `32px`: Di dalam lingkaran ilustrasi diameter `64px` pada komponen `EmptyState` dan `ErrorState`.
- **Atribut Aksesibilitas Ikon:** Ikon yang mendampingi teks wajib memiliki `aria-hidden="true"`. Tombol yang hanya berisi ikon (`IconButton`) wajib memiliki `aria-label` deskriptif dalam Bahasa Indonesia.
- **Aturan Media & Gambar:**
  - **Thumbnail Kartu Template:** `aspect-ratio: 16 / 9`, `object-fit: cover`, sudut atas mengikuti `--radius-lg` (`16px`). Jika tidak ada gambar, tampilkan placeholder berlatar warna `-surface` kategori beserta ikon kategori `32px`.
  - **Gambar Soal Gameplay & Creator Studio:** Format `.jpg`, `.png`, atau `.webp`, ukuran file maksimal **2 MB**, rasio bingkai `16:9` dengan `max-height: 220px; object-fit: contain; border-radius: var(--radius-md);` agar tidak mendorong opsi jawaban keluar dari layar ponsel.

### 2.9 File `src/styles/tokens.css` & Integrasi `tailwind.config.ts` (Solusi Temuan #20 & #23)

#### A. `src/styles/tokens.css`

```css
:root {
  /* 1. Brand & Interactive Colors */
  --color-primary: #246BFD;
  --color-primary-hover: #1649B8;
  --color-primary-active: #113A96;
  --color-primary-subtle: #EAF3FF;
  --color-primary-subtle-hover: #D6E6FF;
  --color-on-primary: #FFFFFF;
  --color-link: #1649B8;

  /* 2. Surfaces & Functional Aliases (Dark Mode Ready) */
  --color-background: #F5F8FE;
  --color-surface: #FFFFFF;
  --color-surface-muted: #EEF4FC;
  --color-overlay: rgba(21, 40, 75, 0.55);
  --bg-page: var(--color-background);
  --bg-surface: var(--color-surface);
  --bg-surface-muted: var(--color-surface-muted);

  /* 3. Text Colors (WCAG 2.2 AA Verified) */
  --color-text-primary: #15284B;
  --color-text-secondary: #52637A; /* Kontras 6.08:1 di atas #FFFFFF */
  --color-text-muted: #71829E;     /* Hanya untuk ikon/border atau teks >= 24px */
  --color-text-disabled: #8E9BB2;
  --text-primary: var(--color-text-primary);
  --text-secondary: var(--color-text-secondary);

  /* 4. Borders & Disabled States */
  --color-border: #E1EAF7;
  --color-border-strong: #71829E;
  --color-border-disabled: #D5DEEC;
  --color-disabled-bg: #E8EDF5;
  --border-default: 1px solid var(--color-border);
  --border-strong: 1px solid var(--color-border-strong);
  --border-focus: 2px solid var(--color-primary);
  --border-width-1: 1px;
  --border-width-2: 2px;

  /* 5. Semantic Status Pairs (WCAG 2.2 AA Verified) */
  --color-success: #17B889;
  --color-success-surface: #E6F9F3;
  --color-success-text: #0D6E52;   /* Kontras 5.20:1 */
  --color-success-subtle: var(--color-success-surface);
  --color-success-strong: var(--color-success-text);

  --color-warning: #F5B942;
  --color-warning-surface: #FEF6E6;
  --color-warning-text: #8C5E0A;   /* Kontras 5.80:1 */
  --color-warning-subtle: var(--color-warning-surface);
  --color-warning-strong: var(--color-warning-text);

  --color-error: #EF5B69;
  --color-error-surface: #FDECEE;
  --color-error-text: #A62633;     /* Kontras 6.10:1 */
  --color-error-hover: #8F1F2B;
  --color-error-subtle: var(--color-error-surface);
  --color-error-strong: var(--color-error-text);

  /* 6. Category Accent Palette (Solusi Temuan #23) */
  --color-cat-creative: #8B5CF6;
  --color-cat-creative-surface: #F3EEFF;
  --color-cat-creative-text: #5B21B6;

  --color-cat-adventure: #F97316;
  --color-cat-adventure-surface: #FFF3E8;
  --color-cat-adventure-text: #9A3412;

  --color-cat-nature: #10B981;
  --color-cat-nature-surface: #E6F9F3;
  --color-cat-nature-text: #065F46;

  --color-cat-social: #EC4899;
  --color-cat-social-surface: #FCE7F3;
  --color-cat-social-text: #9D174D;

  /* 7. Typography & Type Scale (Solusi Temuan #02 & #16) */
  --font-family-base: 'Nunito', system-ui, -apple-system, sans-serif;
  --font-family-data: 'Inter', system-ui, -apple-system, sans-serif;
  --text-display: clamp(2.25rem, 4vw, 3rem);     /* line-height: 1.15; weight: 800 */
  --text-h1: clamp(1.75rem, 3vw, 2.25rem);       /* line-height: 1.20; weight: 700 */
  --text-h2: clamp(1.375rem, 2.2vw, 1.75rem);    /* line-height: 1.25; weight: 700 */
  --text-h3: 1.25rem;                            /* 20px; line-height: 1.35; weight: 700 */
  --text-body-lg: 1.125rem;                      /* 18px; line-height: 1.50; weight: 600 */
  --text-body-md: 1rem;                          /* 16px; line-height: 1.50; weight: 400 */
  --text-body-sm: 0.875rem;                      /* 14px; line-height: 1.40; weight: 400/600 */
  --text-caption: 0.75rem;                       /* 12px; line-height: 1.40; weight: 600 */
  --text-data: 0.875rem;                         /* 14px Inter; line-height: 1.40 */

  /* 8. Spacing Scale (Solusi Temuan #11) */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-6: 24px;
  --space-8: 32px;
  --space-12: 48px;
  --space-16: 64px;

  /* 9. Border Radius (Solusi Temuan #04) */
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 24px;
  --radius-2xl: var(--radius-xl);
  --radius-full: 9999px;

  /* 10. Elevation / Shadows (Solusi Temuan #09) */
  --shadow-sm: 0 1px 3px rgba(21, 40, 75, 0.05);
  --shadow-md: 0 4px 12px rgba(21, 40, 75, 0.08);
  --shadow-lg: 0 12px 28px rgba(21, 40, 75, 0.12);
  --shadow-focus: 0 0 0 3px rgba(36, 107, 253, 0.25);

  /* 11. Z-Index Layers (Solusi Temuan #09) */
  --z-dropdown: 100;
  --z-sticky-nav: 200;
  --z-header: var(--z-sticky-nav);
  --z-bottom-nav: var(--z-sticky-nav);
  --z-modal-backdrop: 400;
  --z-overlay: var(--z-modal-backdrop);
  --z-modal: 500;
  --z-toast: 1000;

  /* 12. Motion Tokens (Solusi Temuan #12) */
  --duration-fast: 150ms;
  --duration-normal: 240ms;
  --duration-slow: 350ms;
  --ease-standard: cubic-bezier(0.2, 0.0, 0.0, 1.0);
  --ease-out: cubic-bezier(0.16, 1.0, 0.3, 1.0);

  /* 13. Layout & Control Dimensions (Solusi Temuan #03, #06, #08, #10) */
  --container-max: 1280px;
  --question-card-max: 760px;
  --page-gutter: var(--space-4);
  --grid-gap: var(--space-4);
  --header-height: 56px;
  --bottom-nav-height: 64px;
  --control-sm: 36px;
  --control-md: 44px;
  --control-lg: 52px;
  --answer-option-min-height: 56px;
  --table-row-height: 48px;
  --touch-target-min: 44px;
}

@media (min-width: 600px) {
  :root {
    --page-gutter: var(--space-6);
    --header-height: 64px;
  }
}

@media (min-width: 900px) {
  :root {
    --page-gutter: var(--space-8);
    --grid-gap: var(--space-6);
  }
}

/* Persiapan Arsitektur Dark Mode (Fase Mendatang — Solusi Temuan #23) */
[data-theme="dark"] {
  --color-background: #0B132B;
  --color-surface: #152244;
  --color-surface-muted: #1E2F5B;
  --color-text-primary: #F5F8FE;
  --color-text-secondary: #B0C0DE;
  --color-border: #283B6B;
  --color-primary-subtle: #1A3673;
}

/* Aksesibilitas Fokus Keyboard Global (Solusi Temuan #06) */
:focus-visible {
  outline: 3px solid var(--color-primary);
  outline-offset: 2px;
}

/* Pencegahan Vestibular Trigger (Solusi Temuan #06 & #12) */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

#### B. Konfigurasi `tailwind.config.ts` (Machine-Readable Integration — Solusi Temuan #20)

Seluruh kelas utilitas Tailwind dipetakan langsung ke variabel CSS di `tokens.css` agar tidak ada duplikasi nilai heksadesimal atau piksel:

```typescript
import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: 'var(--color-background)',
        surface: {
          DEFAULT: 'var(--color-surface)',
          muted: 'var(--color-surface-muted)',
        },
        primary: {
          DEFAULT: 'var(--color-primary)',
          hover: 'var(--color-primary-hover)',
          active: 'var(--color-primary-active)',
          subtle: 'var(--color-primary-subtle)',
          foreground: 'var(--color-on-primary)',
        },
        text: {
          primary: 'var(--color-text-primary)',
          secondary: 'var(--color-text-secondary)',
          muted: 'var(--color-text-muted)',
          disabled: 'var(--color-text-disabled)',
        },
        border: {
          DEFAULT: 'var(--color-border)',
          strong: 'var(--color-border-strong)',
          disabled: 'var(--color-border-disabled)',
        },
        success: {
          DEFAULT: 'var(--color-success)',
          surface: 'var(--color-success-surface)',
          text: 'var(--color-success-text)',
        },
        warning: {
          DEFAULT: 'var(--color-warning)',
          surface: 'var(--color-warning-surface)',
          text: 'var(--color-warning-text)',
        },
        error: {
          DEFAULT: 'var(--color-error)',
          surface: 'var(--color-error-surface)',
          text: 'var(--color-error-text)',
        },
        category: {
          creative: {
            DEFAULT: 'var(--color-cat-creative)',
            surface: 'var(--color-cat-creative-surface)',
            text: 'var(--color-cat-creative-text)',
          },
          adventure: {
            DEFAULT: 'var(--color-cat-adventure)',
            surface: 'var(--color-cat-adventure-surface)',
            text: 'var(--color-cat-adventure-text)',
          },
          nature: {
            DEFAULT: 'var(--color-cat-nature)',
            surface: 'var(--color-cat-nature-surface)',
            text: 'var(--color-cat-nature-text)',
          },
          social: {
            DEFAULT: 'var(--color-cat-social)',
            surface: 'var(--color-cat-social-surface)',
            text: 'var(--color-cat-social-text)',
          },
        },
      },
      fontFamily: {
        sans: ['var(--font-family-base)'],
        data: ['var(--font-family-data)'],
      },
      spacing: {
        'space-1': 'var(--space-1)',
        'space-2': 'var(--space-2)',
        'space-3': 'var(--space-3)',
        'space-4': 'var(--space-4)',
        'space-6': 'var(--space-6)',
        'space-8': 'var(--space-8)',
        'space-12': 'var(--space-12)',
        'space-16': 'var(--space-16)',
      },
      borderRadius: {
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
        xl: 'var(--radius-xl)',
        full: 'var(--radius-full)',
      },
      boxShadow: {
        sm: 'var(--shadow-sm)',
        md: 'var(--shadow-md)',
        lg: 'var(--shadow-lg)',
        focus: 'var(--shadow-focus)',
      },
      zIndex: {
        dropdown: 'var(--z-dropdown)',
        'sticky-nav': 'var(--z-sticky-nav)',
        'modal-backdrop': 'var(--z-modal-backdrop)',
        modal: 'var(--z-modal)',
        toast: 'var(--z-toast)',
      },
      transitionDuration: {
        fast: 'var(--duration-fast)',
        normal: 'var(--duration-normal)',
        slow: 'var(--duration-slow)',
      },
      transitionTimingFunction: {
        standard: 'var(--ease-standard)',
        out: 'var(--ease-out)',
      },
      maxWidth: {
        container: 'var(--container-max)',
        question: 'var(--question-card-max)',
      },
    },
  },
  plugins: [],
};

export default config;
```

---

## 3. Tata Letak (Layout), Grid & Responsivitas (Solusi Temuan #08)

### 3.1 Breakpoint, Kontainer & Gutter

| Breakpoint | Rentang Lebar Layar | Padding Horizontal (PageContainer) | Jumlah Kolom Grid Template | Gap Grid | Tinggi Header |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Mobile** | `< 600px` | `16px` (`--space-4`) | **1 kolom** | `16px` (`--space-4`) | `56px` |
| **Tablet** | `600px – 899px` | `24px` (`--space-6`) | **2 kolom** | `16px` (`--space-4`) | `64px` |
| **Desktop** | `≥ 900px` | `32px` (`--space-8`) | **3 – 4 kolom** | `24px` (`--space-6`) | `64px` |

- **Spesifikasi `PageContainer`:**

  ```css
  .page-container {
    width: 100%;
    max-width: var(--container-max); /* 1280px */
    margin-inline: auto;
    padding-inline: var(--page-gutter); /* 16px / 24px / 32px */
  }
  ```

- **Ketahanan Viewport Sempit & Zoom:** Seluruh halaman wajib bebas dari horizontal scroll tidak sengaja mulai dari lebar layar **320px** dan tetap terbaca utuh pada tingkat perbesaran browser **200%**.
- **Penggunaan Dynamic Viewport:** Kontainer setinggi layar penuh wajib menggunakan `min-height: 100dvh` (bukan `100vh`) agar tombol bawah tidak tertutup bilah alamat browser seluler.

---

## 4. Arsitektur Navigasi & Pemisahan Peran (Guru vs Siswa) (Solusi Temuan #08 & #17)

### 4.1 Keputusan Pola Navigasi Berdasarkan Breakpoint

- **Mobile (`< 600px`):** Menggunakan **Top Header** ringkas (`height: 56px`, berisi Logo di kiri dan aksi utama/status di kanan) + **Bottom Navigation Bar** tetap di bawah layar (`height: 64px + env(safe-area-inset-bottom)`).
- **Tablet & Desktop (`≥ 600px`):** Menggunakan **Top Header Horizontal Penuh** (`height: 64px`) dengan item menu navigasi terintegrasi di tengah/kiri dan menu profil di kanan. **BottomNav disembunyikan sepenuhnya pada layar `≥ 600px`.** Tidak menggunakan sidebar vertikal pada halaman katalog agar ruang horizontal maksimal.
- **Mode Fokus Gameplay (`/play/[sessionId]`):** **BottomNav dan menu navigasi Header WAJIB disembunyikan secara otomatis** saat siswa berada di layar Gameplay untuk memaksimalkan ruang vertikal soal dan mencegah salah tekan. Header Gameplay hanya menampilkan tombol **"Keluar"** di kiri, indikator progres soal di tengah, dan `TimerChip` di kanan.

### 4.2 Struktur 4 Menu Utama BottomNav & Header Navigasi

Daftar item utama pada `BottomNav` (Mobile) dan `Header` (Desktop) dikunci menjadi **4 item**:

| Urutan | Label Menu | Rute URL | Ikon Lucide (24px Mobile / 20px Desktop) | Keterangan Hak Akses (Role) |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **Beranda** | `/` | `Home` | Guru & Siswa (Beranda, input kode aktivitas cepat, ringkasan). |
| **2** | **Template** | `/templates` | `LayoutGrid` | Guru & Siswa (Katalog pencarian dan filter pola permainan). |
| **3** | **Aktivitas Saya** | `/activities` | `FolderKanban` | Guru: Daftar aktivitas yang dibuat + tombol pintas ke **Creator Studio** (`/creator`) & **Hasil** (`/results`). Siswa: Riwayat aktivitas yang pernah dimainkan. |
| **4** | **Profil** | `/profile` | `UserCircle` | Guru & Siswa (Pengaturan akun, peran, dan tombol Keluar). |

### 4.3 Aturan State Navigasi & Aksesibilitas Landmark

- **Active State Navigasi:** Item rute yang sedang aktif wajib memiliki atribut `aria-current="page"`, warna teks dan ikon `--color-primary-hover` (`#1649B8`) dengan `font-weight: 700`, serta latar pil `--color-primary-subtle` (`#EAF3FF`) mengelilingi ikon.
- **Skip Link:** Elemen fokus pertama di setiap halaman adalah `<a href="#main-content" class="skip-link">Lewati ke konten utama</a>` yang tampak saat menerima `:focus-visible`.

---

## 5. Spesifikasi Komponen Inti & Matriks 8 State Interaktif (Solusi Temuan #03 & #14)

### 5.1 Matriks 8 State Interaktif Wajib (Solusi Temuan #14)

Setiap komponen interaktif (Button, Input, Select, Checkbox, Radio, Switch, Chip, Card Interaktif, dan AnswerOptionButton) **WAJIB** mengimplementasikan 8 state berikut secara konsisten:

| No | State | Spesifikasi Visual & Perilaku CSS | Atribut HTML / ARIA Wajib |
| :---: | :--- | :--- | :--- |
| **1** | **Default** | Tampilan dasar sesuai varian menggunakan token warna dan `--border-default` / `--border-strong`. | Atribut semantik standar (`type="button"`, dll.). |
| **2** | **Hover** | Warna latar/border menggelap 8–10% (token `-hover`), elevasi naik ke `--shadow-md` (untuk kartu). Hanya aktif di `@media (hover: hover)`. | — |
| **3** | **Focus-Visible** | Ring fokus tegas `outline: 3px solid #246BFD; outline-offset: 2px;` (plus `--shadow-focus` pada input). | — |
| **4** | **Active / Pressed** | Umpan balik sentuh instan `transform: scale(0.98);` dengan durasi `--duration-fast` (`150ms`). Nonaktif jika `prefers-reduced-motion`. | — |
| **5** | **Disabled** | `opacity: 0.5; cursor: not-allowed; pointer-events: none;` menggunakan latar `--color-disabled-bg` (`#E8EDF5`) dan teks `--color-text-disabled` (`#8E9BB2`). | `disabled` atau `aria-disabled="true"`. |
| **6** | **Loading** | Ikon `Loader2` berputar menggantikan ikon kiri; **label teks tombol tetap tampil** (lebar tombol tidak menyusut); interaksi dikunci agar tidak terjadi klik ganda. | `aria-busy="true"` dan `disabled`. |
| **7** | **Error / Invalid** | Border berubah menjadi `2px solid var(--color-error)` (`#EF5B69`), latar opsional `--color-error-surface`, disertai ikon `XCircle` (`16px`) dan pesan teks `--color-error-text` (`#A62633`) di bawah kontrol. | `aria-invalid="true"` dan `aria-describedby="id-error"`. |
| **8** | **Selected** | Border aktif `2px solid var(--color-primary)` (`#246BFD`), latar belakang `--color-primary-subtle` (`#EAF3FF`), teks `--color-primary-hover`, ditambah indikator ikon centang (`Check`). | `aria-pressed="true"`, `aria-selected="true"`, atau `aria-checked="true"`. |

### 5.2 Spesifikasi Anatomi & Varian Komponen Dasar (Solusi Temuan #03)

#### A. `Button` & `IconButton`

- **Ukuran (`size`):**
  - `sm`: Tinggi `36px` (`--control-sm`), padding horizontal `12px`, teks `14px` (`font-weight: 700`), ikon `16px`, radius `12px` (`--radius-md`). *Catatan: Pada layar sentuh `@media (pointer: coarse)`, area sentuh diperluas otomatis menjadi minimal `44px`.*
  - `md` *(Default)*: Tinggi `44px` (`--control-md`), padding horizontal `16px`, teks `16px` (`font-weight: 700`), ikon `20px`, radius `12px` (`--radius-md`).
  - `lg`: Tinggi `52px` (`--control-lg`), padding horizontal `24px`, teks `16px` (`font-weight: 700`), ikon `20px`, radius `12px` (`--radius-md`).
- **Varian (`variant`):**
  1. `primary`: Latar `--color-primary` (`#246BFD`), teks `#FFFFFF`, hover `--color-primary-hover` (`#1649B8`), active `--color-primary-active` (`#113A96`).
  2. `secondary`: Latar `--color-primary-subtle` (`#EAF3FF`), teks `--color-primary-hover` (`#1649B8`), hover `#D6E6FF`.
  3. `outline`: Latar `#FFFFFF`, border `1px solid #E1EAF7` (hover: border `#246BFD` dan latar `#EAF3FF`), teks `--color-text-primary` (`#15284B`).
  4. `ghost`: Latar transparan, teks `--color-primary-hover` (`#1649B8`), hover latar `--color-primary-subtle` (`#EAF3FF`).
  5. `danger`: Latar `--color-error-text` (`#A62633`), teks `#FFFFFF`, hover `#8F1F2B`.

#### B. `Form Input`, `Textarea`, dan `Select`

- **Kontrak Ukuran Input & Select:** Tinggi **`44px`** (`--control-md`), border default `1px solid #E1EAF7` (`--border-default`), radius **`12px`** (`--radius-md`), padding horizontal **`16px`** (`--space-4`), latar `#FFFFFF`, ukuran teks `16px` (`--text-body-md`, mencegah auto-zoom di Safari iOS).
- **State Fokus & Hover Input:** Saat hover border berubah ke `#71829E`; saat `:focus-visible` border menjadi `2px solid #246BFD` disertai `--shadow-focus`.
- **Anatomi Wajib:** Setiap field form wajib memiliki `<label>` yang terlihat jelas di atas kontrol (`14px`, `font-weight: 600`, jarak `8px` ke input). Placeholder tidak boleh menggantikan fungsi label.

#### C. `Card`

- **Kontrak Visual Default:** Radius **`16px`** (`--radius-lg`), latar `#FFFFFF` (`--color-surface`), border `1px solid #E1EAF7` (`--border-default`), bayangan `--shadow-sm`, dan padding default **`20px`** (`16px` untuk varian kartu ringkas di layar mobile `< 600px`, `24px` untuk panel besar).
- **Kartu Interaktif (`TemplateCard` / `ActivityCard`):** Saat di-hover pada perangkat pointer halus (`@media (hover: hover)`), menerapkan efek `transform: translateY(-2px); box-shadow: var(--shadow-md); transition: transform 200ms var(--ease-standard);`.

#### D. `Modal`, `BottomSheet`, `Toast`, `Badge`, dan `Progress`

- **Modal & BottomSheet:** Pada layar `≥ 600px` tampil sebagai modal terpusat (`max-width: 560px`, `border-radius: var(--radius-xl)` `24px`, `padding: 24px`, `box-shadow: var(--shadow-lg)`). Pada layar `< 600px` bertransformasi menjadi bottom sheet (`border-radius: 24px 24px 0 0`). Wajib menerapkan focus trap, atribut `role="dialog"`, `aria-modal="true"`, dan dapat ditutup dengan tombol `Escape`.
- **Toast:** Tampil di lapisan `--z-toast` (`1000`), radius `16px`, bayangan `--shadow-lg`. Menggunakan pasangan warna status semantik (`-surface` dan `-text`). Toast feedback jawaban dan error menggunakan `role="alert"`.
- **Progress Bar:** Tinggi `12px` di Gameplay (`8px` di halaman umum), `border-radius: var(--radius-full)`, menganimasikan `transform: scaleX()` untuk performa 60fps. Wajib menyertakan `role="progressbar"`, `aria-valuemin="0"`, `aria-valuemax="100"`, dan `aria-valuenow`.

### 5.3 Spesifikasi Komponen Khusus Gameplay (Solusi Temuan #10)

1. **`QuestionCard`:**
   - Kontainer terpusat dengan lebar maksimal **`760px`** (`--question-card-max`), `border-radius: var(--radius-xl)` (`24px`), latar `#FFFFFF`, `border: var(--border-default)`, `box-shadow: var(--shadow-md)`, `padding: 24px` (`16px` di mobile).
   - Slot media/gambar di dalam `QuestionCard` dibatasi `max-height: 220px; width: 100%; object-fit: contain; border-radius: var(--radius-md);` agar tidak menyebabkan *layout shift* atau menutupi tombol jawaban.

2. **`AnswerOptionButton`:**
   - Tinggi minimal **`56px`** (`--answer-option-min-height`), `padding: 12px 16px`, `border-radius: var(--radius-lg)` (`16px`), `border: 2px solid #E1EAF7`, latar `#FFFFFF`, `box-shadow: var(--shadow-sm)`.
   - **Tata Letak Internal:** Badge alfabet (`A`, `B`, `C`, `D` — ukuran `32 × 32px`, `border-radius: 8px`, teks `14px` tebal) di sisi kiri → Teks jawaban (`--text-body-lg` `18px`, rata kiri) di tengah → Slot ikon status tetap (`24 × 24px`) di sisi kanan.
   - **Siklus Warna Feedback Status:**
     - *Selected (Dipilih):* Border `#246BFD`, latar `#EAF3FF`, badge alfabet berlatar `#246BFD` dengan teks putih.
     - *Processing (Sedang Memproses ke Server):* Border `#F5B942`, latar kuning lembut `--color-warning-surface` (`#FEF6E6`), teks `--color-warning-text` (`#8C5E0A`), dengan spinner `Loader2` (`20px`) di slot kanan. Seluruh opsi dikunci sementara (`aria-disabled="true"`).
     - *Correct (Jawaban Benar):* Border `#17B889`, latar hijau `--color-success-surface` (`#E6F9F3`), teks `--color-success-text` (`#0D6E52`), ikon `CheckCircle2` (`24px`) di slot kanan.
     - *Incorrect (Jawaban Salah):* Border `#EF5B69`, latar merah `--color-error-surface` (`#FDECEE`), teks `--color-error-text` (`#A62633`), ikon `XCircle` (`24px`) di slot kanan.

3. **`TimerChip`:**
   - Posisi sticky di pojok kanan atas bar gameplay, tinggi `40px`, `padding: 0 16px`, `border-radius: var(--radius-full)`, menggunakan font tabular **Inter** (`font-variant-numeric: tabular-nums`, `16px`, `font-weight: 700`) dengan ikon `Clock` (`18px`).
   - **Aturan Perubahan State Waktu:**
     - **Normal (`> 10 detik`):** Latar `--color-primary-subtle` (`#EAF3FF`), teks `--color-primary-hover` (`#1649B8`).
     - **Peringatan (`< 10 detik`):** Berubah menjadi oranye/kuning peringatan — latar `--color-warning-surface` (`#FEF6E6`), teks `--color-warning-text` (`#8C5E0A`), ikon `AlertTriangle`.
     - **Kritis (`< 5 detik`):** Berubah menjadi merah kritis — latar `--color-error-surface` (`#FDECEE`), teks `--color-error-text` (`#A62633`), dengan efek berkedip halus (`opacity: 1` ke `0.65`, otomatis statis jika `prefers-reduced-motion: reduce`).

4. **`OfflineRecoveryBanner`:**
   - Jika koneksi internet siswa terputus saat kuis sedang berjalan, tampilkan modal/banner peringatan di lapisan `--z-toast` dengan ikon `WifiOff`, pesan *"Koneksi internet terputus. Jawabanmu yang sudah masuk tetap aman."*, dan tombol aksi **"Sambungkan Kembali"** tanpa mereset progres soal yang sudah tersimpan di penyimpanan lokal/sesi. Timer soal dijeda sementara selama proses rekoneksi.

---

## 6. Standar Empty State, Error State & Loading Pattern (Solusi Temuan #13 & #14)

### 6.1 Layout Standar `EmptyState` & `ErrorState`

Digunakan ketika daftar aktivitas kosong, pencarian template tidak menemukan hasil, atau pemuatan data gagal:

1. **Lingkaran Ilustrasi Ikon:** Kontainer bulat berdiameter **`64px`** (`width: 64px; height: 64px; border-radius: var(--radius-full);`), berlatar `#EAF3FF` (`--color-primary-subtle`) untuk `EmptyState` atau `#FDECEE` (`--color-error-surface`) untuk `ErrorState`, dengan ikon Lucide berukuran **`32px`** di tengahnya.
2. **Judul (`<h3>`):** Menggunakan token `--text-h3` (`20px`, `font-weight: 700`), warna teks `#15284B` (`--color-text-primary`), margin atas `16px`.
3. **Deskripsi Bantuan Singkat:** Menggunakan token `--text-body-md` (`16px`), warna teks `#52637A` (`--color-text-secondary`), lebar maksimal `42ch`, rata tengah, margin atas `8px`.
4. **Tombol Aksi Utama (CTA):** Menggunakan komponen `Button` varian `primary` ukuran `md` (`44px`), margin atas `24px` (contoh label: **"Buat Aktivitas Pertama"** untuk layar kosong, atau **"Coba Lagi"** untuk pemulihan error).

### 6.2 Aturan Penggunaan Spinner vs Skeleton (Solusi Temuan #14)

- **Gunakan `Skeleton`:** Saat memuat struktur halaman awal, daftar kartu katalog template (tampilkan 6 kartu skeleton), tabel nilai analitik (tampilkan 8 baris skeleton setinggi `48px`), atau `QuestionCard` yang sedang mengambil data soal pertama. Ukuran skeleton wajib identik dengan komponen asli agar `Cumulative Layout Shift (CLS) = 0`.
- **Gunakan `Spinner` (`Loader2`):** Hanya untuk aksi lokal berdurasi pendek di dalam tombol (saat submit form, simpan draf, ekspor CSV) atau di dalam slot kanan `AnswerOptionButton` ketika memvalidasi jawaban.

---

## 7. Spesifikasi Modul & Alur Halaman Fitur (Solusi Temuan #07, #10, #15)

### 7.1 Beranda & Katalog Template (`/templates`)

- **Bagian Atas:** Judul halaman (`<h1>`), kolom pencarian (`Input` dengan ikon `Search`, lebar maksimal `480px`), diikuti baris chip filter kategori mata pelajaran yang menggunakan palet warna kategori (§2.1.C).
- **Grid Kartu Template:** Mengikuti aturan responsif §3.1 (Mobile 1 kolom, Tablet 2 kolom dengan `gap: 16px`, Desktop 3–4 kolom dengan `gap: 24px`).
- **Isi `TemplateCard`:** Thumbnail rasio `16:9` di atas, badge kategori mata pelajaran (dengan warna `-surface` dan `-text` kategori), judul template (`--text-h3`), deskripsi singkat 2 baris (`--text-body-sm`, `#52637A`), dan informasi jumlah soal/estimasi durasi di bagian footer kartu.

### 7.2 Modul Creator Studio (`/creator/[activityId]`) — (Solusi Temuan #07)

Creator Studio adalah area kerja guru untuk menyusun aktivitas. Spesifikasi tata letak dan validasinya dikunci sebagai berikut:

#### A. Tata Letak Dua Kolom Desktop (`≥ 900px`) & Tab Mobile (`< 900px`)

- **Pada Layar Desktop (`≥ 900px`):** Menggunakan layout dua kolom berdampingan di dalam `PageContainer` (`max-width: 1280px`, `gap: 24px`):
  1. **Kolom Kiri — Panel Editor Form (Lebar 60%):**
     - **Daftar Navigasi Butir Soal:** Baris nomor soal horizontal atau daftar urut di bagian atas yang mendukung penambahan soal (**"+ Tambah Soal"**), duplikasi, pengurutan ulang, dan penghapusan butir soal (minimal harus ada 1 soal dalam satu aktivitas).
     - **Form Editor Pertanyaan:** Input judul/teks pertanyaan (`Textarea` minimal tinggi `96px`, wajib diisi, maks 300 karakter dengan penghitung karakter).
     - **Uploader Gambar Soal:** Area unggah gambar (`drag-and-drop` atau pilih berkas) dengan pratinjau rasio `16:9`, batas ukuran maksimal **2 MB** (`.jpg`, `.png`, `.webp`), beserta tombol hapus gambar dan input teks alternatif (`alt`).
     - **Daftar Pilihan Jawaban:** Mendukung **minimal 2 opsi dan maksimal 6 opsi jawaban**. Setiap baris opsi terdiri dari:
       - Badge huruf (`A` s/d `F`),
       - `Input` teks jawaban (`height: 44px`, wajib diisi),
       - **Radio Button Penentu Jawaban Benar** (`44 × 44px` area sentuh, berlabel *"Tandai sebagai jawaban benar"*),
       - `IconButton` hapus opsi (`Trash2`, nonaktif jika jumlah opsi tersisa 2).
     - **Pengaturan Durasi Soal:** `Select` batas waktu per soal (`10 detik`, `20 detik`, `30 detik`, `60 detik`, atau `Tanpa Timer`).
  2. **Kolom Kanan — Live Preview Panel (Lebar 40%, `position: sticky; top: 88px`):**
     - Menampilkan bingkai simulasi layar ponsel siswa (`360 × 640px` proporsional) yang merender `QuestionCard`, gambar, `TimerChip`, dan `AnswerOptionButton` secara *real-time* setiap kali guru mengetik perubahan di kolom kiri.
     - Dilengkapi toggle **"Uji Coba Interaktif"** agar guru dapat mengklik opsi jawaban di dalam preview untuk memeriksa umpan balik benar/salah.
- **Pada Layar Mobile & Tablet (`< 900px`):** Kedua kolom digabung menggunakan komponen `Tabs` di bagian atas: **Tab 1: "Edit Soal"** dan **Tab 2: "Pratinjau Siswa"**, dilengkapi *ActionBar* sticky di bagian bawah layar.

#### B. Aturan Validasi & Unsaved Changes Warning

- **Banner Perubahan Belum Disimpan (*Unsaved Changes Warning*):** Jika terdapat modifikasi pada form yang belum disimpan ke server, tampilkan banner peringatan sticky di bagian atas editor (latar `--color-warning-surface` `#FEF6E6`, teks `--color-warning-text` `#8C5E0A`, ikon `AlertTriangle`) dengan teks *"Ada perubahan yang belum disimpan"* dan tombol **"Simpan Perubahan"**. Jika guru mencoba menutup tab atau berpindah rute, munculkan dialog konfirmasi agar data tidak hilang.
- **Validasi Sebelum Terbit:** Aktivitas tidak dapat diterbitkan (`Terbitkan Aktivitas`) apabila masih ada butir soal dengan teks pertanyaan kosong, opsi jawaban kosong, atau belum memiliki tepat satu opsi yang ditandai sebagai jawaban benar. Tampilkan ringkasan error secara inline pada nomor soal yang bermasalah.

### 7.3 Modul Gameplay & Mekanika Operasional (`/play/[sessionId]`) — (Solusi Temuan #06 & #10)

1. **Bar Atas Gameplay:** Tinggi `56px`, berisi tombol **"Keluar"** (`ghost`, memunculkan modal konfirmasi sebelum keluar), `ProgressBar` dengan label `"Soal X dari Y"`, dan `TimerChip` di pojok kanan atas.
2. **Area Utama Soal:** `QuestionCard` (`max-width: 760px`) berada di tengah dengan daftar `AnswerOptionButton` (`min-height: 56px`) di bawahnya.
3. **Dukungan Navigasi Keyboard Penuh:** Siswa yang menggunakan laptop/komputer dapat memilih jawaban dengan menekan tombol angka **`1`, `2`, `3`, `4`, `5`, `6`** atau tombol huruf **`A`, `B`, `C`, `D`, `E`, `F`** pada keyboard, serta menekan **`Enter`** atau **`Space`** untuk mengonfirmasi dan melanjutkan ke soal berikutnya saat `FeedbackBanner` tampil.
4. **Alur Transisi & Penyelesaian:**
   - Saat jawaban dipilih, tombol berubah ke state *Processing* (kuning `#FEF6E6`) hingga server mengonfirmasi hasil.
   - Setelah terkonfirmasi, tampilkan state *Correct* (hijau) atau *Incorrect* (merah) beserta `FeedbackBanner` dan tombol **"Lanjut"**.
   - Pada akhir permainan, tampilkan kartu `ResultSummary` dengan angka skor `--text-display`, statistik ringkas (Jumlah Benar, Jumlah Salah, Rata-Rata Waktu), dan animasi confetti (hanya jika skor ≥ 75%, maks 2,5 detik, dan `prefers-reduced-motion` tidak aktif).

### 7.4 Modul Results & Analytics (`/results/[activityId]`) — (Solusi Temuan #15)

Halaman rekap nilai dan analitik untuk guru wajib memuat tiga komponen utama berikut:

1. **Baris Kartu Ringkasan Analitik (Summary Cards):**
   - Ditampilkan di bagian paling atas dalam grid 3 kolom di desktop (1 kolom di mobile):
     1. **Rata-Rata Skor Kelas:** Angka utama menggunakan `--text-display` (tabular Inter), dilengkapi badge perbandingan ketuntasan.
     2. **Soal Paling Sulit:** Menampilkan nomor dan cuplikan teks butir soal dengan persentase jawaban benar terendah beserta tautan cepat untuk meninjau soal tersebut.
     3. **Tingkat Ketuntasan:** Persentase siswa yang mencapai skor ≥ 75% beserta jumlah total partisipan (`X dari Y siswa tuntas`).

2. **Toolbar Filter, Pencarian & Ekspor CSV:**
   - Berisi `Input` pencarian nama siswa di sisi kiri, filter status ketuntasan (`Semua`, `Tuntas`, `Perlu Bimbingan`), dan tombol **"Ekspor CSV"** (`variant="outline"`, ikon `Download`) di sisi kanan.
   - Saat tombol **"Ekspor CSV"** diklik, tombol masuk ke state *Loading* (`aria-busy="true"`, menampilkan spinner `Loader2` dan teks `"Mengekspor..."`), lalu memunculkan `Toast` varian `success` (*"Berkas CSV nilai kelas berhasil diunduh"*) setelah pengunduhan selesai.

3. **Spesifikasi Data Table Nilai Siswa:**
   - **Kepadatan & Tipografi Tabel:** Tinggi setiap baris data dan header dikunci pada **`48px`** (`--table-row-height: 48px`), menggunakan font **Inter** **`14px`** (`--text-data`) dengan `font-variant-numeric: tabular-nums` untuk seluruh kolom angka (Skor, Benar/Salah, Durasi, Waktu Selesai).
   - **Responsivitas Mobile (Sticky First Column):** Pada layar sempit (`< 600px`), kontainer tabel memiliki `overflow-x: auto`, dan **kolom pertama (Nama Siswa) wajib memiliki `position: sticky; left: 0; z-index: 10; background: var(--color-surface);`** dengan garis bayangan kanan tipis agar nama siswa tetap terlihat saat guru menggeser kolom nilai ke kanan.
   - **Sorting & Pagination:** Kolom *Nama Siswa*, *Skor*, dan *Waktu Pengerjaan* mendukung pengurutan naik/turun (`aria-sort="ascending" | "descending"`). Pagination berada di bawah tabel dengan pilihan 10 / 25 / 50 baris per halaman.

---

## 8. Aturan Operasional Animasi & Motion (Solusi Temuan #12 & #18)

1. **Pembagian Peran CSS Murni vs Library `Motion for React`:**
   - **Wajib menggunakan CSS Transition murni:** Untuk seluruh interaksi mikro komponen seperti efek hover tombol/kartu, perubahan warna border input, focus ring, active press (`scale(0.98)`), dan progress bar.
   - **Gunakan `Motion for React` (Framer Motion) hanya untuk:** Transisi pergantian antar-butir soal di Gameplay (`--duration-normal: 240ms`, `--ease-out`), animasi mount/unmount `Modal` dan `BottomSheet` (`--duration-slow: 350ms`), serta tata letak daftar soal yang diurutkan ulang di Creator Studio.
2. **Properti yang Diizinkan untuk Dianimasikan:** Hanya boleh menganimasikan properti komposit GPU (`transform` dan `opacity`). Dilarang menganimasikan `width`, `height`, `top`, `left`, atau `margin` karena memicu *layout thrashing* pada perangkat seluler kelas bawah.
3. **Aturan Ketat Animasi Perayaan (Confetti):** Hanya boleh dipicu satu kali pada layar `ResultSummary` jika skor akhir siswa **≥ 75%**, durasi maksimal **2,5 detik**, menggunakan maksimal 60 partikel ringan, dan **wajib dibatalkan sepenuhnya** apabila pengguna mengaktifkan `prefers-reduced-motion: reduce`.

---

## 9. Standar Aksesibilitas & Acceptance Criteria (WCAG 2.2 Level AA) (Solusi Temuan #06)

Setiap fitur dan komponen dinyatakan lulus uji (*Definition of Done*) hanya jika memenuhi kriteria penerimaan berikut:

1. **Focus Indicator Terlihat Jelas:** Seluruh elemen interaktif wajib menampilkan `:focus-visible { outline: 3px solid #246BFD; outline-offset: 2px; }` saat dinavigasi dengan tombol `Tab`. Dilarang menulis `outline: none` tanpa pengganti yang memenuhi kontras minimal 3:1.
2. **Minimum Touch Target:** Seluruh tombol, input, item navigasi, radio, checkbox, dan chip memiliki area sentuh minimal **`44 × 44px`**. Khusus tombol opsi jawaban kuis (`AnswerOptionButton`), tinggi minimal adalah **`56px`**.
3. **Dukungan Navigasi Keyboard Penuh:**
   - Urutan `Tab` mengikuti alur visual dari atas ke bawah dan kiri ke kanan.
   - Layar Gameplay wajib merespons penekanan tombol keyboard `1, 2, 3, 4` atau `A, B, C, D` untuk memilih opsi jawaban, serta `Enter` untuk lanjut.
   - Komponen `Modal` dan `BottomSheet` mengunci fokus di dalam dialog (*focus trap*), menutup dialog saat tombol `Escape` ditekan, dan mengembalikan fokus ke tombol pemicu awal.
4. **Atribut Semantik & ARIA Roles:**
   - Gunakan `role="progressbar"` dengan `aria-valuenow`, `aria-valuemin="0"`, dan `aria-valuemax="100"` pada bar progres soal.
   - Gunakan `role="alert"` pada toast feedback jawaban dan banner error kritis agar langsung dibacakan oleh pembaca layar (*screen reader*).
   - Indikator status (benar, salah, waktu hampir habis, perubahan belum disimpan) wajib menyertakan **ikon + label teks**, tidak pernah hanya mengandalkan perbedaan warna semata.

---

## 10. Struktur Folder & Komponen Frontend (Solusi Temuan #03 & #20)

Seluruh kode antarmuka pada proyek Next.js (App Router + TypeScript) diorganisasikan ke dalam arsitektur direktori berikut:

```text
src/
├── styles/
│   ├── tokens.css                 # Sumber kebenaran CSS Custom Properties (§2.9)
│   └── globals.css                # Reset dasar, import tokens.css, dan utilitas aksesibilitas
├── components/
│   ├── ui/                        # Komponen dasar (Atomic UI — wajib 8 state interaktif)
│   │   ├── Button.tsx             # Varian: primary, secondary, outline, ghost, danger (sm/md/lg)
│   │   ├── IconButton.tsx         # Tombol ikon dengan kewajiban prop aria-label
│   │   ├── Input.tsx              # Tinggi 44px, radius 12px, integrasi label & error message
│   │   ├── Textarea.tsx           # Input teks multi-baris dengan penghitung karakter
│   │   ├── Select.tsx             # Select native bergaya token dengan ikon ChevronDown
│   │   ├── Checkbox.tsx           # Area sentuh 44x44px, visual 24x24px
│   │   ├── Radio.tsx              # Area sentuh 44x44px, visual 24x24px
│   │   ├── Switch.tsx             # Toggle switch 52x32px dengan role="switch"
│   │   ├── Card.tsx               # Radius 16px, padding 20px, varian statis & interaktif
│   │   ├── Badge.tsx              # Pill badge status & kategori mata pelajaran
│   │   ├── Chip.tsx               # Chip filter interaktif dengan aria-pressed & ikon Check
│   │   ├── Modal.tsx              # Dialog desktop & BottomSheet otomatis di mobile (<600px)
│   │   ├── Toast.tsx              # Notifikasi lapisan z-toast (1000) dengan role="alert"/"status"
│   │   ├── Tabs.tsx               # Navigasi tab dengan dukungan tombol panah keyboard
│   │   ├── DataTable.tsx          # Baris 48px, font Inter tabular, sticky first column di mobile
│   │   ├── Pagination.tsx         # Kontrol halaman tabel dengan target sentuh >= 44px
│   │   ├── ProgressBar.tsx        # Bar progres berbasis scaleX dengan atribut ARIA lengkap
│   │   ├── Skeleton.tsx           # Placeholder loading bebas layout shift
│   │   ├── EmptyState.tsx         # Lingkaran ikon 64px (#EAF3FF), judul H3, deskripsi, CTA
│   │   └── ErrorState.tsx         # Lingkaran ikon 64px (#FDECEE), judul H3, deskripsi, tombol Coba Lagi
│   ├── layout/                    # Komponen kerangka halaman & navigasi
│   │   ├── PageContainer.tsx      # Kontainer max-width 1280px dengan gutter responsif
│   │   ├── Header.tsx             # Top Header (56px mobile / 64px desktop)
│   │   ├── BottomNav.tsx          # 4 menu utama (Beranda, Template, Aktivitas Saya, Profil)
│   │   └── SkipLink.tsx           # Tautan aksesibilitas "Lewati ke konten utama"
│   ├── creator/                   # Komponen khusus Modul Creator Studio (§7.2)
│   │   ├── CreatorWorkspace.tsx   # Layout split 60% Form Editor & 40% Sticky Live Preview
│   │   ├── QuestionForm.tsx       # Editor teks soal, gambar (16:9, max 2MB), dan 2-6 opsi jawaban
│   │   ├── LivePreviewPanel.tsx   # Simulator layar siswa real-time
│   │   └── UnsavedChangesBanner.tsx # Peringatan perubahan belum disimpan
│   ├── gameplay/                  # Komponen khusus Modul Gameplay (§5.3 & §7.3)
│   │   ├── QuestionCard.tsx       # Kontainer soal max-width 760px, gambar max-height 220px
│   │   ├── AnswerOptionButton.tsx # Tinggi min 56px, shortcut keyboard 1-6 / A-F, 4 state warna
│   │   ├── TimerChip.tsx          # Timer sticky tabular Inter (Normal, <10s Oranye, <5s Merah)
│   │   ├── FeedbackBanner.tsx     # Banner hasil per soal + tombol Lanjut
│   │   ├── OfflineRecoveryBanner.tsx # Penanganan putus koneksi tanpa reset progres
│   │   └── ResultSummary.tsx      # Kartu skor akhir + confetti bersyarat (skor >= 75%)
│   └── results/                   # Komponen khusus Modul Results & Analytics (§7.4)
│       ├── AnalyticsSummaryCards.tsx # Rata-rata Skor, Soal Tersulit, Tingkat Ketuntasan
│       ├── ResultsTable.tsx       # Tabel nilai siswa dengan kolom nama sticky
│       └── ExportCsvButton.tsx    # Tombol ekspor CSV dengan state loading & notifikasi toast
```

---

## 11. Instruksi & Guardrails untuk AI Coding Tools (AI Coding Rules) (Solusi Temuan #22)

Bagian ini adalah **instruksi sistem wajib** bagi seluruh asisten coding AI (Cursor, GitHub Copilot, Claude Code, Windsurf, dsb.) yang menulis atau memodifikasi kode di repositori **Brainwall**:

1. **Strict Token Usage (Larangan Nilai Hardcoded):**
   - **DILARANG KERAS** menuliskan kode warna heksadesimal (seperti `#246BFD`, `#FFFFFF`, `#71829E`), ukuran piksel acak (`padding: 18px`, `border-radius: 14px`), atau bayangan manual langsung di dalam file `.tsx` maupun `.css`.
   - Seluruh properti visual **WAJIB** menggunakan CSS Custom Properties dari `src/styles/tokens.css` atau kelas utilitas semantik dari `tailwind.config.ts` (contoh: `bg-surface`, `text-text-secondary`, `rounded-lg`, `p-space-4`, `shadow-sm`).

2. **Component Reuse First (Kewajiban Menggunakan Komponen Inti):**
   - Sebelum membuat elemen `<button>`, `<input>`, `<dialog>`, atau tabel baru, AI **WAJIB** memeriksa dan mengimpor komponen yang sudah ada di `@/components/ui/`. Dilarang membuat komponen duplikat di dalam folder fitur.

3. **Deterministic Fallback (Larangan Menebak Spesifikasi):**
   - Jika terdapat kebutuhan tata letak atau komponen yang detail visualnya tidak disebutkan secara eksplisit pada prompt pengguna, AI **dilarang mengarang gaya baru** dan wajib menggunakan nilai fallback deterministik yang terkunci berikut:
     - Latar kontainer: `var(--color-surface)` (`#FFFFFF`)
     - Border kontainer: `var(--border-default)` (`1px solid #E1EAF7`)
     - Radius kontainer: `var(--radius-lg)` (`16px`)
     - Padding internal kontainer: `var(--space-4)` (`16px` di mobile) / `var(--space-6)` (`24px` di desktop)
     - Jarak antar-elemen (gap): `var(--space-4)` (`16px`)
     - Ukuran teks default: `var(--text-body-md)` (`1rem` / `16px`, `Nunito`)
     - Tinggi kontrol interaktif: `var(--control-md)` (`44px`)

4. **Kepatuhan Penamaan & Aksesibilitas Otomatis:**
   - AI tidak boleh pernah menuliskan kata `"EduPlay"` di bagian mana pun dari kode.
   - Setiap kali AI merender ikon dari `lucide-react` di dalam tombol tanpa teks, AI wajib menyertakan atribut `aria-label` dalam Bahasa Indonesia.

---

## 12. Tata Kelola Design System (Governance & Versioning) (Solusi Temuan #21)

1. **Kepemilikan & Persetujuan Perubahan (Ownership):**
   - Dokumen desain dan file `src/styles/tokens.css` dikelola bersama oleh **Lead Product Designer** dan **Lead Frontend Engineer**.
   - Setiap penambahan token warna baru, perubahan skala tipografi, atau pembuatan komponen baru di `@/components/ui/` **WAJIB** melalui:
     1. Uji rasio kontras otomatis/manual terhadap standar **WCAG 2.2 Level AA** (minimal `4.5:1` untuk teks normal dan `3.0:1` untuk teks besar/batas komponen),
     2. Pemeriksaan ukuran target sentuh (`≥ 44 × 44px`),
     3. Persetujuan (*approval*) pada Pull Request oleh Lead Frontend Engineer.

2. **Aturan Semantic Versioning (`MAJOR.MINOR.PATCH`):**
   - **MAJOR (`v3.0.0`):** Perubahan arsitektur token, perombakan spesifikasi komponen inti, atau perubahan yang membutuhkan penyesuaian kode di banyak halaman.
   - **MINOR (`v3.1.0`):** Penambahan komponen baru, varian baru, atau token kategori baru yang bersifat *backward-compatible*.
   - **PATCH (`v3.0.1`):** Perbaikan salah ketik dokumentasi, klarifikasi microcopy, atau perbaikan bug kontras/CSS tanpa mengubah nama token.

3. **Penanganan Komponen Usang (*Deprecation Policy*):**
   - Token atau prop komponen yang akan dihapus wajib ditandai dengan anotasi `@deprecated` di TypeScript dan dicatat pada bagian *Changelog* minimal selama **1 siklus rilis minor** sebelum dihapus sepenuhnya dari basis kode.

---

## Lampiran A: Matriks Penuntasan 23 Temuan Audit Konsolidasi

| No | Topik Permasalahan Audit | Tingkat | Status di v3 | Lokasi Penyelesaian di desing-revision-v3.md |
| :---: | :--- | :---: | :---: | :--- |
| **01** | Inkonsistensi Nama Produk (Brainwall vs EduPlay) | **Kritis (P0)** | **Selesai Tuntas** | §1.1 & §11.4 (Dikunci tunggal: **Brainwall**). |
| **02** | Ketiadaan Type Scale Terukur | **Kritis (P0)** | **Selesai Tuntas** | §2.3 & §2.9 (`--text-display` s/d `--text-caption` sesuai skala audit). |
| **03** | Komponen UI Tanpa Spesifikasi & State | **Kritis (P0)** | **Selesai Tuntas** | §5.2 & §10 (Button 5 varian termasuk `outline`, Input 44px, Card 20px, pohon folder). |
| **04** | Nilai Token Berupa Rentang (Ambigu) | **Kritis (P0)** | **Selesai Tuntas** | §2.5 & §2.9 (`--radius-sm/md/lg/xl/full` dengan nilai piksel tunggal pasti). |
| **05** | Kegagalan Rasio Kontras (WCAG AA) | **Kritis (P0)** | **Selesai Tuntas** | §2.1 & §2.2 (`#52637A` 6.08:1 + pasangan `--color-*-surface` & `--color-*-text`). |
| **06** | Acceptance Criteria Aksesibilitas Nihil | **Kritis (P0)** | **Selesai Tuntas** | §9 (Target WCAG 2.2 AA, focus ring 3px, touch target 44px/56px, keyboard 1-4/A-D, ARIA). |
| **07** | Spesifikasi Alur Creator Studio Hilang | **Kritis (P0)** | **Selesai Tuntas** | §7.2 (Split layout 60% form + 40% sticky preview, validasi 2-6 opsi, unsaved banner). |
| **08** | Layout Grid & Responsivitas Ambigu | **Mayor (P1)** | **Selesai Tuntas** | §3.1 & §4.1 (`max-width: 1280px`, grid 1 / 2 / 3–4 kolom, arsitektur Header & BottomNav). |
| **09** | Ketiadaan Sistem Elevation, Border & Z-Index | **Mayor (P1)** | **Selesai Tuntas** | §2.6 & §2.9 (`--border-default/focus`, `--shadow-sm/md/lg/focus`, `--z-*` hingga 1000). |
| **10** | Spesifikasi Mekanika Gameplay Belum Operasional | **Mayor (P1)** | **Selesai Tuntas** | §5.3 & §7.3 (`QuestionCard` 760px, `AnswerOptionButton` 56px, `TimerChip`, `OfflineRecoveryBanner`). |
| **11** | Skala Spacing Terbatas hingga 32px | **Mayor (P1)** | **Selesai Tuntas** | §2.4 & §2.9 (Diperluas `--space-1` `4px` s/d `--space-16` `64px` dengan panduan semantik). |
| **12** | Motion Tanpa Easing & Aturan Operasional | **Mayor (P1)** | **Selesai Tuntas** | §2.7 & §8 (`150ms`/`240ms`/`350ms`, `cubic-bezier`, aturan CSS vs Motion for React). |
| **13** | Ketiadaan Sistem Ikon & Empty/Error State | **Mayor (P1)** | **Selesai Tuntas** | §2.8 & §6.1 (**Lucide Icons** terkunci, pola lingkaran 64px `#EAF3FF`/`#FDECEE` + CTA). |
| **14** | Pola Interaksi State Belum Komprehensif | **Mayor (P1)** | **Selesai Tuntas** | §5.1 & §6.2 (Matriks 8 State Interaktif wajib + aturan pemisahan Spinner vs Skeleton). |
| **15** | Spesifikasi Results & Analytics Kurang Detail | **Mayor (P1)** | **Selesai Tuntas** | §7.4 (3 kartu ringkasan, tabel tinggi 48px Inter, kolom nama sticky mobile, Ekspor CSV). |
| **16** | Ambiguitas Font Alternatif (Font Drift) | **Mayor (P1)** | **Selesai Tuntas** | §2.3 (Plus Jakarta Sans & Poppins dihapus; terkunci hanya **Nunito** & **Inter**). |
| **17** | Navigation Architecture Belum Lengkap | **Mayor (P1)** | **Selesai Tuntas** | §4.1 & §4.2 (4 menu: *Beranda, Template, Aktivitas Saya, Profil*, role Guru/Siswa, sembunyi saat Gameplay). |
| **18** | Instruksi Kualitatif Subjektif Tanpa Metrik | **Minor (P2)** | **Selesai Tuntas** | §1.2 & §8.3 (Metrik CSS pasti untuk hover, kartu ringkas, touch target, confetti ≥75% maks 2,5s). |
| **19** | Microcopy & Tone of Voice Belum Diatur | **Minor (P2)** | **Selesai Tuntas** | §1.3 (Kamus istilah resmi, perbedaan nada bicara Siswa vs Guru, standar label tombol CTA). |
| **20** | Format Token Belum Machine-Readable | **Minor (P2)** | **Selesai Tuntas** | §2.9 (Kode siap pakai `src/styles/tokens.css` dan `tailwind.config.ts`). |
| **21** | Ketiadaan Governance Design System | **Minor (P2)** | **Selesai Tuntas** | §12 (Prosedur persetujuan token baru, uji WCAG AA, semantic versioning, kebijakan deprecate). |
| **22** | Batasan AI Coding Tools Belum Ada (Guardrails) | **Minor (P2)** | **Selesai Tuntas** | §11 (Aturan *Strict Token Usage*, *Component Reuse*, dan *Deterministic Fallback*). |
| **23** | Ketiadaan Palet Aksen Kategori & Dark Mode | **Opsional (P3)** | **Selesai Tuntas** | §2.1.C & §2.9 (4 aksen kategori teruji kontras + alias fungsional & blok `[data-theme="dark"]`). |

---

## Lampiran B: Checklist Verifikasi Rilis (Definition of Done)

Sebelum menggabungkan (*merge*) Pull Request fitur UI ke branch utama, pastikan seluruh daftar periksa berikut bernilai **Lulus (✔)**:

- [ ] Tidak ada satu pun kemunculan teks `"EduPlay"` di UI, judul halaman, maupun kode.
- [ ] Seluruh warna, ukuran teks, padding, radius, shadow, dan z-index memanggil token dari `tokens.css` / `tailwind.config.ts` (nol nilai hex/px liar).
- [ ] Hanya font **Nunito** dan **Inter** yang dimuat di jaringan; angka pada timer, skor, dan tabel memakai `tabular-nums`.
- [ ] Seluruh teks sekunder menggunakan `#52637A` dan seluruh badge/banner status menggunakan pasangan `-surface` dan `-text` yang lolos kontras WCAG 2.2 AA.
- [ ] Seluruh komponen interaktif memiliki minimal 8 state (Default, Hover, Focus-Visible, Active, Disabled, Loading, Error, Selected) dan ukuran target sentuh minimal `44 × 44px` (`56px` untuk opsi jawaban gameplay).
- [ ] Navigasi `BottomNav` berisi 4 menu (*Beranda, Template, Aktivitas Saya, Profil*), hanya tampil di `< 600px`, dan otomatis tersembunyi di layar Gameplay.
- [ ] Layar Gameplay dapat dimainkan sepenuhnya menggunakan keyboard (`1–6` atau `A–F`, `Enter`, `Tab`) dan memiliki `OfflineRecoveryBanner`.
- [ ] Creator Studio menampilkan split layout 60%/40% di desktop dengan pratinjau langsung serta peringatan perubahan yang belum disimpan.
- [ ] Halaman Results menampilkan 3 kartu ringkasan, tabel dengan tinggi baris `48px` dan kolom nama siswa *sticky* di layar ponsel, serta tombol Ekspor CSV ber-state loading.
