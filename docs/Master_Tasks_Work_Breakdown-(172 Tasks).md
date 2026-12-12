# Brainwall — Master Tasks & Work Breakdown (172 Tasks)

> **Status:** Definition of Ready (DoR) Approved · **Sprint 1 Execution Catalog**  
> **Total:** 172 Tiket Terstruktur · Diselaraskan dengan `PRD.md` v2.0, `DESIGN.md` v3.0, dan `TECH_SPEC.md` §10.

---

## 1. Ringkasan Pembagian Tim & Tanggung Jawab

| Anggota | Peran Teknis | Jumlah Tugas | Total Poin | Fokus Utama & Area Kepemilikan |
| :--- | :--- | :---: | :---: | :--- |
| **Fahmi (`m1`)** | Fullstack | 45 Tugas | 146 Pts | Toolchain Vite React, testing Vitest & Playwright, Zod schemas & RPC wrapper, MSW mock, AuthProvider, kompresi WebP & Storage uploader, CSV engine & export (anti-formula injection), WhatsApp IAB detector, Game Engine Whack-a-Mole (GPU rAF), Mode Integritas & auto-submit, beban 40 peserta, dan dokumentasi. |
| **Bagas (`m2`)** | Backend, Database & Repo Owner | 67 Tugas | 211 Pts | GitHub Repo & CI workflows, vercel.json, migrasi DDL M0001–M0005, RLS policies, Storage bucket policy, internal PL/pgSQL helpers M0006, server-side RPC functions M0007 (RPC-01 s/d RPC-19), pg_cron jobs M0009, seed data demo, rollback scripts, SQL analitik KPI, dan deploy migrasi. |
| **Padli (`m3`)** | Frontend, UI/UX & Design | 60 Tugas | 185 Pts | Design tokens (tokens.css), Tailwind config, font Nunito & Inter, komponen UI atomik & molekul, halaman auth & profil, Dashboard Aktivitas, Creator Studio split 60/40, modal impor CSV, alur buka sesi & QR code, halaman join siswa UU PDP, 3 Game Engine (Kuis, Matching Pairs, Group Sort), Leaderboard & Hasil Sesi. |

---

## 2. Tabel Ringkasan 172 Tugas

| ID | Judul Tugas | Kategori | PIC / Assignee | Prioritas | Kompleksitas | Estimasi | Status |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :---: |
| **TASK-1** | Verify project prerequisites and access | `setup` | **Bagas** (⚙️ Backend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-2** | Inisialisasi proyek Vite + React + TypeScript dengan pnpm dan Node 24 | `setup` | **Fahmi** (🚀 Fullstack) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-3** | Konfigurasi ESLint, Prettier, dan skrip pnpm standar | `setup` | **Bagas** (⚙️ Backend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-4** | Pasang tokens.css, globals.css, Tailwind 3.4, dan font self-host | `setup` | **Padli** (🎨 Frontend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-5** | Konfigurasi Vitest dan Playwright (Android 360x800, WebKit iPhone, axe-core) | `setup` | **Fahmi** (🚀 Fullstack) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-6** | Tambah AGENTS.md dan pemeriksa gaya hardcoded (guardrail DESIGN §11) | `setup` | **Padli** (🎨 Frontend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-7** | Skrip CI: ukuran bundle awal <= 180 KB gzip dan pemindai service_role | `setup` | **Bagas** (⚙️ Backend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-8** | Inisialisasi folder supabase/, .env.example, dan .gitignore aman | `setup` | **Bagas** (⚙️ Backend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-9** | Workflow GitHub Actions ci.yml untuk setiap PR | `setup` | **Bagas** (⚙️ Backend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-10** | vercel.json: rewrite SPA, cache immutable, dan header keamanan | `security` | **Bagas** (⚙️ Backend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-11** | Dependabot dan template pull request dengan aturan review | `setup` | **Bagas** (⚙️ Backend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-12** | Migrasi 1: ekstensi pgcrypto dan skema app_internal | `data-model` | **Bagas** (⚙️ Backend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-13** | Tabel profiles dan trigger handle_new_user | `data-model` | **Bagas** (⚙️ Backend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-14** | Tabel activities dengan soft delete dan trigger updated_at | `data-model` | **Bagas** (⚙️ Backend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-15** | Tabel assets untuk metadata gambar | `data-model` | **Bagas** (⚙️ Backend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-16** | Tabel sessions dengan kode unik aktif dan content_snapshot | `data-model` | **Bagas** (⚙️ Backend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-17** | Migrasi 2: participants dan participant_identities | `data-model` | **Bagas** (⚙️ Backend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-18** | Migrasi 3: attempts, attempt_answers, integrity_events | `data-model` | **Bagas** (⚙️ Backend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-19** | Migrasi 4: audit_logs, idempotency_keys, analytics_events, rate_limits | `data-model` | **Bagas** (⚙️ Backend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-20** | Migrasi 5a: RLS dan grants untuk profiles, activities, assets, sessions | `security` | **Bagas** (⚙️ Backend) | `URGENT` | `high` | 5 Poin | `backlog` |
| **TASK-21** | Migrasi 5b: RLS tabel privat peserta, identitas, dan hak EXECUTE fungsi | `security` | **Bagas** (⚙️ Backend) | `HIGH` | `high` | 5 Poin | `backlog` |
| **TASK-22** | Bucket activity-images dan kebijakan Storage | `security` | **Bagas** (⚙️ Backend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-23** | Skrip rollback manual untuk migrasi 1-5 | `data-model` | **Bagas** (⚙️ Backend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-24** | app_internal: envelope ok/err, hash token, dan generator token | `api-endpoint` | **Bagas** (⚙️ Backend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-25** | app_internal.effective_status dan aturan grace 10 menit | `api-endpoint` | **Bagas** (⚙️ Backend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-26** | app_internal.hit_rate_limit berbasis jendela per menit | `security` | **Bagas** (⚙️ Backend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-27** | app_internal.validate_content, validate_settings, dan trigger validate_activity_ready | `data-model` | **Bagas** (⚙️ Backend) | `HIGH` | `high` | 5 Poin | `backlog` |
| **TASK-28** | Daftar kata tidak pantas dan fungsi contains_profanity | `security` | **Bagas** (⚙️ Backend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-29** | app_internal.integrity_weights dan process_integrity_events | `security` | **Bagas** (⚙️ Backend) | `HIGH` | `high` | 5 Poin | `backlog` |
| **TASK-30** | Fungsi skor Kuis dan max_score semua game | `api-endpoint` | **Bagas** (⚙️ Backend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-31** | app_internal.finalize_attempt (skor_mentah, score_percent, accuracy, durasi server) | `api-endpoint` | **Bagas** (⚙️ Backend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-32** | Fungsi skor Matching Pairs dari log flips | `api-endpoint` | **Bagas** (⚙️ Backend) | `HIGH` | `high` | 5 Poin | `backlog` |
| **TASK-33** | Fungsi skor Group Sort dari log placements | `api-endpoint` | **Bagas** (⚙️ Backend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-34** | Fungsi skor Whack-a-Mole dari log taps dengan sanity check 250 ms | `api-endpoint` | **Bagas** (⚙️ Backend) | `HIGH` | `high` | 5 Poin | `backlog` |
| **TASK-35** | RPC-12 health_ping untuk keep-alive | `api-endpoint` | **Bagas** (⚙️ Backend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-36** | RPC-11 log_event dengan allowlist dan batas ukuran | `api-endpoint` | **Bagas** (⚙️ Backend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-37** | RPC-04 get_session_public | `api-endpoint` | **Bagas** (⚙️ Backend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-38** | RPC-01 create_session: validasi aktivitas, kompatibilitas game, dan pengaturan | `api-endpoint` | **Bagas** (⚙️ Backend) | `URGENT` | `high` | 5 Poin | `backlog` |
| **TASK-39** | RPC-01 create_session: kode 6 karakter dan snapshot imutabel | `api-endpoint` | **Bagas** (⚙️ Backend) | `HIGH` | `high` | 5 Poin | `backlog` |
| **TASK-40** | RPC-02 set_session_status dan transisi state machine | `api-endpoint` | **Bagas** (⚙️ Backend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-41** | RPC-05 join_session: rate limit, status sesi, dan validasi input | `api-endpoint` | **Bagas** (⚙️ Backend) | `URGENT` | `high` | 5 Poin | `backlog` |
| **TASK-42** | RPC-05 join_session: nickname unik, token peserta, dan identitas privat | `api-endpoint` | **Bagas** (⚙️ Backend) | `HIGH` | `high` | 5 Poin | `backlog` |
| **TASK-43** | RPC-06 start_attempt untuk Kuis (mulai atau lanjutkan) | `api-endpoint` | **Bagas** (⚙️ Backend) | `HIGH` | `high` | 5 Poin | `backlog` |
| **TASK-44** | RPC-07 get_attempt_state untuk pemulihan setelah refresh | `api-endpoint` | **Bagas** (⚙️ Backend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-45** | RPC-08 submit_answer: idempotensi, rate limit, dan guard | `api-endpoint` | **Bagas** (⚙️ Backend) | `URGENT` | `high` | 5 Poin | `backlog` |
| **TASK-46** | RPC-08 submit_answer: penilaian, penyimpanan, dan finalisasi | `api-endpoint` | **Bagas** (⚙️ Backend) | `HIGH` | `high` | 5 Poin | `backlog` |
| **TASK-47** | RPC-09 submit_attempt: guard, durasi server, dan finalisasi Kuis | `api-endpoint` | **Bagas** (⚙️ Backend) | `HIGH` | `high` | 5 Poin | `backlog` |
| **TASK-48** | RPC-10 get_leaderboard (hanya nickname) | `api-endpoint` | **Bagas** (⚙️ Backend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-49** | RPC-03 get_session_results untuk guru | `api-endpoint` | **Bagas** (⚙️ Backend) | `HIGH` | `high` | 5 Poin | `backlog` |
| **TASK-50** | Migrasi 7: GRANT EXECUTE eksplisit RPC gelombang 1 | `security` | **Bagas** (⚙️ Backend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-51** | RPC-06 start_attempt: payload Matching, Group Sort, Whack-a-Mole | `api-endpoint` | **Bagas** (⚙️ Backend) | `HIGH` | `high` | 5 Poin | `backlog` |
| **TASK-52** | RPC-09 submit_attempt: dispatch penilaian game non-Kuis | `api-endpoint` | **Bagas** (⚙️ Backend) | `HIGH` | `high` | 5 Poin | `backlog` |
| **TASK-53** | RPC-13 get_integrity_detail | `api-endpoint` | **Bagas** (⚙️ Backend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-54** | RPC-14 update_participant dengan audit_logs | `api-endpoint` | **Bagas** (⚙️ Backend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-55** | RPC-15 delete_session_data (hapus permanen sesi) | `api-endpoint` | **Bagas** (⚙️ Backend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-56** | RPC-16 get_item_analysis (Should) | `api-endpoint` | **Bagas** (⚙️ Backend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-57** | RPC-17 archive_attempt (Should) | `api-endpoint` | **Bagas** (⚙️ Backend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-58** | RPC-18 duplicate_activity (Should) | `api-endpoint` | **Bagas** (⚙️ Backend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-59** | RPC-19 get_my_history untuk siswa akun (Should) | `api-endpoint` | **Bagas** (⚙️ Backend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-60** | Migrasi 8: GRANT EXECUTE RPC gelombang 2 | `security` | **Bagas** (⚙️ Backend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-61** | Fungsi sweep_sessions: simpan status efektif dan tutup attempt menggantung | `api-endpoint` | **Bagas** (⚙️ Backend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-62** | Fungsi purge_retention dan purge_rate_limits | `security` | **Bagas** (⚙️ Backend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-63** | Migrasi 9: aktifkan pg_cron dan jadwalkan job | `integration` | **Bagas** (⚙️ Backend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-64** | Skrip rollback untuk migrasi 6 sampai 9 | `data-model` | **Bagas** (⚙️ Backend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-65** | supabase/seed.sql: aktivitas demo dan sesi demo per game | `data-model` | **Bagas** (⚙️ Backend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-66** | scripts/seed-demo-users.ts (lokal/staging saja) | `setup` | **Bagas** (⚙️ Backend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-67** | supabase/analytics/kpi.sql untuk KPI-02, 03, 04, 05, 12 | `integration` | **Bagas** (⚙️ Backend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-68** | Workflow keepalive.yml (health_ping tiap 3 hari) | `integration` | **Bagas** (⚙️ Backend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-69** | Validasi environment (Zod) dan klien supabase-js | `setup` | **Fahmi** (🚀 Fullstack) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-70** | Skema Zod konten (qa, pairs, groups) dan SessionSettings | `data-model` | **Fahmi** (🚀 Fullstack) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-71** | contract.ts: envelope, kode error, dan skema RPC guru serta join | `api-endpoint` | **Fahmi** (🚀 Fullstack) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-72** | contract.ts: skema RPC bermain, hasil, dan payload 4 game | `api-endpoint` | **Fahmi** (🚀 Fullstack) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-73** | Wrapper rpc(): parse envelope, peta error, dan retry idempoten | `api-endpoint` | **Fahmi** (🚀 Fullstack) | `HIGH` | `high` | 5 Poin | `backlog` |
| **TASK-74** | Strategi mock: MSW, fixture, dan VITE_USE_MOCK | `integration` | **Fahmi** (🚀 Fullstack) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-75** | Kamus microcopy: error_code ke teks Indonesia dan label CTA baku | `functional` | **Fahmi** (🚀 Fullstack) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-76** | Komponen Button dan IconButton (5 varian, 3 ukuran, 8 state) | `ui-ux` | **Padli** (🎨 Frontend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-77** | Komponen Input, Textarea, dan Select | `ui-ux` | **Padli** (🎨 Frontend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-78** | Komponen Checkbox, Radio, Switch, Chip, dan Badge | `ui-ux` | **Padli** (🎨 Frontend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-79** | Komponen Card, ProgressBar, dan Skeleton | `ui-ux` | **Padli** (🎨 Frontend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-80** | Komponen Modal/BottomSheet dan Toast | `ui-ux` | **Padli** (🎨 Frontend) | `HIGH` | `high` | 5 Poin | `backlog` |
| **TASK-81** | Komponen Tabs dengan navigasi panah keyboard | `ui-ux` | **Padli** (🎨 Frontend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-82** | Komponen DataTable dan Pagination | `ui-ux` | **Padli** (🎨 Frontend) | `HIGH` | `high` | 5 Poin | `backlog` |
| **TASK-83** | EmptyState, ErrorState, dan pembungkus ScreenState | `ui-ux` | **Padli** (🎨 Frontend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-84** | Layout: PageContainer, SkipLink, Header, dan BottomNav | `ui-ux` | **Padli** (🎨 Frontend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-85** | AuthProvider, hook role, dan guard rute | `security` | **Fahmi** (🚀 Fullstack) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-86** | Routing, code-splitting, dan halaman 404 | `functional` | **Fahmi** (🚀 Fullstack) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-87** | Halaman login guru dan siswa akun | `functional` | **Padli** (🎨 Frontend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-88** | Halaman pendaftaran guru | `functional` | **Padli** (🎨 Frontend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-89** | Halaman profil dan keluar | `functional` | **Padli** (🎨 Frontend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-90** | Reset password lewat tautan email (Should) | `functional` | **Padli** (🎨 Frontend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-91** | Integrasi RPC asli: matikan mock dan periksa kontrak di CI | `integration` | **Fahmi** (🚀 Fullstack) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-92** | Komponen QuestionCard dengan slot gambar terbatas | `ui-ux` | **Padli** (🎨 Frontend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-93** | Komponen AnswerOptionButton dengan 4 state umpan balik | `ui-ux` | **Padli** (🎨 Frontend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-94** | Komponen TimerChip dengan tiga kondisi waktu | `ui-ux` | **Padli** (🎨 Frontend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-95** | Komponen FeedbackBanner dan tombol Lanjut | `ui-ux` | **Padli** (🎨 Frontend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-96** | Dashboard Aktivitas Saya dengan lima kondisi layar | `functional` | **Padli** (🎨 Frontend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-97** | Hapus aktivitas (soft delete) dengan konfirmasi | `functional` | **Padli** (🎨 Frontend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-98** | Pencarian dan filter aktivitas (Should) | `functional` | **Padli** (🎨 Frontend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-99** | Duplikasi aktivitas (Should) | `functional` | **Padli** (🎨 Frontend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-100** | Creator Studio: muat dan simpan aktivitas serta metadata | `functional` | **Padli** (🎨 Frontend) | `HIGH` | `high` | 5 Poin | `backlog` |
| **TASK-101** | Creator qa: navigasi butir soal (tambah, duplikat, urut ulang, hapus) | `ui-ux` | **Padli** (🎨 Frontend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-102** | Creator qa: form soal dengan 2-6 opsi dan penanda jawaban benar | `ui-ux` | **Padli** (🎨 Frontend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-103** | Creator qa: LivePreviewPanel dan tab mobile Edit/Pratinjau | `ui-ux` | **Padli** (🎨 Frontend) | `HIGH` | `high` | 5 Poin | `backlog` |
| **TASK-104** | Peringatan perubahan belum disimpan | `ui-ux` | **Padli** (🎨 Frontend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-105** | Creator pairs: editor pasangan kiri-kanan | `ui-ux` | **Padli** (🎨 Frontend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-106** | Creator groups: editor grup dan item | `ui-ux` | **Padli** (🎨 Frontend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-107** | Creator: panel pengaturan aktivitas (template pengaturan) | `functional` | **Padli** (🎨 Frontend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-108** | Terbitkan Aktivitas: validasi sebelum terbit dan status siap | `functional` | **Padli** (🎨 Frontend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-109** | Utilitas kompresi gambar klien ke WebP <= 80 KB (Should) | `functional` | **Fahmi** (🚀 Fullstack) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-110** | Unggah gambar soal ke Storage dan daftarkan assets (Should) | `functional` | **Fahmi** (🚀 Fullstack) | `HIGH` | `high` | 5 Poin | `backlog` |
| **TASK-111** | Template CSV bahasa Indonesia (UTF-8 BOM, titik koma) | `functional` | **Fahmi** (🚀 Fullstack) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-112** | Parser impor: deteksi pemisah, BOM, NFC, dan batas 100 baris | `functional` | **Fahmi** (🚀 Fullstack) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-113** | Pemeta baris CSV ke item konten dengan error dan peringatan | `functional` | **Fahmi** (🚀 Fullstack) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-114** | Modal Impor CSV: unduh template, tempel teks, unggah berkas | `ui-ux` | **Padli** (🎨 Frontend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-115** | Tabel pratinjau impor dan tombol Simpan X Soal | `ui-ux` | **Padli** (🎨 Frontend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-116** | Modal Buka Sesi: pilih game, pengaturan, dan Mode Integritas | `functional` | **Fahmi** (🚀 Fullstack) | `HIGH` | `high` | 5 Poin | `backlog` |
| **TASK-117** | Panel bagikan sesi: kode besar, tautan, dan salin | `ui-ux` | **Padli** (🎨 Frontend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-118** | Modal QR Code besar di sisi klien (Should) | `functional` | **Padli** (🎨 Frontend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-119** | Telemetri teacher_flow_completed (KPI-03) | `integration` | **Fahmi** (🚀 Fullstack) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-120** | Deteksi WhatsApp In-App Browser dan flag kapabilitas | `functional` | **Fahmi** (🚀 Fullstack) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-121** | Penyimpanan aman: device_id, token peserta, dan meta sesi | `functional` | **Fahmi** (🚀 Fullstack) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-122** | Halaman /join: input kode 6 karakter dan validasi sesi | `functional` | **Padli** (🎨 Frontend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-123** | Interstisial WhatsApp IAB dengan tombol Salin Link | `ui-ux` | **Padli** (🎨 Frontend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-124** | Form gabung: pemberitahuan privasi, dua isian, dan join_session | `functional` | **Padli** (🎨 Frontend) | `HIGH` | `high` | 5 Poin | `backlog` |
| **TASK-125** | Telemetri halaman gabung: student_landing dan web_vital_lcp | `integration` | **Fahmi** (🚀 Fullstack) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-126** | Beranda: input kode cepat dan pintasan guru | `functional` | **Padli** (🎨 Frontend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-127** | Halaman Template: katalog 4 jenis game dan unduh template CSV | `ui-ux` | **Padli** (🎨 Frontend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-128** | Kerangka arena: GameEngineProps, top bar, dan registri game lazy | `functional` | **Fahmi** (🚀 Fullstack) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-129** | Rute /play/:sessionId: guard token dan pemuatan attempt | `functional` | **Fahmi** (🚀 Fullstack) | `HIGH` | `high` | 5 Poin | `backlog` |
| **TASK-130** | Layar aturan singkat dan hitung mundur 3-2-1 | `ui-ux` | **Padli** (🎨 Frontend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-131** | Konfirmasi keluar (Back, tombol Keluar) dan rotasi layar aman | `functional` | **Fahmi** (🚀 Fullstack) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-132** | Antrean kirim dengan persistensi, backoff, dan kirim ulang manual | `functional` | **Fahmi** (🚀 Fullstack) | `HIGH` | `high` | 5 Poin | `backlog` |
| **TASK-133** | OfflineRecoveryBanner dan hook status online | `ui-ux` | **Padli** (🎨 Frontend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-134** | ResultSummary dengan confetti bersyarat | `ui-ux` | **Padli** (🎨 Frontend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-135** | Layar leaderboard siswa dengan polling 15 detik | `functional` | **Padli** (🎨 Frontend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-136** | Engine Kuis: reducer, submit_answer per soal, dan pintasan keyboard | `functional` | **Padli** (🎨 Frontend) | `URGENT` | `very high` | 8 Poin | `backlog` |
| **TASK-137** | Pemulihan attempt setelah refresh atau putus singkat | `functional` | **Padli** (🎨 Frontend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-138** | Matching Pairs: papan kartu, batching ronde, dan logika buka-tutup | `functional` | **Padli** (🎨 Frontend) | `HIGH` | `high` | 5 Poin | `backlog` |
| **TASK-139** | Matching Pairs: log flips, timer, dan submit_attempt | `functional` | **Padli** (🎨 Frontend) | `HIGH` | `high` | 5 Poin | `backlog` |
| **TASK-140** | Group Sort: antrean kartu dan tap-to-place | `ui-ux` | **Padli** (🎨 Frontend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-141** | Group Sort: log placements, cek instan, dan submit_attempt | `functional` | **Padli** (🎨 Frontend) | `HIGH` | `high` | 5 Poin | `backlog` |
| **TASK-142** | Whack-a-Mole: game loop rAF dan render mole transform-only | `functional` | **Fahmi** (🚀 Fullstack) | `URGENT` | `very high` | 8 Poin | `backlog` |
| **TASK-143** | Whack-a-Mole: nyawa, skor lokal, soal, dan log ketukan | `functional` | **Fahmi** (🚀 Fullstack) | `HIGH` | `high` | 5 Poin | `backlog` |
| **TASK-144** | Whack-a-Mole: sampel frame P95 dan submit_attempt | `functional` | **Fahmi** (🚀 Fullstack) | `HIGH` | `high` | 5 Poin | `backlog` |
| **TASK-145** | Detektor integritas: tab tersembunyi, fokus, fullscreen, koneksi | `security` | **Fahmi** (🚀 Fullstack) | `HIGH` | `high` | 5 Poin | `backlog` |
| **TASK-146** | Deteksi multi-tab dengan BroadcastChannel dan kunci localStorage | `security` | **Fahmi** (🚀 Fullstack) | `HIGH` | `high` | 5 Poin | `backlog` |
| **TASK-147** | Buffer event integritas dan pengiriman berkelompok | `security` | **Fahmi** (🚀 Fullstack) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-148** | Perilaku Mode Standar dan Ketat termasuk auto-submit berbobot | `security` | **Fahmi** (🚀 Fullstack) | `URGENT` | `very high` | 8 Poin | `backlog` |
| **TASK-149** | Layar pemberitahuan pemantauan sebelum bermain | `ui-ux` | **Fahmi** (🚀 Fullstack) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-150** | Halaman Hasil /results/:sessionId dengan polling 10 detik | `functional` | **Padli** (🎨 Frontend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-151** | Kontrol sesi: tutup, buka kembali, akhiri, dan bagikan | `functional` | **Fahmi** (🚀 Fullstack) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-152** | Kartu ringkasan analitik: rata-rata, soal tersulit, ketuntasan | `ui-ux` | **Padli** (🎨 Frontend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-153** | Tabel hasil siswa: sorting, filter, pagination, dan badge verifikasi | `functional` | **Padli** (🎨 Frontend) | `HIGH` | `high` | 5 Poin | `backlog` |
| **TASK-154** | Modal rincian flag integritas per siswa | `functional` | **Padli** (🎨 Frontend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-155** | Pustaka ekspor CSV: BOM, titik koma, koma desimal, anti formula injection | `security` | **Fahmi** (🚀 Fullstack) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-156** | ExportCsvButton dengan state loading dan toast sukses | `functional` | **Fahmi** (🚀 Fullstack) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-157** | Koreksi nama asli dan nickname peserta oleh guru | `functional` | **Padli** (🎨 Frontend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-158** | Hapus Permanen Data Sesi dengan konfirmasi dua langkah | `security` | **Fahmi** (🚀 Fullstack) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-159** | Tab Analisis Soal: soal tersulit dan distribusi pengecoh (Should) | `functional` | **Padli** (🎨 Frontend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-160** | Aksi arsipkan attempt/peserta tidak valid (Should) | `functional` | **Padli** (🎨 Frontend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-161** | Akun siswa opsional: pendaftaran dan prefill identitas (Should) | `functional` | **Padli** (🎨 Frontend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-162** | Halaman /riwayat untuk siswa akun (Should) | `functional` | **Padli** (🎨 Frontend) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-163** | Instrumentasi KPI-06: skrip pengukuran beban 40 peserta dari satu IP | `integration` | **Fahmi** (🚀 Fullstack) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-164** | Lighthouse CI untuk halaman gabung (LCP KPI-04) | `setup` | **Fahmi** (🚀 Fullstack) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-165** | Deploy staging: migrasi ke Supabase #1 dan Vercel Preview | `integration` | **Bagas** (⚙️ Backend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-166** | README: setup lokal dan perintah standar | `documentation` | **Fahmi** (🚀 Fullstack) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-167** | Runbook: deploy, keep-alive, backup/restore, dan pemulihan | `documentation` | **Bagas** (⚙️ Backend) | `MEDIUM` | `medium` | 3 Poin | `backlog` |
| **TASK-168** | Panduan pengguna guru dan siswa serta panduan impor CSV | `documentation` | **Fahmi** (🚀 Fullstack) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-169** | Lembar persetujuan pemrosesan data uji coba (UU PDP) | `documentation` | **Fahmi** (🚀 Fullstack) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-170** | Kerangka QA_PILOT_REPORT.md dengan pemetaan AC ke tes | `documentation` | **Fahmi** (🚀 Fullstack) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-171** | CHANGELOG.md dan skrip demo/presentasi | `documentation` | **Fahmi** (🚀 Fullstack) | `LOW` | `low` | 2 Poin | `backlog` |
| **TASK-172** | Deploy production: migrasi ke Supabase #2 dan verifikasi kesiapan demo | `integration` | **Bagas** (⚙️ Backend) | `HIGH` | `high` | 5 Poin | `backlog` |

---

## 3. Rincian Lengkap Setiap Tugas (Scope & Acceptance Criteria)

### TASK-1: Verify project prerequisites and access

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `setup` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Verify that required database access, service accounts, tooling, service documentation, environment variable names, and login/test users are available before implementation begins (PRD §14).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] `.env.local` exists at the repository root with placeholder entries for every required environment variable name: VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, VITE_APP_BASE_URL, VITE_USE_MOCK
- [ ] Real secret values are not written to the PRD, task specs, repository, logs, or chat
- [ ] The user has manually filled required local values in `.env.local` where needed
- [ ] GitHub repository is Public with `main` branch protection, Secret Scanning, and push protection enabled (OD-01)
- [ ] Two Supabase Free projects exist (dev/staging and production), anonymous sign-ins are OFF, and minimum password length is 8; database connectivity is verified or the gap is recorded with a user-approved proceed/block decision
- [ ] Vercel Hobby account is linked to the GitHub repository; Docker, Node.js 24 LTS, pnpm (Corepack), and Supabase CLI are available locally
- [ ] Required service documentation links are available to the implementer; required MCP servers/tools are available or gaps are recorded
- [ ] Demo login/test users (guru and siswa akun) are available or documented with create/request steps, without passwords; reference test devices (Android RAM <= 4 GB, iPhone Safari) are identified

**Langkah Eksekusi (Subtasks):**
1. **Read prerequisite requirements from the PRD**: Open `.agent/prd/PRD.md` (or the uploaded prd.md) and review §14 Prasyarat, Akses, dan Konfigurasi Lingkungan plus TECH_SPEC §2.5. List accounts (GitHub, Vercel Hobby, Supabase Free x2), env variable names, reference devices, and open gaps (OD-02, OD-03, OQ-09, OQ-10).
1. **Verify `.env.local` placeholder names**: Confirm `.env.local` exists and contains VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, VITE_APP_BASE_URL, VITE_USE_MOCK. Add missing names with placeholder values only, such as `TODO_FILL_MANUALLY`. Confirm `.env.local` is listed in `.gitignore`. Do not write real keys anywhere.
1. **Confirm local secret values are filled manually**: Ask the user to confirm they filled real local values (Supabase URL and anon key for staging) in `.env.local`. Never print, store, commit, or copy actual keys, passwords, or connection strings into generated files or chat. SUPABASE_SERVICE_ROLE_KEY must not be used anywhere (FR-SEC-02).
1. **Verify GitHub, Vercel, and Supabase access**: Check the GitHub repo visibility is Public and branch protection plus Secret Scanning and push protection are on. Check the Vercel project is connected. In both Supabase projects verify: Anonymous sign-ins OFF, minimum password length 8, extensions pgcrypto and pg_cron available, region noted (default Singapore, OQ-10), and a read-only connectivity check succeeds. Record any gap with a user-approved proceed/block decision.
1. **Verify tooling, MCPs, and documentation**: Run `node -v` (24.x), `corepack enable && pnpm -v`, `docker info`, and `pnpm exec supabase --version` once the project exists (or `npx supabase --version`). The PRD requires no MCP server; if Playwright MCP or Supabase MCP is available record it as optional. Confirm links to Supabase, Vercel, Vite, React Router, TanStack Query, and Playwright docs are reachable.
1. **Verify login/test users and reference devices**: Confirm demo accounts will be created by `scripts/seed-demo-users.ts` on local/staging only, or document who creates them and how, without passwords. Confirm one Android reference phone (RAM <= 4 GB, 360 px, Chrome) and one iPhone (Safari) are available for Minggu 3 and 5.

**Catatan Teknis:**
- This task gates implementation. Do not start dependent tasks until required prerequisites are verified or explicitly approved as gaps.
- Secrets must stay local and must never be committed or copied into PRD/task artifacts. Only Supabase anon key is allowed on the client.

---

### TASK-2: Inisialisasi proyek Vite + React + TypeScript dengan pnpm dan Node 24

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `setup` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Buat kerangka SPA di root repositori dengan toolchain terkunci sesuai TECH_SPEC §2.4 dan §2.5: Node.js 24 LTS, pnpm via Corepack, Vite, React 18+, TypeScript strict.

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] `pnpm dev` menjalankan aplikasi di http://localhost:5173 dan `pnpm build` sukses tanpa error
- [ ] `.nvmrc` berisi `24`, `package.json` memuat `engines.node` dan `packageManager` (pnpm) terkunci
- [ ] Alias import `@/` menunjuk ke `src/` di Vite dan tsconfig
- [ ] Dependensi runtime utama terpasang: react-router-dom, @tanstack/react-query, zod, @supabase/supabase-js, motion, lucide-react, papaparse, qrcode.react, browser-image-compression

**Langkah Eksekusi (Subtasks):**
1. **Buat proyek Vite template react-ts**: Di root repo jalankan `pnpm create vite . --template react-ts`. Hapus file contoh (App.css, logo). Pastikan struktur `src/` mengikuti TECH_SPEC §5.1 (folder diisi pada task lain).
1. **Kunci toolchain**: Buat `.nvmrc` berisi `24`. Di package.json set `engines` (node >=24 <25) dan `packageManager` pnpm dengan versi tetap; jalankan `corepack enable`. Larang npm/yarn dengan skrip `preinstall` `npx only-allow pnpm`.
1. **Pasang dependensi runtime**: `pnpm add react-router-dom @tanstack/react-query zod @supabase/supabase-js motion lucide-react papaparse qrcode.react browser-image-compression` dan `pnpm add -D @types/papaparse`. Jangan pasang pustaka ikon lain (DESIGN §2.8) dan jangan pasang GSAP/Lenis.
1. **Atur tsconfig strict dan alias**: Aktifkan `strict`, `noUncheckedIndexedAccess`; tambahkan `paths: {"@/*": ["src/*"]}` di tsconfig dan `resolve.alias` di vite.config.ts. Tambahkan `<title>Brainwall</title>` dan `lang="id"` di index.html (kata EduPlay dilarang).

**Dependensi:** `TASK-1`

**Catatan Teknis:**
- Tailwind 3.4 dipakai (bukan 4) sesuai KEP-16; dipasang pada task tokens.
- Next.js tidak dipakai: TECH_SPEC KEP-02/OQ-01 default Vite SPA.

---

### TASK-3: Konfigurasi ESLint, Prettier, dan skrip pnpm standar

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `setup` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Pasang linting dengan aturan keamanan dan aksesibilitas: larang `dangerouslySetInnerHTML` (FR-SEC-03) dan aktifkan aturan jsx-a11y.

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] `pnpm lint` dan `pnpm typecheck` berjalan dan lulus pada kode awal
- [ ] Aturan `react/no-danger` bernilai error dan menggagalkan lint bila `dangerouslySetInnerHTML` dipakai
- [ ] Skrip tersedia: dev, build, lint, typecheck, test, e2e, format

**Langkah Eksekusi (Subtasks):**
1. **Pasang ESLint flat config**: `pnpm add -D eslint typescript-eslint eslint-plugin-react eslint-plugin-react-hooks eslint-plugin-jsx-a11y`. Buat `eslint.config.js` dengan preset recommended TypeScript, react-hooks, jsx-a11y, dan rule `react/no-danger: 'error'`.
1. **Pasang Prettier**: `pnpm add -D prettier eslint-config-prettier`; buat `.prettierrc` (semi, singleQuote, printWidth 100) dan `.prettierignore` (dist, supabase/migrations).
1. **Tambah skrip package.json**: Tambahkan `lint`, `typecheck` (`tsc --noEmit`), `format`, `test` (vitest run), `e2e` (playwright test). Buktikan dengan sengaja menulis `dangerouslySetInnerHTML` sementara dan pastikan lint gagal, lalu hapus.

**Dependensi:** `TASK-2`

**Catatan Teknis:**
- Aturan no-danger menjadi bagian CI (TECH_SPEC §7.2).

---

### TASK-4: Pasang tokens.css, globals.css, Tailwind 3.4, dan font self-host

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `setup` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Wujudkan design tokens DESIGN §2.9 sebagai sumber kebenaran visual: tokens.css, tailwind.config.ts yang memetakan utilitas ke variabel CSS, dan font Nunito + Inter di-self-host.

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] `src/styles/tokens.css` identik dengan DESIGN §2.9.A dan dimuat lewat `globals.css`
- [ ] `tailwind.config.ts` identik dengan DESIGN §2.9.B; kelas seperti `bg-surface`, `text-text-secondary`, `rounded-lg`, `p-space-4`, `shadow-sm` berfungsi
- [ ] Hanya font Nunito (400/600/700/800) dan Inter (400/600/700) dimuat dari `@fontsource-variable/*`, tanpa request ke pihak ketiga
- [ ] `body` memakai `--font-family-base`, latar `--bg-page`, dan kontainer layar penuh memakai `100dvh`

**Langkah Eksekusi (Subtasks):**
1. **Pasang Tailwind 3.4**: `pnpm add -D tailwindcss@3.4 postcss autoprefixer`; buat `postcss.config.js` dan `tailwind.config.ts` (salin isi DESIGN §2.9.B apa adanya, content `./src/**/*.{ts,tsx}`).
1. **Salin tokens.css dan buat globals.css**: Buat `src/styles/tokens.css` dari DESIGN §2.9.A (termasuk media query 600/900 px, blok `[data-theme="dark"]` sebagai persiapan, `:focus-visible`, dan `prefers-reduced-motion`). Buat `globals.css` dengan `@tailwind base/components/utilities`, import tokens.css, gaya body, kelas `.skip-link`, dan utilitas `.tabular` (`font-variant-numeric: tabular-nums`).
1. **Muat font self-host**: `pnpm add @fontsource-variable/nunito @fontsource-variable/inter`. Import subset latin di `src/main.tsx` (menggantikan `next/font` di DESIGN §2.3). Pastikan tab Network hanya memuat dua keluarga font tersebut.
1. **Verifikasi token terpakai**: Render halaman uji sementara dengan tombol berkelas token; periksa di DevTools bahwa warna, radius, dan font berasal dari variabel CSS. Hapus halaman uji.

**Dependensi:** `TASK-2`

**Catatan Teknis:**
- Dilarang menulis hex/px/durasi mentah di komponen (DESIGN §0, §11).
- shadcn/ui bersifat opsional: bila dipakai, restyle lewat token dan hapus variabel warna bawaan CLI.

---

### TASK-5: Konfigurasi Vitest dan Playwright (Android 360x800, WebKit iPhone, axe-core)

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `setup` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Siapkan infrastruktur pengujian agar task fitur dapat menyertakan unit test dan E2E sebagai langkah verifikasinya (TECH_SPEC §9.1).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] `pnpm test` menjalankan Vitest (jsdom) dengan satu tes contoh yang lulus
- [ ] `playwright.config.ts` memiliki project Chromium dengan emulasi 360 x 800 (Android) dan project WebKit dengan emulasi iPhone
- [ ] Helper axe-core tersedia di `e2e/helpers/a11y.ts` untuk dipakai pada setiap layar utama
- [ ] `pnpm e2e` menjalankan satu smoke test yang membuka halaman awal

**Langkah Eksekusi (Subtasks):**
1. **Pasang dan konfigurasikan Vitest**: `pnpm add -D vitest jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom`. Atur `test.environment = 'jsdom'` dan `setupFiles` di vite.config.ts; tambah tes contoh `src/lib/smoke.test.ts`.
1. **Pasang dan konfigurasikan Playwright**: `pnpm add -D @playwright/test @axe-core/playwright` lalu `pnpm exec playwright install chromium webkit`. Di `playwright.config.ts` definisikan project `android-360` (Chromium, viewport 360 x 800, hasTouch, isMobile) dan `iphone` (WebKit, device iPhone), `webServer` menjalankan `pnpm dev`.
1. **Tambah helper axe dan smoke test**: Buat `e2e/helpers/a11y.ts` yang menjalankan AxeBuilder dengan tag wcag2a, wcag2aa, wcag22aa. Buat `e2e/smoke.spec.ts` yang membuka `/` dan memeriksa judul `Brainwall`.

**Dependensi:** `TASK-2`

**Catatan Teknis:**
- Emulasi tidak menggantikan uji perangkat fisik (PRD §14).
- Tes bukan task tersendiri: setiap task fitur menambahkan tesnya sendiri sebagai langkah verifikasi.

---

### TASK-6: Tambah AGENTS.md dan pemeriksa gaya hardcoded (guardrail DESIGN §11)

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `setup` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Jadikan DESIGN §11 aturan yang dapat ditegakkan otomatis: berkas instruksi untuk AI coding agent dan skrip yang menggagalkan CI bila ada hex/px liar atau kata EduPlay.

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] `AGENTS.md` di root memuat aturan Strict Token Usage, Component Reuse First, Deterministic Fallback, dan larangan kata EduPlay
- [ ] `node scripts/check-no-hardcoded-styles.mjs` gagal (exit 1) bila ada hex atau nilai px liar di `src/**/*.{ts,tsx,css}` di luar `tokens.css`
- [ ] Skrip yang sama gagal bila menemukan kata `EduPlay` di repositori (kecuali di dokumen yang menjelaskan larangan)
- [ ] Skrip lulus pada kode awal

**Langkah Eksekusi (Subtasks):**
1. **Tulis AGENTS.md**: Salin ringkas DESIGN §11 (empat aturan), tambahkan rujukan ke `docs/DESIGN.md`, TECH_SPEC, dan PRD, serta aturan: tes bukan task, Bahasa Indonesia untuk semua teks UI, dilarang `dangerouslySetInnerHTML`.
1. **Tulis scripts/check-no-hardcoded-styles.mjs**: Pindai `src/**/*.{ts,tsx,css}` dengan regex hex (`#[0-9a-fA-F]{3,8}`) dan angka `px` di atribut gaya; kecualikan `src/styles/tokens.css`. Cetak berkas:baris dan exit 1 bila ada pelanggaran. Tambahkan pemeriksaan teks `EduPlay` (case-insensitive).
1. **Daftarkan skrip**: Tambahkan `check:styles` di package.json. Uji dengan menyisipkan `#FFFFFF` sementara di satu komponen dan pastikan skrip gagal, lalu hapus.

**Dependensi:** `TASK-4`

**Catatan Teknis:**
- Dipanggil dari CI (TECH_SPEC §2.5). Kepemilikan: Nama A untuk scripts/.

---

### TASK-7: Skrip CI: ukuran bundle awal <= 180 KB gzip dan pemindai service_role

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `setup` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Buat dua skrip pemeriksaan build yang dipakai CI: batas bundle (NFR-02) dan larangan string service_role di dist (FR-SEC-02).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] `node scripts/check-bundle-size.mjs` gagal bila entry chunk JS awal > 180 KB gzip dan mencetak ukuran aktual
- [ ] `node scripts/check-no-service-role.mjs` gagal bila string `service_role` ditemukan di `dist/`
- [ ] Kedua skrip lulus pada build awal dan tersedia sebagai `check:bundle` dan `check:secrets`

**Langkah Eksekusi (Subtasks):**
1. **Tulis check-bundle-size.mjs**: Baca `dist/index.html` untuk menemukan entry script, gzip file tersebut dengan `zlib.gzipSync`, bandingkan dengan 184320 byte. Hanya entry chunk awal yang dihitung (chunk lazy tidak).
1. **Tulis check-no-service-role.mjs**: Telusuri rekursif `dist/` dan cari `service_role` serta pola JWT yang payload-nya berisi `service_role`. Exit 1 dengan daftar berkas bila ditemukan.
1. **Daftarkan skrip dan uji**: Tambahkan `check:bundle` dan `check:secrets` di package.json. Jalankan `pnpm build` lalu keduanya; uji gagal dengan menyisipkan teks `service_role` sementara di dist.

**Dependensi:** `TASK-2`

**Catatan Teknis:**
- Entry chunk halaman gabung harus tetap minimal (TECH_SPEC §6.1): game, creator, dan results dimuat lazy.

---

### TASK-8: Inisialisasi folder supabase/, .env.example, dan .gitignore aman

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `setup` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Siapkan struktur Supabase CLI lokal dan berkas konfigurasi yang aman untuk repositori Public.

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] `supabase/config.toml` ada dengan anonymous sign-ins nonaktif dan panjang password minimum 8
- [ ] Folder `supabase/{migrations,rollback,tests,analytics}` ada beserta `seed.sql` kosong
- [ ] `.env.example` berisi hanya nama variabel dengan placeholder (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, VITE_APP_BASE_URL, VITE_USE_MOCK)
- [ ] `.gitignore` memuat `.env.local`, `*.dump`, `backups/`, dan `node_modules`

**Langkah Eksekusi (Subtasks):**
1. **Jalankan supabase init**: `pnpm add -D supabase` lalu `pnpm exec supabase init`. Buat folder rollback, tests, analytics dan berkas `seed.sql`.
1. **Atur config.toml**: Set `[auth] enable_anonymous_sign_ins = false`, `minimum_password_length = 8`; di `[auth.email]` konfirmasi email dimatikan untuk lokal/staging (OQ-09 default). Pastikan `app_internal` tidak masuk `schemas` yang diekspos API.
1. **Tulis .env.example dan .gitignore**: Isi `.env.example` dengan placeholder `TODO_FILL_MANUALLY` dan komentar bahwa SUPABASE_SERVICE_ROLE_KEY tidak boleh dipakai. Pastikan `.gitignore` mengecualikan env lokal, dump, dan backups.

**Dependensi:** `TASK-1`, `TASK-2`

**Catatan Teknis:**
- Repositori Public: jangan pernah commit kunci, dump, atau `.env.local` (OD-01).

---

### TASK-9: Workflow GitHub Actions ci.yml untuk setiap PR

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `setup` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Otomatiskan gerbang kualitas TECH_SPEC §2.5 pada setiap pull request.

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Workflow berjalan pada pull_request dan push ke main dengan urutan: install, lint, typecheck, vitest, build, check:bundle, check:secrets, check:styles, supabase start + supabase test db, pnpm audit
- [ ] `pnpm audit` gagal pada severity high
- [ ] Playwright smoke test berjalan pada PR; suite penuh hanya dipicu manual (workflow_dispatch)
- [ ] Workflow memakai Node 24 dan pnpm via Corepack, dan tidak membutuhkan secret

**Langkah Eksekusi (Subtasks):**
1. **Tulis job build-and-test**: Buat `.github/workflows/ci.yml`: checkout, `actions/setup-node` dengan `node-version-file: .nvmrc`, `corepack enable`, `pnpm install --frozen-lockfile`, lalu langkah lint, typecheck, test, build, `pnpm check:bundle`, `pnpm check:secrets`, `pnpm check:styles`, `pnpm audit --audit-level high`.
1. **Tambah job database**: Job terpisah: `supabase/setup-cli`, `supabase start`, `supabase test db`. Langkah ini lulus kosong sampai pgTAP ditambahkan pada task database.
1. **Tambah Playwright smoke dan dispatch penuh**: Job `e2e-smoke` menjalankan `pnpm exec playwright test e2e/smoke.spec.ts`; job `e2e-full` hanya pada workflow_dispatch. Unggah laporan Playwright sebagai artifact saat gagal.

**Dependensi:** `TASK-1`, `TASK-3`, `TASK-5`, `TASK-6`, `TASK-7`, `TASK-8`

**Catatan Teknis:**
- Contract test (Zod vs database lokal) ditambahkan pada task integrasi kontrak.
- Lighthouse CI ditambahkan pada task halaman gabung.

---

### TASK-10: vercel.json: rewrite SPA, cache immutable, dan header keamanan

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `security` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Konfigurasi hosting SPA di Vercel Hobby dengan CSP, Permissions-Policy yang melarang kamera/mikrofon/lokasi/display-capture, dan cache aset ber-hash (TECH_SPEC §6.1, §7.2).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Semua path di-rewrite ke `/index.html`
- [ ] Header `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, dan `Permissions-Policy: camera=(), microphone=(), geolocation=(), display-capture=()` terpasang
- [ ] Aset di `/assets/*` memakai `Cache-Control: public, max-age=31536000, immutable`
- [ ] CSP mengizinkan hanya `'self'` dan `https://<project-ref>.supabase.co` untuk img/connect, tanpa pihak ketiga

**Langkah Eksekusi (Subtasks):**
1. **Tulis vercel.json**: Salin struktur JSON dari TECH_SPEC §7.2 (rewrites + headers). Ganti `<project-ref>` dengan placeholder yang diisi per environment; gunakan nama placeholder yang jelas dan jangan menulis project ref asli bila belum ada.
1. **Tambah aturan cache aset**: Tambahkan entri headers untuk `/assets/(.*)` dengan Cache-Control immutable 31536000 detik.
1. **Verifikasi lokal dan di preview**: Jalankan `pnpm build && pnpm preview`; periksa header lewat `curl -I`. Setelah deploy preview, cek `curl -I` pada URL preview dan pastikan tidak ada pelanggaran CSP di Console.

**Dependensi:** `TASK-1`, `TASK-2`

**Catatan Teknis:**
- `style-src 'unsafe-inline'` diperlukan karena gaya inline React/Motion.
- Header ini memperkuat FR-INT-07 (tidak ada izin kamera/mikrofon/layar).

---

### TASK-11: Dependabot dan template pull request dengan aturan review

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `setup` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Tambah pemeliharaan dependensi otomatis dan template PR yang menegakkan aturan review satu aturan dari TECH_SPEC §10.3.

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] `.github/dependabot.yml` memantau npm dan github-actions secara mingguan
- [ ] `.github/pull_request_template.md` memuat checklist: tiket terkait, area (fe/be/db/rpc/ci/docs), persetujuan pemilik area, perubahan migrasi/kontrak butuh dua persetujuan
- [ ] Template mengingatkan ukuran PR <= sekitar 400 baris dan CI hijau

**Langkah Eksekusi (Subtasks):**
1. **Tulis dependabot.yml**: Konfigurasi ecosystem `npm` dan `github-actions`, interval weekly, `open-pull-requests-limit: 5`.
1. **Tulis template PR**: Sertakan bagian Ringkasan, Tiket (TASK-ID), Area, Checklist (lint/test lulus, tidak ada hex/px liar, tidak ada rahasia), dan catatan aturan review dari TECH_SPEC §10.3 butir 1-5.

**Dependensi:** `TASK-2`

**Catatan Teknis:**
- Aturan branch protection (PR wajib, CI hijau, 1 persetujuan) diatur manual di pengaturan GitHub dan diverifikasi pada task prereq.

---

### TASK-12: Migrasi 1: ekstensi pgcrypto dan skema app_internal

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `data-model` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Buat migrasi `foundation` yang menyiapkan ekstensi dan skema helper non-publik (TECH_SPEC §3.4 urutan 1). Task berikutnya menambah tabel ke berkas migrasi yang sama atau berkas bernomor berurutan.

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Berkas `supabase/migrations/<timestamp>_foundation.sql` ada dan `supabase db reset` berjalan tanpa error
- [ ] Ekstensi `pgcrypto` aktif di skema `extensions`
- [ ] Skema `app_internal` ada, tidak masuk daftar exposed schemas PostgREST, dan `anon`/`authenticated` tidak memiliki USAGE padanya

**Langkah Eksekusi (Subtasks):**
1. **Buat berkas migrasi**: `pnpm exec supabase migration new foundation`. Isi: `CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;` dan `CREATE SCHEMA IF NOT EXISTS app_internal;`.
1. **Kunci akses skema internal**: Tambahkan `REVOKE ALL ON SCHEMA app_internal FROM PUBLIC, anon, authenticated;`. Fungsi `SECURITY DEFINER` di skema public tetap dapat memanggil helper karena berjalan sebagai pemilik.
1. **Verifikasi**: Jalankan `supabase db reset`, lalu `\dn` untuk memastikan skema ada dan `config.toml` tidak mengekspos `app_internal`.

**Dependensi:** `TASK-1`, `TASK-8`

**Catatan Teknis:**
- Perubahan skema hanya lewat berkas migrasi, tidak lewat dashboard (TECH_SPEC §3.4).
- pg_cron diaktifkan pada migrasi cron (urutan 9).

---

### TASK-13: Tabel profiles dan trigger handle_new_user

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `data-model` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Satu baris profil per akun Supabase Auth dengan role terkunci: role hanya `guru` atau `siswa` dari metadata pendaftaran, nilai lain menjadi `siswa`, `admin` hanya lewat dashboard (FR-AUTH-02).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Tabel `public.profiles` memiliki kolom id (FK auth.users, cascade), nama VARCHAR(80), role dengan CHECK guru/siswa/admin default siswa, created_at
- [ ] Pendaftaran dengan metadata role `guru` menghasilkan profil `guru`; metadata role `admin` atau kosong menghasilkan `siswa`
- [ ] Fungsi trigger memakai `SECURITY DEFINER` dan `SET search_path = ''`

**Langkah Eksekusi (Subtasks):**
1. **Tambah DDL profiles**: Salin DDL TECH_SPEC §3.2 (M0001) ke migrasi foundation: `CREATE TABLE public.profiles (...)` dengan CHECK role.
1. **Buat fungsi dan trigger handle_new_user**: Fungsi `public.handle_new_user()` `SECURITY DEFINER` `SET search_path = ''` membaca `new.raw_user_meta_data->>'role'` dan `->>'nama'`; role = guru bila metadata `guru`, selain itu `siswa`. Pasang `AFTER INSERT ON auth.users`. `REVOKE EXECUTE` dari anon/authenticated karena hanya dipanggil trigger.
1. **Tulis tes pgTAP**: Buat `supabase/tests/profiles_trigger.sql`: insert baris ke `auth.users` dengan tiga variasi metadata dan periksa role hasilnya.

**Dependensi:** `TASK-12`

**Catatan Teknis:**
- Dasar FR-AUTH-02; kebijakan RLS ditambahkan pada task RLS.

---

### TASK-14: Tabel activities dengan soft delete dan trigger updated_at

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `data-model` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Tabel aktivitas guru dengan jenis konten, JSONB konten dan pengaturan, status draft/siap, dan soft delete (FR-ACT-01, FR-ACT-02, FR-ACT-05).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Tabel `public.activities` sesuai DDL TECH_SPEC §3.2 termasuk judul CHECK >= 3 karakter, deskripsi <= 500, jenis_konten qa/pairs/groups, status draft/siap, deleted_at, created_at, updated_at
- [ ] Index `activities(teacher_id, updated_at DESC) WHERE deleted_at IS NULL` ada
- [ ] Kolom `updated_at` otomatis diperbarui saat UPDATE lewat trigger

**Langkah Eksekusi (Subtasks):**
1. **Tambah DDL activities**: Salin DDL M0001 `public.activities` dari TECH_SPEC §3.2 (content_schema_version SMALLINT default 1). Tidak ada DELETE fisik; penghapusan = isi `deleted_at`.
1. **Buat trigger updated_at**: Fungsi `app_internal.touch_updated_at()` mengisi `new.updated_at = now()`; pasang `BEFORE UPDATE` pada activities.
1. **Tambah index dan verifikasi**: `CREATE INDEX ix_activities_teacher ON public.activities(teacher_id, updated_at DESC) WHERE deleted_at IS NULL;` lalu `supabase db reset` dan cek `EXPLAIN` dasar.

**Dependensi:** `TASK-13`

**Catatan Teknis:**
- Trigger validate_activity_ready ditambahkan pada task validasi konten.

---

### TASK-15: Tabel assets untuk metadata gambar

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `data-model` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Metadata gambar WebP di Supabase Storage dengan batas ukuran dan MIME di CHECK (FR-SEC-05).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Tabel `public.assets` ada dengan activity_id (cascade), storage_path UNIQUE, ukuran_bytes CHECK 1..204800, mime_type CHECK webp/jpeg/png
- [ ] Insert dengan mime `image/svg+xml` atau ukuran 204801 byte ditolak oleh CHECK

**Langkah Eksekusi (Subtasks):**
1. **Tambah DDL assets**: Salin DDL M0001 `public.assets` dari TECH_SPEC §3.2.
1. **Verifikasi constraint**: Tulis tes pgTAP kecil `supabase/tests/assets_check.sql` yang memastikan insert SVG dan insert 200 KB + 1 byte gagal, sedangkan WebP 80 KB berhasil.

**Dependensi:** `TASK-14`

**Catatan Teknis:**
- Batas 20 gambar per aktivitas ditegakkan di kebijakan Storage, bukan di tabel.

---

### TASK-16: Tabel sessions dengan kode unik aktif dan content_snapshot

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `data-model` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Tabel sesi dengan snapshot konten imutabel, status open/closed/ended, tingkat integritas, dan kode 6 karakter unik untuk sesi yang belum ended (FR-SES-01, FR-SES-02).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Tabel `public.sessions` sesuai DDL TECH_SPEC §3.2 dengan CHECK kode regex `^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}$`, game_type quiz/matching/groupsort/whackamole, status, integrity_level off/standar/ketat, content_snapshot NOT NULL, ended_at, expires_at
- [ ] Index unik parsial `ux_sessions_kode_aktif` pada kode untuk status <> 'ended' ada
- [ ] Index `sessions(teacher_id, opened_at DESC)` ada

**Langkah Eksekusi (Subtasks):**
1. **Tambah DDL sessions**: Salin DDL M0001 `public.sessions` dan index unik parsial dari TECH_SPEC §3.2.
1. **Tambah index daftar sesi guru**: `CREATE INDEX ix_sessions_teacher ON public.sessions(teacher_id, opened_at DESC);`
1. **Verifikasi constraint**: Pastikan kode berisi karakter `0`, `O`, `1`, `I`, atau `L` ditolak, dan dua sesi aktif dengan kode sama ditolak sedangkan kode yang sudah `ended` boleh dipakai ulang.

**Dependensi:** `TASK-14`

**Catatan Teknis:**
- Bentuk `content_snapshot` disepakati: `{ "jenis_konten": "qa|pairs|groups", "konten": [ ... ] }`; pengaturan akhir disimpan di kolom `sessions.pengaturan`. Semua fungsi skor membaca bentuk ini.

---

### TASK-17: Migrasi 2: participants dan participant_identities

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `data-model` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Pisahkan identitas publik (nickname) dari identitas privat (nama_asli) sesuai PRD §9.2 dengan indeks unik tambahan TECH_SPEC (FR-ID-02, FR-AUTH-04).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Tabel `participants` dan `participant_identities` dibuat sesuai DDL PRD §9.2 (nickname VARCHAR(24), participant_token_hash, capability_flags TEXT[])
- [ ] Index unik `ux_participants_nickname (session_id, lower(nickname))` dan `ux_participants_token (participant_token_hash)` ada
- [ ] `participant_identities.participant_id` adalah PK dan FK ke participants dengan cascade; hapus sesi menghapus keduanya

**Langkah Eksekusi (Subtasks):**
1. **Buat migrasi participants**: `supabase migration new participants`; salin DDL PRD §9.2 untuk `participants` dan `participant_identities` apa adanya.
1. **Tambah index Δ**: Tambahkan dua index unik dari TECH_SPEC §3.2 (M0002).
1. **Verifikasi cascade**: Insert sesi, peserta, identitas lalu hapus sesi; pastikan semua baris turunan terhapus (mekanisme retensi FR-SEC-06).

**Dependensi:** `TASK-16`

**Catatan Teknis:**
- `participants.user_id` memakai SET NULL ketika akun dihapus.

---

### TASK-18: Migrasi 3: attempts, attempt_answers, integrity_events

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `data-model` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Tabel percobaan bermain beserta jawaban per soal dan kejadian integritas, dengan constraint yang menjadi dasar aturan percobaan dan idempotensi jawaban (FR-ID-06, FR-SCO-02).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] `attempts` sesuai DDL TECH_SPEC §3.2 M0003 termasuk attempt_no, state JSONB, accuracy_percent, archived_at, UNIQUE (participant_id, attempt_no)
- [ ] `attempt_answers` sesuai PRD §9.2 plus index unik `(attempt_id, item_ref)`
- [ ] `integrity_events` dengan kategori keras/lunak/info dan bobot 0..2, index `ix_integrity_attempt` ada
- [ ] Index `ix_attempts_session_status` ada

**Langkah Eksekusi (Subtasks):**
1. **Buat migrasi attempts**: `supabase migration new attempts`; salin DDL `attempts` dari TECH_SPEC §3.2 (M0003).
1. **Tambah attempt_answers dan integrity_events**: Salin DDL `attempt_answers` dari PRD §9.2 dan tambah `CREATE UNIQUE INDEX ux_attempt_answers_item`. Salin DDL `integrity_events` dan indexnya dari TECH_SPEC.
1. **Verifikasi constraint**: Pastikan `score_percent` di luar 0..100, bobot 3, dan dua attempt dengan `(participant_id, attempt_no)` sama ditolak.

**Dependensi:** `TASK-17`

**Catatan Teknis:**
- Urutan eksekusi harus setelah participants dan sessions karena FK.

---

### TASK-19: Migrasi 4: audit_logs, idempotency_keys, analytics_events, rate_limits

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `data-model` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Tabel pendukung dengan deviasi Δ dari PRD: PK komposit idempotency, kolom session_id pada audit_logs agar nama ikut terhapus saat retensi, dan rate_limits UNLOGGED (KEP-09, KEP-15).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] `audit_logs` dibuat sesuai PRD §9.2 lalu ditambah `session_id UUID REFERENCES sessions(id) ON DELETE CASCADE`
- [ ] `idempotency_keys` memakai PK `(participant_id, key)` dan index `ix_idem_expires`, bukan DDL PRD
- [ ] `analytics_events` sesuai PRD §9.2 dengan index `(event_name, ts_server)` dan `(session_id)`
- [ ] `rate_limits` UNLOGGED dengan PK `(scope, bucket_key, window_start)`

**Langkah Eksekusi (Subtasks):**
1. **Buat migrasi support_tables**: `supabase migration new support_tables`; buat `audit_logs` (DDL PRD §9.2) dan `ALTER TABLE ... ADD COLUMN session_id`.
1. **Buat idempotency_keys dan rate_limits**: Gunakan DDL TECH_SPEC §3.2 M0004 (tabel UNLOGGED untuk rate_limits; PK komposit untuk idempotency).
1. **Buat analytics_events dan index**: Salin DDL PRD §9.2 dan tambahkan dua index dari TECH_SPEC §3.3.
1. **Verifikasi**: `supabase db reset`; cek tipe UNLOGGED lewat `pg_class.relpersistence = 'u'` dan cascade audit_logs saat sesi dihapus.

**Dependensi:** `TASK-18`

**Catatan Teknis:**
- PRD §9.2 perlu direvisi agar menunjuk DDL ini (OQ-12, KEP-15).

---

### TASK-20: Migrasi 5a: RLS dan grants untuk profiles, activities, assets, sessions

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `security` · **Prioritas:** `URGENT` · **Kompleksitas:** `high` · **Estimasi:** `5 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Terapkan deny-by-default dan kebijakan kepemilikan guru pada tabel yang boleh diakses langsung (TECH_SPEC §3.6; FR-AUTH-02, FR-AUTH-03, FR-SEC-01).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] RLS aktif dan `anon` tidak punya akses ke semua tabel public (`REVOKE ALL ON ALL TABLES ... FROM anon`)
- [ ] Update `profiles.role` dari klien authenticated ditolak dengan kode `42501`; hanya kolom `nama` boleh diubah
- [ ] Guru A yang query `activities` atau `sessions` milik Guru B mendapat 0 baris; INSERT activities mensyaratkan role guru; tidak ada DELETE pada activities
- [ ] `sessions` hanya SELECT untuk pemilik, tanpa INSERT/UPDATE langsung; `assets` mengikuti kepemilikan aktivitas

**Langkah Eksekusi (Subtasks):**
1. **Buat migrasi rls_grants**: `supabase migration new rls_grants`. `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` untuk semua tabel public; `REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon`.
1. **Kebijakan profiles**: `REVOKE UPDATE ON public.profiles FROM authenticated; GRANT UPDATE (nama) ON public.profiles TO authenticated;` plus policy SELECT dan UPDATE `id = auth.uid()`.
1. **Kebijakan activities, assets, sessions**: activities: SELECT/INSERT/UPDATE `teacher_id = auth.uid()`, INSERT `WITH CHECK` role guru; tanpa policy DELETE. assets: CRUD jika aktivitas milik `auth.uid()`. sessions: SELECT `teacher_id = auth.uid()` saja.
1. **Tulis tes pgTAP**: Buat `supabase/tests/rls_profiles.sql` (FR-AUTH-02, harapkan 42501) dan `supabase/tests/rls_ownership.sql` (FR-AUTH-03: dua guru, 0 baris lintas guru; anon ditolak). Jalankan `supabase test db`.

**Dependensi:** `TASK-19`

**Catatan Teknis:**
- Gunakan `set local role` dan `request.jwt.claims` untuk mensimulasikan authenticated di pgTAP.
- Pemilik: Nama C; migrasi disetujui Nama C dan Nama A (TECH_SPEC §10.3).

---

### TASK-21: Migrasi 5b: RLS tabel privat peserta, identitas, dan hak EXECUTE fungsi

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `security` · **Prioritas:** `HIGH` · **Kompleksitas:** `high` · **Estimasi:** `5 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Tutup semua akses langsung ke data peserta dan hasil; hanya guru pemilik sesi yang dapat membaca participant_identities (FR-ID-02, FR-SEC-01, TR-02).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] `anon` dan `authenticated` tidak punya akses tabel ke participants, attempts, attempt_answers, integrity_events, idempotency_keys, analytics_events, rate_limits
- [ ] `participant_identities` hanya SELECT bagi guru pemilik sesi; tidak ada UPDATE langsung (koreksi lewat RPC)
- [ ] `audit_logs` hanya SELECT bila `actor_id = auth.uid()`
- [ ] `SELECT * FROM participant_identities` atau `attempts` dengan role anon mengembalikan 0 baris/permission denied
- [ ] Default privileges fungsi: EXECUTE dicabut dari PUBLIC, anon, authenticated sehingga hanya RPC yang di-GRANT eksplisit yang dapat dipanggil

**Langkah Eksekusi (Subtasks):**
1. **Aktifkan RLS tanpa policy untuk tabel internal**: Tambah ke migrasi rls_grants: ENABLE RLS pada tabel privat dan `REVOKE ALL ... FROM anon, authenticated` untuk participants, attempts, attempt_answers, integrity_events, idempotency_keys, analytics_events, rate_limits.
1. **Policy identitas dan audit**: participant_identities: policy SELECT `EXISTS (SELECT 1 FROM public.sessions s WHERE s.id = session_id AND s.teacher_id = auth.uid())`; REVOKE INSERT/UPDATE/DELETE. audit_logs: SELECT `actor_id = auth.uid()`.
1. **Cabut EXECUTE default**: `ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC, anon, authenticated;` dan cabut juga untuk fungsi yang sudah ada. Setiap RPC kelak di-GRANT eksplisit (TECH_SPEC §4.2).
1. **Tulis tes pgTAP anon**: Perluas `rls_ownership.sql`: sebagai anon, SELECT pada tabel privat → 0 baris/denied (FR-SEC-01, FR-ID-02); guru non-pemilik tidak melihat identitas sesi guru lain. Tambah `function_privs_are` untuk fungsi di public.

**Dependensi:** `TASK-20`

**Catatan Teknis:**
- Setiap fungsi SECURITY DEFINER wajib `SET search_path = ''` (KEP-07).
- CI wajib menjalankan tes ini pada setiap PR (TR-02).

---

### TASK-22: Bucket activity-images dan kebijakan Storage

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `security` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Siapkan bucket gambar soal publik-baca dengan batas 200 KB, MIME webp/jpeg/png, tulis hanya pada prefix `<uid>/`, dan maksimal 20 objek per aktivitas (FR-SEC-05).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Bucket `activity-images` publik-baca dengan `file_size_limit` 204800 dan allowed_mime_types image/webp, image/jpeg, image/png
- [ ] Policy INSERT/UPDATE/DELETE di `storage.objects` hanya untuk authenticated pada prefix `<auth.uid()>/`
- [ ] INSERT ditolak bila sudah ada 20 objek pada prefix `<uid>/<activity_id>/`
- [ ] Unggahan SVG dan berkas > 200 KB ditolak

**Langkah Eksekusi (Subtasks):**
1. **Definisikan bucket**: Tambah di `supabase/config.toml` bagian `[storage.buckets.activity-images]` (public true, file_size_limit 204800, allowed_mime_types) dan `INSERT ... ON CONFLICT` ke `storage.buckets` pada migrasi rls_grants agar staging/production sama.
1. **Tulis policy storage.objects**: SELECT untuk anon pada bucket; INSERT/UPDATE/DELETE untuk authenticated dengan `(storage.foldername(name))[1] = auth.uid()::text`; INSERT `WITH CHECK` jumlah objek pada prefix `<uid>/<activity_id>/` < 20.
1. **Tulis tes pgTAP**: Buat `supabase/tests/storage.sql`: user A tidak dapat menulis ke prefix user B; objek ke-21 pada satu aktivitas ditolak. Batas MIME/ukuran diverifikasi E2E pada task unggah gambar.

**Dependensi:** `TASK-21`

**Catatan Teknis:**
- Nama berkas gambar UUID sehingga URL tidak dapat ditebak; bukan data pribadi (TECH_SPEC §7.3).

---

### TASK-23: Skrip rollback manual untuk migrasi 1-5

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `data-model` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Sediakan skrip down manual karena Supabase CLI tidak punya rollback bawaan (NFR-10, KEP-12).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Folder `supabase/rollback/` berisi satu `<prefix>_<nama>.down.sql` untuk tiap migrasi 1 sampai 5
- [ ] Menjalankan seluruh skrip down berurutan terbalik pada database lokal mengembalikan skema ke kosong tanpa error
- [ ] Setiap skrip memuat komentar peringatan bahwa data akan hilang dan forward-fix lebih dipilih

**Langkah Eksekusi (Subtasks):**
1. **Tulis skrip down per migrasi**: Untuk tiap migrasi buat file down yang menghapus objek dalam urutan terbalik (policy, index, tabel, fungsi, skema).
1. **Uji rollback lokal**: Jalankan `supabase db reset`, lalu jalankan semua `.down.sql` terbalik lewat `psql`, kemudian jalankan ulang migrasi maju dan pastikan berhasil.

**Dependensi:** `TASK-22`

**Catatan Teknis:**
- Rollback tidak otomatis; produksi lebih memilih forward-fix (TECH_SPEC §11).

---

### TASK-24: app_internal: envelope ok/err, hash token, dan generator token

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `api-endpoint` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Helper dasar RPC: envelope `{ok, data | error_code, message_id, details}`, hash SHA-256 token peserta, dan token acak 256-bit (TECH_SPEC §4.1, KEP-03, KEP-04).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] `app_internal.ok(jsonb)` mengembalikan `{ok:true,data:...}` dan `app_internal.err(code, details)` mengembalikan `{ok:false,error_code,message_id,details}` dengan HTTP 200 semantik
- [ ] `message_id` berbahasa Indonesia tersedia untuk semua kode di TECH_SPEC §4.5 yang berasal dari fungsi
- [ ] `app_internal.hash_token(text)` menghasilkan SHA-256 heksadesimal; `app_internal.new_token()` menghasilkan 43 karakter base64url dari 32 byte CSPRNG

**Langkah Eksekusi (Subtasks):**
1. **Buat migrasi fn_internal dan envelope**: `supabase migration new fn_internal`; tulis `ok` dan `err` plus tabel/ekspresi pemetaan error_code ke message_id (nada ramah siswa sesuai DESIGN §1.3).
1. **Tulis hash_token dan new_token**: `extensions.digest(token, 'sha256')` dikodekan hex; `extensions.gen_random_bytes(32)` dikodekan base64url tanpa padding. Semua fungsi `SET search_path = ''`.
1. **Tulis tes pgTAP**: `supabase/tests/helpers.sql`: panjang token 43, dua token berbeda, hash stabil, bentuk envelope benar.

**Dependensi:** `TASK-21`

**Catatan Teknis:**
- Token mentah tidak pernah disimpan; hanya hash (KEP-04).

---

### TASK-25: app_internal.effective_status dan aturan grace 10 menit

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `api-endpoint` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Hitung status efektif sesi saat dibaca sehingga perilaku RPC tidak bergantung pada cron: kedaluwarsa menjadi closed lalu ended, dan penentuan apakah submit masih diterima (FR-SES-04, FR-SES-06, FR-SEC-09).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Sesi `open` dengan `expires_at <= now()` dianggap `closed` dengan closed_at = expires_at; `now() > expires_at + 10 menit` dianggap `ended`
- [ ] Fungsi menyediakan `submit_allowed`: true bila open; bila closed hanya sampai closed_at + 10 menit; false bila ended
- [ ] Sesi yang ditutup manual tidak otomatis menjadi `ended` (OQ-08 default); join tetap `SESSION_CLOSED` tetapi submit setelah grace mendapat `SESSION_ENDED`

**Langkah Eksekusi (Subtasks):**
1. **Tulis app_internal.effective_status**: Fungsi menerima baris sessions dan mengembalikan (status_efektif, closed_at_efektif, submit_allowed) memakai `clock_timestamp()`.
1. **Tulis tes pgTAP state machine**: `supabase/tests/state_machine.sql` bagian pertama: skenario FR-SES-06 (expires_at 10:00, now 10:01 → join ditolak, peserta mulai 09:55 boleh submit sampai 10:10) dengan waktu disimulasikan lewat argumen/override.

**Dependensi:** `TASK-24`

**Catatan Teknis:**
- Gunakan parameter waktu `p_now` opsional agar mudah diuji deterministik.
- Sweeper pg_cron hanya menyimpan hasilnya (task cron).

---

### TASK-26: app_internal.hit_rate_limit berbasis jendela per menit

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `security` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Rate limiting aman untuk NAT sekolah: bukan per IP, melainkan per (kode, device_id), plafon per kode, dan per token (FR-SEC-04, KEP-09).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] `hit_rate_limit(scope, key, max)` melakukan upsert `window_start = date_trunc('minute', clock_timestamp())`, menaikkan hits, dan mengembalikan false bila melebihi max
- [ ] Satu bucket yang melebihi batas tidak mempengaruhi bucket lain (40 siswa satu IP tetap lolos)
- [ ] Jendela lama dapat dihapus oleh job purge tanpa efek samping

**Langkah Eksekusi (Subtasks):**
1. **Tulis fungsi hit_rate_limit**: `INSERT ... ON CONFLICT (scope, bucket_key, window_start) DO UPDATE SET hits = rate_limits.hits + 1 RETURNING hits`; bandingkan dengan max.
1. **Tulis tes pgTAP**: `supabase/tests/rate_limit.sql`: 10 panggilan lolos dan ke-11 ditolak untuk satu key; key lain tidak terpengaruh; scope `answer` 60 per menit.

**Dependensi:** `TASK-24`

**Catatan Teknis:**
- Batas: join 10/menit per `kode:device_id`, `join_total` 200/menit per kode, `answer` 60/menit per participant_id (TECH_SPEC §4.1).

---

### TASK-27: app_internal.validate_content, validate_settings, dan trigger validate_activity_ready

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `data-model` · **Prioritas:** `HIGH` · **Kompleksitas:** `high` · **Estimasi:** `5 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Validasi konten dan pengaturan di server dengan batas yang sama dengan klien: qa 2-100 soal 2-6 opsi tepat satu benar; pairs 3-100; groups 2-6 grup dan 4-60 item (FR-ACT-01, FR-ACT-05, FR-GAME-05).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] `validate_content(jenis, konten)` menolak jumlah item di bawah minimum atau di atas maksimum PRD §7 (M3), opsi di luar 2-6, dan soal tanpa tepat satu jawaban benar
- [ ] `validate_settings(jsonb)` hanya menerima kunci di tabel skema pengaturan TECH_SPEC §3.2 dengan rentang yang benar (timer_detik 10/20/30/60/null, jumlah_nyawa 1-5, ronde_detik 30-120, mole_ms 800-3000, spawn_ms 500-2000)
- [ ] Trigger `validate_activity_ready` menolak perubahan status ke `siap` bila konten tidak valid (ACTIVITY_NOT_READY)

**Langkah Eksekusi (Subtasks):**
1. **Tulis validate_content**: Fungsi `app_internal.validate_content(jenis text, konten jsonb)` mengembalikan daftar error per field atau boolean; periksa struktur `item_id`, `pertanyaan`, `opsi[].choice_id/teks/is_correct`, `pair_id/kiri_teks/kanan_teks`, `group_id/nama_grup/items`.
1. **Tulis validate_settings**: Terapkan default dan rentang dari tabel TECH_SPEC §3.2; kunci tak dikenal ditolak.
1. **Pasang trigger**: `BEFORE INSERT OR UPDATE OF status ON public.activities` memanggil validate_content bila NEW.status = 'siap'; raise exception dengan pesan `ACTIVITY_NOT_READY`.
1. **Tulis tes pgTAP**: `supabase/tests/settings.sql`: kasus valid dan invalid per jenis; aktivitas draft 0 item tidak bisa menjadi siap (FR-ACT-05).

**Dependensi:** `TASK-24`

**Catatan Teknis:**
- Satu skema Zod `SessionSettings` di klien mencerminkan fungsi ini; pengujian divergensi di task kontrak.
- Panjang teks 80 karakter untuk mole hanya peringatan di klien, bukan error server.

---

### TASK-28: Daftar kata tidak pantas dan fungsi contains_profanity

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `security` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Validasi nickname dan nama asli terhadap daftar kata kasar Bahasa Indonesia di server (FR-ID-03).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Tabel `app_internal.profanity_words` terisi dari daftar yang direview tim (isi daftar tidak ditulis di dokumen PRD/task)
- [ ] `app_internal.contains_profanity(text)` mendeteksi kata dengan normalisasi huruf kecil, spasi/tanda baca disingkirkan, dan substitusi angka umum (0→o, 1→i, 3→e, 4→a, 5→s, @→a)
- [ ] Nama wajar tidak terblokir secara keliru (kata pendek memakai pencocokan kata utuh)

**Langkah Eksekusi (Subtasks):**
1. **Buat tabel dan seed**: Tabel `profanity_words(word text primary key)` dan INSERT awal dari berkas yang disiapkan tim di luar dokumen ini; minta tim mereview daftar sebelum merge.
1. **Tulis contains_profanity**: Normalisasi input, lalu cocokkan substring untuk kata >= 4 huruf dan kata utuh untuk kata lebih pendek.
1. **Tulis tes pgTAP**: Tambahkan kasus ke `rpc_join.sql` nanti; di sini buat `profanity.sql` dengan kasus aman (nama umum Indonesia lolos) dan kasus blokir memakai satu kata uji dari tabel.

**Dependensi:** `TASK-24`

**Catatan Teknis:**
- Daftar yang sama dipakai di klien (src/lib/profanity) dan dijaga sinkron lewat sumber tunggal berkas teks.

---

### TASK-29: app_internal.integrity_weights dan process_integrity_events

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `security` · **Prioritas:** `HIGH` · **Kompleksitas:** `high` · **Estimasi:** `5 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Hitung bobot pelanggaran di server dari `jenis` dan abaikan bobot dari klien; tolak jenis yang hanya boleh dibuat server (PRD §7.8.1, TECH_SPEC §5.4).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Tabel `integrity_weights(jenis, kategori, bobot)` terisi: tab_tersembunyi 1, keluar_fullscreen 1, multi_tab 2, reaksi_tak_wajar 2, dugaan_spoofing 1 (keras); fokus_hilang_singkat 0, koneksi_terputus 0 (lunak); no_fullscreen 0, lingkungan_terbatas 0, grace_warning_shown 0 (info)
- [ ] `process_integrity_events` menerima maksimal 50 event, metadata <= 256 byte per event, dan menolak `reaksi_tak_wajar`/`dugaan_spoofing` dari klien
- [ ] Level `off` tidak mencatat event; `penalty_weight_total` pada attempts = jumlah bobot kategori keras
- [ ] Pada peserta dengan flag `lingkungan_terbatas` atau `no_fullscreen`, event blur/fullscreen yang relevan berbobot 0

**Langkah Eksekusi (Subtasks):**
1. **Buat tabel bobot dan seed**: Tambah migrasi fn_internal bagian tabel konstanta dengan isi taksonomi PRD §7.8.1 plus `grace_warning_shown` (Δ).
1. **Tulis process_integrity_events**: Argumen (attempt_id, events jsonb, integrity_level, capability_flags). Validasi allowlist jenis dan ukuran; hitung bobot dari tabel; INSERT ke integrity_events; update `attempts.penalty_weight_total`.
1. **Terapkan aturan kapabilitas**: Bila capability_flags memuat `lingkungan_terbatas`, bobot `tab_tersembunyi` dan `keluar_fullscreen` = 0; bila `no_fullscreen`, bobot `keluar_fullscreen` = 0. Dokumentasikan interpretasi ini di komentar SQL.
1. **Tulis tes pgTAP**: `supabase/tests/integrity.sql`: bobot dari klien diabaikan, jenis terlarang ditolak, off tidak mencatat, batas 50 event.

**Dependensi:** `TASK-24`, `TASK-18`

**Catatan Teknis:**
- Interpretasi 'penalti blur/fullscreen dinonaktifkan' untuk IAB adalah asumsi default; konfirmasi dengan tim bila berbeda (PRD §7.8.1).
- Server memverifikasi ulang syarat auto-submit pada RPC submit_attempt.

---

### TASK-30: Fungsi skor Kuis dan max_score semua game

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `api-endpoint` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Rumus skor otoritatif Kuis (100 / 100 + floor(50 x T_sisa/T_total)) dengan toleransi 500 ms dan jawaban terlambat tetap diterima berbonus 0, plus penghitungan max_score untuk 4 game (PRD §7.4.1, TECH_SPEC §4.3 RPC-08).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Jawaban salah = 0; benar tanpa timer = 100; benar dengan timer T_total=20 dan T_sisa=10 = 125
- [ ] `T_sisa = max(0, T_total - max(0, elapsed - 500ms))`; jawaban melewati batas waktu tetap benar bernilai 100 (bonus 0)
- [ ] `max_score` = N x 150 (Kuis timer) atau N x 100 (tanpa timer); matching = N_pasang x 100; groupsort = N_item x 100; whackamole = N_soal x 100
- [ ] 10 soal tanpa timer dengan 8 benar menghasilkan skor_mentah 800, max_score 1000, score_percent 80.00 (FR-SCO-02)

**Langkah Eksekusi (Subtasks):**
1. **Tulis app_internal.quiz_points**: Argumen (is_correct, timer_detik, elapsed_ms) → poin sesuai rumus; gunakan `floor`.
1. **Tulis app_internal.max_score_for**: Argumen (game_type, snapshot, pengaturan) → max_score per game sesuai TECH_SPEC §4.4.
1. **Tulis tes pgTAP**: `supabase/tests/score_quiz.sql`: kasus 125 poin (elapsed 10.5 s dari 20 s), kasus terlambat, tanpa timer, dan kasus FR-SCO-02 (80.00).

**Dependensi:** `TASK-27`

**Catatan Teknis:**
- Waktu otoritatif dari server (KEP-05); `OQ-02`: pertahankan rumus PRD dan tambah accuracy_percent.

---

### TASK-31: app_internal.finalize_attempt (skor_mentah, score_percent, accuracy, durasi server)

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `api-endpoint` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Finalisasi attempt dengan durasi otoritatif server dan konversi nilai rapor 0-100 (FR-SCO-02, KEP-05).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] `finalize_attempt` mengisi status (submitted/auto_submitted), skor_mentah, score_percent = round(skor/max x 100, 2) dibatasi 100.00, accuracy_percent, duration_ms = finished_at - started_at, finished_at
- [ ] Untuk Kuis skor_mentah = jumlah `attempt_answers.poin`; untuk game lain skor datang dari fungsi skor game
- [ ] Attempt yang sudah final tidak dapat difinalisasi ulang

**Langkah Eksekusi (Subtasks):**
1. **Tulis finalize_attempt**: Argumen (attempt_id, status, skor opsional, accuracy opsional). Hitung durasi dari `clock_timestamp()` dan `started_at`.
1. **Hitung accuracy dan persen**: accuracy_percent = round(item benar / total item x 100, 2); score_percent dibatasi 100.00.
1. **Tulis tes pgTAP**: Tambah ke `score_quiz.sql`: finalisasi Kuis, finalisasi ganda ditolak, durasi dari server.

**Dependensi:** `TASK-30`

**Catatan Teknis:**
- Durasi dari klien hanya dipakai sanity check dugaan_spoofing, bukan skor.

---

### TASK-32: Fungsi skor Matching Pairs dari log flips

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `api-endpoint` · **Prioritas:** `HIGH` · **Kompleksitas:** `high` · **Estimasi:** `5 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Server memutar ulang log bukaan kartu dan menghitung `max(0, N_pasang x 100 - N_mismatch x 10 - floor(T/5) x 2)` dengan flag reaksi_tak_wajar (FR-GAME-02).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Skor 6 pasang selesai 25 detik dengan 2 mismatch = 570
- [ ] Match sah bila `pair_id` kartu kiri = `pair_id` kartu kanan menurut snapshot; log yang tidak menyelesaikan semua pasangan → VALIDATION_ERROR
- [ ] Durasi total < N_pasang x 1,2 detik memicu flag `reaksi_tak_wajar`; verification_level `verified_partial`
- [ ] Payload `{flips:[{left,right,t}], client_duration_ms}` divalidasi skema; waktu T berasal dari server

**Langkah Eksekusi (Subtasks):**
1. **Tulis app_internal.score_matching**: Argumen (snapshot, payload, duration_ms_server) → (skor, n_mismatch, flags). Petakan card_id ke pair_id dari snapshot.
1. **Validasi log**: Tolak pasangan yang dibuka dua kali setelah cocok, card_id tidak dikenal, dan log tidak lengkap.
1. **Tulis tes pgTAP**: `supabase/tests/score_matching.sql`: kasus 570, log tak lengkap, durasi mustahil.

**Dependensi:** `TASK-30`, `TASK-29`

**Catatan Teknis:**
- Klien membagi ronde 6/8 pasang; server menilai seluruh pasangan di snapshot sekaligus.

---

### TASK-33: Fungsi skor Group Sort dari log placements

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `api-endpoint` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Hitung `N_benar x 100 - N_salah x 25` (cek_instan) atau `N_benar x 100`, dengan N_salah = jumlah kejadian penempatan salah termasuk yang dikoreksi (FR-GAME-03, OQ-11).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] N_benar = item yang penempatan terakhirnya benar menurut snapshot; N_salah = jumlah kejadian penempatan salah
- [ ] cek_instan true: `max(0, N_benar x 100 - N_salah x 25)`; false: `N_benar x 100`; max_score = N_item x 100
- [ ] Payload `{placements:[{item_id, group_id, t}]}` divalidasi; item atau grup tak dikenal ditolak; `verified_partial`

**Langkah Eksekusi (Subtasks):**
1. **Tulis app_internal.score_groupsort**: Argumen (snapshot, pengaturan, payload) → skor dan hitungan; gunakan penempatan terakhir per item.
1. **Validasi payload**: Semua item snapshot harus punya minimal satu penempatan; id harus ada di snapshot.
1. **Tulis tes pgTAP**: `supabase/tests/score_groupsort.sql`: tanpa cek instan, dengan cek instan dan koreksi, payload tidak lengkap.

**Dependensi:** `TASK-30`

**Catatan Teknis:**
- Kunci grup terlihat klien hanya bila cek_instan aktif tetapi tetap dinilai ulang di server (KEP-17).

---

### TASK-34: Fungsi skor Whack-a-Mole dari log taps dengan sanity check 250 ms

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `api-endpoint` · **Prioritas:** `HIGH` · **Kompleksitas:** `high` · **Estimasi:** `5 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Putar ulang log ketukan: benar +100, salah -1 nyawa, berhenti saat nyawa 0 / semua soal benar / waktu ronde habis; flag reaksi_tak_wajar bila > 2 ketukan < 250 ms (FR-GAME-04, OQ-03).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Ketukan benar +100 dan lanjut soal berikutnya; ketukan salah -1 nyawa; permainan berhenti di nyawa 0, semua soal benar, atau saat `hit_t` melewati `ronde_detik`
- [ ] Lebih dari 2 ketukan dengan `hit_t - spawn_t < 250 ms` menghasilkan event `reaksi_tak_wajar` dan attempt tetap tersimpan `verified_partial`
- [ ] max_score = N_soal x 100; payload `{taps:[{item_id, choice_id, spawn_t, hit_t}], client_duration_ms}`; frame_sample dicatat bila ada
- [ ] Default pengaturan: nyawa 3, mole_ms 1500, spawn_ms 900, ronde_detik 60

**Langkah Eksekusi (Subtasks):**
1. **Tulis app_internal.score_whack**: Argumen (snapshot, pengaturan, payload, state urutan soal) → (skor, flags, soal_benar). Validasi urutan item dan choice_id terhadap snapshot.
1. **Terapkan aturan berhenti**: Abaikan ketukan setelah game seharusnya berakhir (nyawa 0, selesai, atau waktu habis) agar log palsu tidak menambah skor.
1. **Tulis tes pgTAP**: `supabase/tests/score_whackamole.sql`: skor normal, kehabisan nyawa, 3 reaksi < 250 ms memicu flag, ketukan setelah game selesai diabaikan.

**Dependensi:** `TASK-30`, `TASK-29`

**Catatan Teknis:**
- `auto_submitted` non-Kuis berskor 0 kecuali sudah ada submit (OQ-03 default).

---

### TASK-35: RPC-12 health_ping untuk keep-alive

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `api-endpoint` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Fungsi ringan yang mengembalikan ok dan waktu server UTC; dipakai workflow keep-alive dan pemeriksaan pemulihan project (NFR-05, KEP-10).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] `POST /rest/v1/rpc/health_ping` dengan header apikey anon mengembalikan `{ok:true,data:{server_time:<UTC ISO 8601>}}` dengan HTTP 200
- [ ] Fungsi tidak menyentuh tabel data peserta dan tidak menulis log berisi data pribadi
- [ ] Fungsi memakai `SECURITY DEFINER` dan `SET search_path = ''`

**Langkah Eksekusi (Subtasks):**
1. **Buat migrasi fn_api_wave1**: `supabase migration new fn_api_wave1`; tulis `public.health_ping()` mengembalikan envelope ok dengan `to_char(clock_timestamp() at time zone 'utc', ...)`.
1. **Tulis tes pgTAP**: `supabase/tests/rpc_health.sql`: bentuk envelope dan format waktu UTC.

**Dependensi:** `TASK-24`

**Catatan Teknis:**
- GRANT EXECUTE diberikan pada task grants gelombang 1.

---

### TASK-36: RPC-11 log_event dengan allowlist dan batas ukuran

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `api-endpoint` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Telemetri klien aman: hanya nama event allowlist, metadata <= 1 KB, session_id ditentukan server dari kode, tanpa nama peserta (PRD §4.2, NFR-09, TECH_SPEC §8.2).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Event yang diterima hanya `student_landing`, `web_vital_lcp`, `teacher_flow_completed`, `rpc_error`; nama lain → VALIDATION_ERROR
- [ ] Metadata > 1 KB ditolak; `session_id` diisi server dari `p_code` dan `participant_id` dari token bila ada
- [ ] Properti `dev` berupa hash terpotong dari `device_id` + `session_id` (bukan device_id mentah) dicatat untuk pasangan KPI-02
- [ ] Rate limit 20 per menit per perangkat untuk `rpc_error`; terlampaui → RATE_LIMIT_EXCEEDED

**Langkah Eksekusi (Subtasks):**
1. **Tulis fungsi log_event**: Argumen `p_event_name text, p_code text DEFAULT NULL, p_device_id uuid DEFAULT NULL, p_metadata jsonb DEFAULT '{}'`. Validasi allowlist dan `pg_column_size`/`octet_length` metadata.
1. **Hitung properti dev dan rate limit**: `dev = left(encode(digest(device_id || session_id, 'sha256'),'hex'), 12)`; terapkan `hit_rate_limit('log', device_id, 20)` untuk event rpc_error.
1. **Tulis tes pgTAP**: `supabase/tests/rpc_log_event.sql`: event valid, event di luar allowlist, metadata besar, `nama_asli` tidak pernah masuk analytics_events.

**Dependensi:** `TASK-26`

**Catatan Teknis:**
- Event server lain (session_opened, student_joined, attempt_started, attempt_finished) dicatat di dalam RPC masing-masing.

---

### TASK-37: RPC-04 get_session_public

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `api-endpoint` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Informasi publik sesi dari kode untuk halaman gabung: status efektif, game, pengaturan publik, wajib nama asli (FR-SES-03, FR-SEC-08).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Kode valid mengembalikan `{status, game_type, integrity_level, wajib_nama_asli, pengaturan_publik:{timer_detik, izinkan_main_ulang}}`
- [ ] Kode tidak terdaftar mengembalikan error `SESSION_NOT_FOUND`; status `closed`/`ended` dikembalikan sebagai ok dengan status tersebut agar UI dapat menampilkan pesan
- [ ] Respons tidak memuat `content_snapshot`, kunci jawaban, atau data peserta

**Langkah Eksekusi (Subtasks):**
1. **Tulis fungsi get_session_public**: Cari sesi dari `upper(trim(p_code))` yang belum ended; gunakan `app_internal.effective_status`. Kembalikan hanya kolom publik.
1. **Tulis tes pgTAP**: Tambah ke `rpc_join.sql`: kode benar, kode salah, sesi closed, tidak ada kebocoran snapshot.

**Dependensi:** `TASK-25`, `TASK-16`

**Catatan Teknis:**
- Kode dinormalisasi huruf besar agar input siswa tidak sensitif huruf.

---

### TASK-38: RPC-01 create_session: validasi aktivitas, kompatibilitas game, dan pengaturan

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `api-endpoint` · **Prioritas:** `URGENT` · **Kompleksitas:** `high` · **Estimasi:** `5 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Bagian pertama create_session: otorisasi guru, kepemilikan aktivitas, status siap, kompatibilitas game dengan jenis konten, dan penggabungan pengaturan dengan presedensi sesi menang (FR-ACT-03, FR-ACT-05, FR-GAME-05, FR-INT-01).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Pemanggil non-guru → `UNAUTHORIZED`; bukan pemilik → `FORBIDDEN`; aktivitas hilang/dihapus → `ACTIVITY_NOT_FOUND`; status draft atau item kurang → `ACTIVITY_NOT_READY`
- [ ] Kompatibilitas: qa → quiz atau whackamole; pairs → matching; groups → groupsort; selain itu `VALIDATION_ERROR` dengan `details.fields`
- [ ] Pengaturan akhir = `activities.pengaturan || p_pengaturan` dan divalidasi `validate_settings`; jumlah_nyawa 3 pada template dan 5 pada sesi menghasilkan 5, template tetap 3
- [ ] `p_integrity_level` default `standar`; nilai di luar off/standar/ketat ditolak; `p_expires_at` di masa lalu ditolak

**Langkah Eksekusi (Subtasks):**
1. **Tulis kerangka create_session**: Fungsi `public.create_session(p_activity_id uuid, p_game_type text, p_pengaturan jsonb DEFAULT '{}', p_integrity_level text DEFAULT 'standar', p_expires_at timestamptz DEFAULT NULL)` dengan pemeriksaan auth.uid() dan role guru dari profiles.
1. **Tambah pemeriksaan aktivitas dan kompatibilitas**: Ambil aktivitas, periksa pemilik, `deleted_at IS NULL`, `status = 'siap'`, `validate_content`; petakan jenis_konten ke game_type yang diizinkan.
1. **Gabungkan dan validasi pengaturan**: `v_pengaturan := a.pengaturan || p_pengaturan`; panggil `validate_settings`; kembalikan `details.fields` bila gagal. Jangan ubah baris activities.
1. **Tulis tes pgTAP awal**: `supabase/tests/rpc_session.sql`: matriks error, kompatibilitas game (FR-ACT-03), presedensi pengaturan (FR-GAME-05).

**Dependensi:** `TASK-27`, `TASK-20`, `TASK-25`

**Catatan Teknis:**
- Insert snapshot dilakukan pada task berikutnya dalam fungsi yang sama.

---

### TASK-39: RPC-01 create_session: kode 6 karakter dan snapshot imutabel

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `api-endpoint` · **Prioritas:** `HIGH` · **Kompleksitas:** `high` · **Estimasi:** `5 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Bagian kedua create_session: generator kode tanpa karakter ambigu dengan rejection sampling, salinan dalam (deep copy) konten ke content_snapshot, dan event session_opened (FR-SES-01, FR-SES-02).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Setiap kode tepat 6 karakter dari alfabet `ABCDEFGHJKMNPQRSTUVWXYZ23456789`, tanpa `0`, `O`, `1`, `I`, `L`; 1.000 kode yang dibangkitkan lolos pemeriksaan
- [ ] `content_snapshot = {jenis_konten, konten}` salinan lengkap saat itu; mengedit atau menghapus aktivitas sesudahnya tidak mengubah snapshot (FR-ACT-02)
- [ ] Bentrok kode diulang sampai 5 kali; respons `{session_id, kode, join_path:'/join/<kode>'}`; event `session_opened` dicatat
- [ ] Satu aktivitas dapat dibuka menjadi banyak sesi paralel dengan data terpisah (FR-SES-07)

**Langkah Eksekusi (Subtasks):**
1. **Tulis app_internal.new_session_code**: Ambil byte acak, buang byte >= 248 (31 x 8) agar tidak bias, petakan `byte % 31` ke alfabet 31 karakter, ulang sampai 6 karakter.
1. **Lengkapi INSERT sesi**: INSERT ke sessions dengan snapshot `jsonb_build_object('jenis_konten', a.jenis_konten, 'konten', a.konten)`, pengaturan akhir, `content_schema_version`, retry 5 kali pada pelanggaran unique.
1. **Catat event dan respons**: INSERT analytics_events `session_opened` (tanpa data pribadi) dan kembalikan envelope ok.
1. **Tulis tes pgTAP**: Lengkapi `rpc_session.sql` dan `snapshot.sql`: 1.000 kode (FR-SES-02), snapshot tetap utuh setelah UPDATE dan soft delete aktivitas (FR-ACT-02, FR-SES-01), isolasi dua sesi paralel (FR-SES-07).

**Dependensi:** `TASK-38`

**Catatan Teknis:**
- Nilai default pengaturan harus sudah digabung sebelum disalin; snapshot memuat kunci jawaban sehingga tidak pernah terbaca anon (RLS).

---

### TASK-40: RPC-02 set_session_status dan transisi state machine

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `api-endpoint` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Transisi open ↔ closed dan ke ended; ended memfinalisasi semua attempt in_progress sebagai auto_submitted (FR-SES-04).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] open→closed mengisi closed_at; closed→open mengosongkan closed_at hanya bila belum ended; open/closed→ended mengisi ended_at
- [ ] Transisi dari `ended` ke status apa pun → `INVALID_TRANSITION`; bukan pemilik → `FORBIDDEN`
- [ ] Saat `ended`, semua attempt `in_progress` difinalisasi `auto_submitted` (Kuis: jumlah poin tercatat; game lain: skor 0)
- [ ] Peserta yang bermain saat sesi `closed` masih dapat submit sampai closed_at + 10 menit; setelahnya `SESSION_ENDED`

**Langkah Eksekusi (Subtasks):**
1. **Tulis fungsi set_session_status**: Argumen `(p_session_id uuid, p_status text)`; periksa pemilik dan tabel transisi dari TECH_SPEC §4.3 RPC-02; kembalikan status baru.
1. **Finalisasi attempt saat ended**: Loop attempt in_progress pada sesi dan panggil `finalize_attempt(…, 'auto_submitted')`; catat integrity bila perlu.
1. **Tulis tes pgTAP**: Lengkapi `state_machine.sql`: semua transisi legal dan ilegal, grace 10 menit (FR-SES-04), ended → auto_submitted (OQ-03).

**Dependensi:** `TASK-39`, `TASK-31`

**Catatan Teknis:**
- `OQ-08` default: sesi yang ditutup manual tidak otomatis menjadi ended.

---

### TASK-41: RPC-05 join_session: rate limit, status sesi, dan validasi input

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `api-endpoint` · **Prioritas:** `URGENT` · **Kompleksitas:** `high` · **Estimasi:** `5 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Bagian pertama join_session: rate limit per (kode, device_id) dan plafon per kode, pemeriksaan status sesi, validasi input dan persetujuan privasi (FR-AUTH-04, FR-ID-01, FR-ID-03, FR-SEC-04, FR-SEC-08).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Argumen: `p_code, p_nama_asli, p_nickname, p_device_id, p_consent, p_capabilities`; `p_capabilities` difilter ke subset `no_fullscreen`, `lingkungan_terbatas`
- [ ] 10 percobaan per menit per (kode, device_id) dan 200 per menit per kode; terlampaui → `RATE_LIMIT_EXCEEDED`
- [ ] Kode tak ada → `SESSION_NOT_FOUND`; efektif closed → `SESSION_CLOSED`; ended → `SESSION_ENDED`
- [ ] `nama_asli` 1-60 karakter (wajib bila `wajib_nama_asli`), `nickname` 2-20 karakter setelah trim dan perataan spasi, `p_consent=true`; pelanggaran → `VALIDATION_ERROR` dengan `details.fields`; kata kasar → `PROFANITY_DETECTED`

**Langkah Eksekusi (Subtasks):**
1. **Tulis kerangka join_session**: Fungsi `public.join_session(...)` mengembalikan envelope. Panggil `hit_rate_limit('join', code||':'||device_id, 10)` dan `hit_rate_limit('join_total', code, 200)`.
1. **Periksa status sesi**: Gunakan `effective_status`; petakan ke SESSION_NOT_FOUND/CLOSED/ENDED.
1. **Validasi input**: Trim dan ratakan spasi pada nickname; kumpulkan error per field ke `details.fields`; panggil `contains_profanity` untuk kedua teks; periksa `p_consent`.
1. **Tulis tes pgTAP awal**: `supabase/tests/rpc_join.sql`: rate limit, tiga status sesi, validasi, profanity (FR-ID-03), consent wajib (FR-SEC-08).

**Dependensi:** `TASK-26`, `TASK-28`, `TASK-25`, `TASK-39`

**Catatan Teknis:**
- `device_id` adalah UUID acak buatan klien, bukan fingerprinting (KEP-04, FR-SEC-07).

---

### TASK-42: RPC-05 join_session: nickname unik, token peserta, dan identitas privat

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `api-endpoint` · **Prioritas:** `HIGH` · **Kompleksitas:** `high` · **Estimasi:** `5 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Bagian kedua join_session: advisory lock per sesi untuk sufiks nickname, INSERT participants + participant_identities, token 256-bit satu kali, dan event student_joined (FR-ID-01, FR-ID-02, FR-AUTH-04).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Nickname kembar dalam sesi menjadi `Dimas #2`, `Dimas #3`, dst. (maks 24 karakter, tidak peka huruf besar/kecil) tanpa error pada 40 join berurutan dengan nickname sama
- [ ] Respons memuat `participant_id`, `participant_token` (43 karakter, hanya sekali), `nickname` final, dan `session{id,kode,game_type,integrity_level,pengaturan_publik}`
- [ ] Hanya hash SHA-256 token disimpan; `participant_identities.consent_accepted_at = now()`; pemanggil authenticated mengisi `participants.user_id`
- [ ] Event `student_joined` dicatat server; `nama_asli` tidak masuk analytics_events

**Langkah Eksekusi (Subtasks):**
1. **Ambil advisory lock dan pilih nickname**: `pg_advisory_xact_lock(hashtext(session_id::text))`; coba nickname dasar, lalu `base || ' #' || n` dengan pemotongan agar total <= 24 karakter.
1. **INSERT peserta dan identitas**: Buat token via `new_token()`, simpan `hash_token`, INSERT participants (capability_flags) lalu participant_identities.
1. **Catat event dan susun respons**: INSERT `student_joined` ke analytics_events; kembalikan envelope ok sesuai contoh TECH_SPEC §4.3.
1. **Lengkapi tes pgTAP**: Tambah ke `rpc_join.sql`: Dimas/Dimas #2 (FR-ID-01), 40 join berurutan sukses dengan token unik (FR-AUTH-04), consent_accepted_at tercatat, anon tidak dapat SELECT participants/identities (FR-ID-02).

**Dependensi:** `TASK-41`, `TASK-24`

**Catatan Teknis:**
- Konkurensi sebenarnya (40 klien serentak) diukur lewat skrip beban pada task instrumentasi KPI-06.

---

### TASK-43: RPC-06 start_attempt untuk Kuis (mulai atau lanjutkan)

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `api-endpoint` · **Prioritas:** `HIGH` · **Kompleksitas:** `high` · **Estimasi:** `5 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Mulai attempt Kuis atau kembalikan attempt in_progress yang ada, hitung max_score, simpan seed acak dan urutan soal, serta kirim soal pertama tanpa kunci jawaban (FR-GAME-01, FR-GAME-08, FR-ID-06).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Attempt in_progress yang ada dikembalikan apa adanya (resume); idempoten secara alami
- [ ] `izinkan_main_ulang=false` dan attempt resmi sudah ada → `MAX_ATTEMPTS_REACHED`; sesi closed hanya melanjutkan attempt in_progress; ended → `SESSION_ENDED`
- [ ] Respons Kuis `{attempt_id, game_type, total_items, max_score, current:{item_id, pertanyaan, opsi:[{choice_id,teks}], gambar_url, timer_detik}}` tanpa `is_correct`
- [ ] `acak_soal`/`acak_opsi` memakai seed server yang disimpan di `attempts.state`; baris attempt_answers soal 1 dibuat dengan `server_started_at = clock_timestamp()`; event `attempt_started` dicatat

**Langkah Eksekusi (Subtasks):**
1. **Verifikasi token dan status sesi**: Hash token → participants; terapkan aturan effective_status; token salah → `INVALID_PARTICIPANT_TOKEN`.
1. **Resume atau hitung jatah**: Cari attempt in_progress; bila tidak ada, hitung attempt resmi dan terapkan `izinkan_main_ulang`.
1. **Buat attempt dan state**: INSERT attempts dengan attempt_no berikutnya, max_score (`max_score_for`), verification_level `verified_full`, `state` memuat seed, urutan item/opsi, indeks aktif, dan `last_activity_at`.
1. **Buat soal pertama dan respons**: INSERT attempt_answers untuk soal aktif (server_started_at); bangun payload tanpa kunci; catat event; susun respons.
1. **Tulis tes pgTAP**: `supabase/tests/rpc_attempt.sql`: MAX_ATTEMPTS_REACHED (FR-ID-06), resume, closed/ended, payload tidak memuat is_correct.

**Dependensi:** `TASK-42`, `TASK-30`

**Catatan Teknis:**
- `state.last_activity_at` dipakai sweeper untuk menandai abandoned.
- Payload game lain ditambahkan pada gelombang 2.

---

### TASK-44: RPC-07 get_attempt_state untuk pemulihan setelah refresh

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `api-endpoint` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Pulihkan progres setelah refresh atau putus singkat tanpa kehilangan jawaban dan tanpa menghitungnya sebagai pelanggaran keras (FR-GAME-08).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Token valid dan attempt milik peserta mengembalikan `{attempt_id, status, answered_count, total_items, current|payload}` sesuai game, tanpa kunci jawaban
- [ ] Attempt bukan milik peserta atau tidak ada → `ATTEMPT_NOT_FOUND`; token salah → `INVALID_PARTICIPANT_TOKEN`
- [ ] Memanggil fungsi ini tidak mengubah `server_started_at` soal aktif dan memperbarui `state.last_activity_at`

**Langkah Eksekusi (Subtasks):**
1. **Tulis fungsi get_attempt_state**: Argumen `(p_token text, p_attempt_id uuid)`; verifikasi token dan kepemilikan; untuk Kuis kembalikan soal aktif dari state; untuk game lain kembalikan payload awal (diisi gelombang 2).
1. **Perbarui last_activity_at**: Set `state = jsonb_set(state, '{last_activity_at}', ...)` tanpa mengubah indeks soal.
1. **Tulis tes pgTAP**: Tambah ke `rpc_attempt.sql`: resume di soal ke-5 dari 10 setelah dua pemanggilan, token orang lain ditolak.

**Dependensi:** `TASK-43`

**Catatan Teknis:**
- Sesi `ended` tetap boleh dibaca state-nya agar siswa melihat hasil; submit baru ditolak.

---

### TASK-45: RPC-08 submit_answer: idempotensi, rate limit, dan guard

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `api-endpoint` · **Prioritas:** `URGENT` · **Kompleksitas:** `high` · **Estimasi:** `5 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Bagian pertama submit_answer: cek idempotency_key, rate limit token 60/menit, verifikasi token/attempt, status sesi dan grace, serta pemeriksaan soal aktif (FR-SCO-01, FR-SEC-04, FR-SEC-09).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Pemanggilan ulang dengan `(participant_id, key)` yang sama mengembalikan respons tersimpan tanpa memproses ulang
- [ ] Token spam > 60 request per menit → `RATE_LIMIT_EXCEEDED` hanya untuk token itu; peserta lain tidak terganggu
- [ ] Sesi `ended`/lewat grace → `SESSION_ENDED`; attempt sudah selesai → `ATTEMPT_ALREADY_SUBMITTED`; attempt bukan milik peserta → `ATTEMPT_NOT_FOUND`
- [ ] `p_item_id` bukan soal aktif → `ITEM_OUT_OF_ORDER`; `p_choice_id` tidak ada di opsi → `VALIDATION_ERROR`

**Langkah Eksekusi (Subtasks):**
1. **Tulis kerangka submit_answer**: Argumen `(p_token, p_attempt_id, p_item_id, p_choice_id, p_idempotency_key uuid, p_integrity_events jsonb DEFAULT '[]')`. Langkah 1: cari `(participant_id, key)` di idempotency_keys.
1. **Rate limit dan guard**: `hit_rate_limit('answer', participant_id, 60)`; verifikasi token, kepemilikan attempt, status in_progress, `submit_allowed` dari effective_status.
1. **Periksa soal aktif dan opsi**: Bandingkan `p_item_id` dengan item aktif di `attempts.state`; pastikan `p_choice_id` ada di opsi snapshot.
1. **Tulis tes pgTAP**: `idempotency.sql` (tiga kali retry = satu skor, FR-SCO-01), `rate_limit.sql` (isolasi token, FR-SEC-04), `state_machine.sql` (FR-SEC-09).

**Dependensi:** `TASK-43`, `TASK-29`

**Catatan Teknis:**
- Respons idempotensi disimpan dengan TTL 24 jam (`expires_at`).

---

### TASK-46: RPC-08 submit_answer: penilaian, penyimpanan, dan finalisasi

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `api-endpoint` · **Prioritas:** `HIGH` · **Kompleksitas:** `high` · **Estimasi:** `5 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Bagian kedua submit_answer: nilai terhadap snapshot dengan waktu server, simpan attempt_answers, proses event integritas, majukan state, dan finalisasi di soal terakhir (FR-GAME-01, FR-SCO-02).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Jawaban benar dengan sisa waktu 10 dari 20 detik memberi 125 poin; terlambat tetap diterima bernilai 100 (bonus 0); salah 0
- [ ] Respons `{is_correct, poin, correct_choice_id, finished, next, summary}`; `correct_choice_id` hanya dikirim setelah soal dijawab
- [ ] Soal terakhir memfinalisasi attempt (`submitted`, skor_mentah, score_percent, accuracy_percent, duration_ms server) dan mengisi `summary`; event `attempt_finished` dicatat
- [ ] `p_integrity_events` diproses lewat `process_integrity_events`; respons disimpan di idempotency_keys

**Langkah Eksekusi (Subtasks):**
1. **Nilai jawaban**: Hitung `elapsed = clock_timestamp() - server_started_at`; panggil `quiz_points`; UPDATE attempt_answers (is_correct, poin, server_answered_at, duration_ms).
1. **Majukan state atau finalisasi**: Perbarui indeks aktif dan buat baris attempt_answers soal berikutnya dengan `server_started_at`; bila terakhir panggil `finalize_attempt` dan susun `summary` (benar, salah, rata-rata waktu).
1. **Proses integritas dan idempotensi**: Panggil `process_integrity_events` dengan level sesi; simpan respons ke idempotency_keys dan kembalikan envelope.
1. **Tulis tes pgTAP**: Lengkapi `score_quiz.sql`: kasus 125 poin via RPC, jawaban terlambat, finalisasi 10 soal 80.00; pastikan respons soal belum dijawab tidak memuat kunci.

**Dependensi:** `TASK-45`, `TASK-31`

**Catatan Teknis:**
- Konkurensi: gunakan `SELECT ... FOR UPDATE` pada baris attempt agar klik ganda tidak menghasilkan skor ganda.

---

### TASK-47: RPC-09 submit_attempt: guard, durasi server, dan finalisasi Kuis

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `api-endpoint` · **Prioritas:** `HIGH` · **Kompleksitas:** `high` · **Estimasi:** `5 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Inti submit_attempt: guard yang sama dengan submit_answer, durasi otoritatif server, flag dugaan_spoofing, penanganan p_reason auto_integrity, dan finalisasi attempt Kuis yang belum selesai (FR-SCO-01, FR-SCO-02, FR-INT-03).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Argumen `(p_token, p_attempt_id, p_payload jsonb, p_idempotency_key uuid, p_integrity_events jsonb DEFAULT '[]', p_reason text DEFAULT 'normal')`; respons `{attempt_id, status, skor_mentah, max_score, score_percent, accuracy_percent, duration_ms, verification_level}`
- [ ] `duration_ms` = finished_at - started_at dari server; selisih dengan `client_duration_ms` > 3 detik membuat event `dugaan_spoofing`
- [ ] `p_reason='auto_integrity'` hanya diterima bila total bobot keras hasil hitungan server >= 5 dan ada event `grace_warning_shown`; selain itu diperlakukan `normal`
- [ ] Untuk Kuis RPC hanya memfinalisasi attempt in_progress (mis. waktu habis di klien); idempotency identik dengan submit_answer

**Langkah Eksekusi (Subtasks):**
1. **Tulis kerangka dan guard**: Gunakan pola guard yang sama dengan submit_answer (idempotensi, rate limit, token, status, grace). Ekstrak ke fungsi internal bersama bila perlu.
1. **Hitung durasi dan spoofing**: Hitung durasi server; bandingkan dengan `client_duration_ms` di payload; buat event server-only `dugaan_spoofing`.
1. **Validasi auto_integrity**: Jumlahkan bobot keras dari integrity_events di DB ditambah event dalam panggilan; terima `auto_integrity` hanya bila >= 5 dan ada `grace_warning_shown`, status `auto_submitted`.
1. **Finalisasi Kuis dan tes pgTAP**: Panggil `finalize_attempt`; tulis `rpc_attempt.sql` untuk auto_integrity ditolak/diterima dan durasi spoofing.

**Dependensi:** `TASK-46`

**Catatan Teknis:**
- Dispatch game lain ditambahkan pada gelombang 2 (matching, groupsort, whackamole).

---

### TASK-48: RPC-10 get_leaderboard (hanya nickname)

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `api-endpoint` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Peringkat sesi yang tidak pernah membocorkan nama asli, diurutkan best_score DESC lalu best_duration_ms ASC (FR-SCO-03).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Argumen `(p_session_id uuid, p_token text)`; token harus milik sesi tersebut, selain itu `INVALID_PARTICIPANT_TOKEN`
- [ ] Siswa A (800, 45.000 ms) dan Siswa B (800, 38.000 ms): B di peringkat atas; setiap baris hanya `{rank, nickname, best_score, best_duration_ms, is_current_player}`
- [ ] Mengembalikan 50 teratas ditambah baris pemain saat ini bila di luar 50; hanya attempt submitted/auto_submitted dengan `archived_at IS NULL`; tetap dapat dipanggil setelah sesi `ended`
- [ ] Jika `izinkan_main_ulang` aktif, best_score adalah skor tertinggi peserta; respons tidak memuat `nama_asli` dalam bentuk apa pun

**Langkah Eksekusi (Subtasks):**
1. **Tulis fungsi get_leaderboard**: CTE best attempt per peserta (`max(skor_mentah)` dan durasi attempt terbaik), `row_number()` berdasarkan urutan, filter archived.
1. **Tambah baris pemain saat ini**: UNION baris `is_current_player` bila rank > 50.
1. **Tulis tes pgTAP**: `supabase/tests/leaderboard.sql`: urutan (FR-SCO-03), tanpa nama_asli, token sesi lain ditolak, panggilan setelah ended.

**Dependensi:** `TASK-47`

**Catatan Teknis:**
- Polling klien 15 detik hanya saat tab terlihat (TECH_SPEC §4.1).

---

### TASK-49: RPC-03 get_session_results untuk guru

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `api-endpoint` · **Prioritas:** `HIGH` · **Kompleksitas:** `high` · **Estimasi:** `5 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Tabel hasil lengkap per sesi untuk guru pemilik, termasuk nama asli, skor persen, badge verifikasi, bobot integritas, dan status (FR-SCO-04, FR-SCO-08, FR-SES-07).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Hanya guru pemilik; selain itu `FORBIDDEN`/`UNAUTHORIZED`
- [ ] Baris memuat participant_id, attempt_id, nama_asli, nickname, skor_mentah, max_score, score_percent, accuracy_percent, duration_ms, verification_level, penalty_weight_total, status, finished_at, capability_flags, dan penanda `perlu_ditinjau` bila ada event reaksi_tak_wajar
- [ ] Respons juga memuat metadata sesi (kode, game_type, status efektif, integrity_level, jumlah peserta) dan hanya data sesi tersebut (tidak tercampur sesi lain)
- [ ] Attempt yang diarsipkan tidak muncul

**Langkah Eksekusi (Subtasks):**
1. **Tulis fungsi get_session_results**: Verifikasi pemilik; JOIN sessions, participants, participant_identities, attempts (attempt terbaik per peserta atau seluruh attempt resmi), agregasi bobot dan flag.
1. **Tambah metadata sesi**: Sertakan `session{kode, game_type, status, integrity_level, opened_at}` dan hitungan.
1. **Tulis tes pgTAP**: Tambah ke `rpc_session.sql`: isolasi sesi 8A/8B (FR-SES-07), guru lain ditolak, nama_asli hanya di respons ini.

**Dependensi:** `TASK-47`, `TASK-21`

**Catatan Teknis:**
- Pagination 10/25/50 dilakukan di klien; ukuran kecil (~200 baris).

---

### TASK-50: Migrasi 7: GRANT EXECUTE eksplisit RPC gelombang 1

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `security` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Berikan EXECUTE hanya pada role yang sesuai Bagian 4.2 dan buktikan melalui pgTAP bahwa anon tidak dapat memanggil RPC guru.

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] RPC-01, 02, 03 hanya untuk `authenticated`; RPC-04, 05, 06, 07, 08, 09, 10, 11, 12 untuk `anon` dan `authenticated`
- [ ] Memanggil `create_session`, `set_session_status`, atau `get_session_results` sebagai anon ditolak (permission denied)
- [ ] Tidak ada fungsi di skema public yang dapat dieksekusi role anon di luar daftar ini

**Langkah Eksekusi (Subtasks):**
1. **Tulis GRANT di migrasi fn_api_wave1**: `GRANT EXECUTE ON FUNCTION ... TO ...` per RPC sesuai kolom Akses TECH_SPEC §4.2.
1. **Tulis tes pgTAP**: `supabase/tests/rpc_grants.sql` memakai `function_privs_are`/`has_function_privilege` untuk setiap fungsi dan memeriksa daftar fungsi public tak terdaftar.
1. **Jalankan seluruh suite**: `supabase db reset && supabase test db`; semua tes gelombang 1 lulus.

**Dependensi:** `TASK-35`, `TASK-36`, `TASK-37`, `TASK-40`, `TASK-44`, `TASK-48`, `TASK-49`

**Catatan Teknis:**
- Kontrak Gelombang 1 dikunci setelah task ini dan task kontrak frontend selesai (TECH_SPEC §4); perubahan berikutnya lewat Change Request.

---

### TASK-51: RPC-06 start_attempt: payload Matching, Group Sort, Whack-a-Mole

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `api-endpoint` · **Prioritas:** `HIGH` · **Kompleksitas:** `high` · **Estimasi:** `5 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Perluas start_attempt dengan payload game selain Kuis sesuai matriks trust boundary (FR-GAME-02, FR-GAME-03, FR-GAME-04).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Matching: semua kartu `{card_id, pair_id, side, teks, gambar_url}` diacak server; max_score = N_pasang x 100; `verified_partial`
- [ ] Group Sort: `groups[{group_id,nama_grup}]` dan `items[{item_id,teks}]` tanpa `group_id` per item kecuali `cek_instan=true`; max_score = N_item x 100
- [ ] Whack-a-Mole: per mole `{item_id, pertanyaan, opsi[{choice_id,teks,is_correct}]}` plus parameter jumlah_nyawa, ronde_detik, mole_ms, spawn_ms; max_score = N_soal x 100
- [ ] `attempts.started_at` dibuat server untuk semua game; `get_attempt_state` mengembalikan payload yang sama untuk resume

**Langkah Eksekusi (Subtasks):**
1. **Buat migrasi fn_api_wave2**: `supabase migration new fn_api_wave2`; `CREATE OR REPLACE` start_attempt dengan cabang per game_type.
1. **Bangun payload per game**: Ikuti tabel TECH_SPEC §4.4 kolom Payload dan Tidak dikirim; simpan seed acak di attempts.state.
1. **Perbarui get_attempt_state**: Kembalikan payload yang sama untuk game non-Kuis.
1. **Tulis tes pgTAP**: Tambah ke `rpc_attempt.sql`: payload tiap game, groupsort tanpa kunci saat cek_instan=false.

**Dependensi:** `TASK-50`, `TASK-32`, `TASK-33`, `TASK-34`

**Catatan Teknis:**
- `OQ-03` dan `OQ-11` default dipakai; konsekuensi: skor game aksi hanya verified_partial (KEP-17).

---

### TASK-52: RPC-09 submit_attempt: dispatch penilaian game non-Kuis

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `api-endpoint` · **Prioritas:** `HIGH` · **Kompleksitas:** `high` · **Estimasi:** `5 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Hubungkan submit_attempt ke fungsi skor Matching, Group Sort, dan Whack-a-Mole, catat event flag server, dan simpan frame_sample (FR-GAME-02 s/d FR-GAME-04, KPI-05).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Payload divalidasi per game dan dinilai di server; `verification_level = verified_partial`; skor, score_percent, accuracy_percent, duration_ms tersimpan
- [ ] Event `reaksi_tak_wajar` dari fungsi skor ditulis ke integrity_events dengan bobot dari tabel; attempt tetap tersimpan dan terlihat badge Perlu Ditinjau (FR-GAME-04)
- [ ] Payload Whack-a-Mole dengan `frame_sample {p95_ms, frames}` menulis event analytics `frame_sample`
- [ ] Payload yang tidak sesuai skema game → `VALIDATION_ERROR`

**Langkah Eksekusi (Subtasks):**
1. **Tambah dispatch di submit_attempt**: `CASE game_type` memanggil `score_matching`, `score_groupsort`, `score_whack`; teruskan hasil ke `finalize_attempt`.
1. **Tulis event flag dan frame_sample**: INSERT integrity_events untuk flag server dan analytics_events `frame_sample` bila ada.
1. **Tulis tes pgTAP**: Tambah ke `rpc_attempt.sql`: submit tiap game memberi skor sesuai AC (570 Matching, kasus Group Sort, kasus Whack reaksi tak wajar), payload salah → VALIDATION_ERROR.

**Dependensi:** `TASK-51`

**Catatan Teknis:**
- Idempotensi dan guard sama dengan inti submit_attempt.

---

### TASK-53: RPC-13 get_integrity_detail

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `api-endpoint` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Rincian kejadian integritas per attempt untuk guru pemilik; keputusan akhir ada di guru dan skor asli tidak diubah (FR-INT-05).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Guru pemilik menerima daftar event `{jenis, kategori, bobot, metadata, occurred_at}` untuk attempt tertentu; bukan pemilik → `FORBIDDEN`
- [ ] Attempt tidak ada → `ATTEMPT_NOT_FOUND`; skor attempt tidak berubah oleh pemanggilan ini

**Langkah Eksekusi (Subtasks):**
1. **Tulis fungsi get_integrity_detail**: Argumen `(p_attempt_id uuid)`; verifikasi kepemilikan lewat sessions.teacher_id; kembalikan event terurut `occurred_at`.
1. **Tulis tes pgTAP**: Tambah ke `integrity.sql`: 3 flag tab_tersembunyi terlihat lengkap, guru lain ditolak.

**Dependensi:** `TASK-50`

**Catatan Teknis:**
- Tidak ada diskualifikasi atau nilai nol otomatis (FR-INT-05).

---

### TASK-54: RPC-14 update_participant dengan audit_logs

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `api-endpoint` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Koreksi nama_asli atau nickname oleh guru pemilik, selalu tercatat di audit_logs dengan payload sebelum dan sesudah (FR-ID-05).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Hanya guru pemilik sesi; validasi nama 1-60, nickname 2-20 unik per sesi (tidak peka huruf besar/kecil) dan profanity
- [ ] Setiap perubahan menulis `audit_logs` dengan `actor_id`, `aksi`, `entitas`, `entitas_id`, `payload_before`, `payload_after`, `session_id`, `created_at`
- [ ] Tidak ada UPDATE langsung ke participant_identities dari klien; koreksi 'Dmas Pratama' → 'Dimas Pratama' tercermin di hasil

**Langkah Eksekusi (Subtasks):**
1. **Tulis fungsi update_participant**: Argumen `(p_participant_id uuid, p_nama_asli text DEFAULT NULL, p_nickname text DEFAULT NULL)`; verifikasi pemilik; validasi; UPDATE kedua tabel sesuai argumen.
1. **Tulis audit**: INSERT audit_logs dengan before/after dalam transaksi yang sama.
1. **Tulis tes pgTAP**: `supabase/tests/audit.sql`: koreksi tercatat (FR-ID-05), nickname duplikat ditolak, guru lain ditolak.

**Dependensi:** `TASK-50`, `TASK-28`

**Catatan Teknis:**
- `audit_logs.session_id` cascade memastikan nama lama ikut terhapus saat retensi 90 hari (TECH_SPEC §7.3).

---

### TASK-55: RPC-15 delete_session_data (hapus permanen sesi)

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `api-endpoint` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Guru pemilik dapat menghapus permanen sesi beserta seluruh data peserta kapan saja (FR-SEC-06, hak subjek data).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Hanya guru pemilik; bukan pemilik → `FORBIDDEN`
- [ ] Setelah pemanggilan, baris sessions, participants, participant_identities, attempts, attempt_answers, integrity_events, audit_logs, dan analytics_events terkait hilang (cascade)
- [ ] Aktivitas sumber tidak ikut terhapus

**Langkah Eksekusi (Subtasks):**
1. **Tulis fungsi delete_session_data**: Argumen `(p_session_id uuid)`; verifikasi pemilik; `DELETE FROM public.sessions WHERE id = ...`; kembalikan jumlah peserta yang terhapus.
1. **Tulis tes pgTAP**: `supabase/tests/retention.sql` bagian manual: seluruh tabel turunan kosong setelah hapus; aktivitas tetap ada.

**Dependensi:** `TASK-50`

**Catatan Teknis:**
- Konfirmasi dua langkah ada di UI; server tidak meminta konfirmasi tambahan.

---

### TASK-56: RPC-16 get_item_analysis (Should)

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `api-endpoint` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Laporan akurasi per soal Kuis: persentase benar, distribusi opsi pengecoh, dan rata-rata waktu jawab, diurutkan dari tersulit (FR-SCO-06).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Untuk sesi Kuis mengembalikan per soal `{item_id, pertanyaan, persen_benar, distribusi_opsi[{choice_id,teks,jumlah}], rata_waktu_ms}` terurut persen benar menaik
- [ ] Hanya guru pemilik; sesi non-Kuis mengembalikan daftar kosong dengan `available:false`
- [ ] Menggunakan `attempt_answers` dan `content_snapshot`, mengabaikan attempt yang diarsipkan

**Langkah Eksekusi (Subtasks):**
1. **Tulis fungsi get_item_analysis**: Agregasi attempt_answers per item_ref terhadap snapshot; hitung persen benar, distribusi `jawaban_diberikan`, rata `duration_ms`.
1. **Tulis tes pgTAP**: Tambah `item_analysis.sql`: 30 peserta simulasi, urutan soal tersulit di atas.

**Dependensi:** `TASK-50`

**Catatan Teknis:**
- Prioritas Should; boleh dipotong bila Minggu 3 terlambat (TR-05).

---

### TASK-57: RPC-17 archive_attempt (Should)

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `api-endpoint` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Guru menyembunyikan attempt tidak valid dari hasil dan leaderboard tanpa menghapus data (FR-SCO-07, TR-10).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] `archive_attempt(p_attempt_id, p_archived boolean DEFAULT true)` mengisi atau mengosongkan `archived_at` hanya untuk pemilik sesi
- [ ] Attempt arsip tidak muncul di get_leaderboard maupun get_session_results dan tidak masuk rata-rata kelas

**Langkah Eksekusi (Subtasks):**
1. **Tulis fungsi archive_attempt**: Verifikasi pemilik lewat session; UPDATE `archived_at = CASE WHEN p_archived THEN now() ELSE NULL END`.
1. **Tulis tes pgTAP**: Tambah ke `leaderboard.sql`: setelah arsip entri hilang dari leaderboard dan hasil.

**Dependensi:** `TASK-50`

---

### TASK-58: RPC-18 duplicate_activity (Should)

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `api-endpoint` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Salin aktivitas milik guru secara atomik menjadi draft baru berjudul 'Salinan - [Judul]' (FR-ACT-04).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Aktivitas baru berstatus `draft`, judul `Salinan - <judul>` (dipotong agar <= 120 karakter), konten dan pengaturan JSON identik
- [ ] Bukan pemilik → `FORBIDDEN`; aktivitas dihapus → `ACTIVITY_NOT_FOUND`
- [ ] Aktivitas asli dan sesi lamanya tidak berubah

**Langkah Eksekusi (Subtasks):**
1. **Tulis fungsi duplicate_activity**: INSERT ... SELECT dari activities dengan teacher_id = auth.uid(), status 'draft', judul diawali 'Salinan - ' dan dipotong.
1. **Tulis tes pgTAP**: Tambah ke `rpc_session.sql`: judul, status draft, konten identik, guru lain ditolak.

**Dependensi:** `TASK-50`

**Catatan Teknis:**
- Gambar yang dirujuk memakai path Storage yang sama; tidak ada penyalinan berkas.

---

### TASK-59: RPC-19 get_my_history untuk siswa akun (Should)

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `api-endpoint` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Riwayat bermain siswa yang login: skor tertinggi dan posisi leaderboard per sesi (FR-ID-04).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Hanya `authenticated`; mengembalikan sesi yang pernah diikuti lewat `participants.user_id = auth.uid()` dengan judul aktivitas, game_type, skor, score_percent, rank, dan waktu
- [ ] Tidak mengembalikan nama peserta lain dan tidak mengembalikan nama asli
- [ ] Peserta tamu (user_id NULL) tidak pernah muncul

**Langkah Eksekusi (Subtasks):**
1. **Tulis fungsi get_my_history**: JOIN participants, attempts, sessions, activities; hitung rank per sesi dengan window function.
1. **Tulis tes pgTAP**: Tambah `history.sql`: siswa akun melihat riwayat sendiri, tamu tidak, user lain tidak.

**Dependensi:** `TASK-50`

**Catatan Teknis:**
- Prioritas Should; flag build-time `VITE_FF_STUDENT_ACCOUNT`.

---

### TASK-60: Migrasi 8: GRANT EXECUTE RPC gelombang 2

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `security` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Berikan EXECUTE eksplisit untuk RPC-13 s/d 19 dan perbarui tes grants.

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] RPC-13, 14, 15, 16, 17, 18 hanya untuk `authenticated` dan RPC-19 untuk `authenticated`; anon ditolak
- [ ] `rpc_grants.sql` mencakup seluruh 19 RPC dan lulus
- [ ] `supabase test db` seluruhnya hijau

**Langkah Eksekusi (Subtasks):**
1. **Tambah GRANT gelombang 2**: Tambahkan GRANT di akhir migrasi fn_api_wave2 sesuai TECH_SPEC §4.2.
1. **Perluas tes grants**: Perbarui `rpc_grants.sql` dengan seluruh RPC gelombang 2.
1. **Jalankan seluruh suite**: `supabase db reset && supabase test db`.

**Dependensi:** `TASK-52`, `TASK-53`, `TASK-54`, `TASK-55`, `TASK-56`, `TASK-57`, `TASK-58`, `TASK-59`

**Catatan Teknis:**
- Kontrak Gelombang 2 dikunci setelah task ini (target 2026-10-30); OQ-03 dan OQ-11 harus terjawab atau defaultnya disetujui.

---

### TASK-61: Fungsi sweep_sessions: simpan status efektif dan tutup attempt menggantung

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `api-endpoint` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Sweeper menyimpan hasil status efektif, memfinalisasi attempt pada sesi ended, menandai abandoned dan expired (FR-SES-06, TECH_SPEC §5.3).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Sesi kedaluwarsa disimpan sebagai `closed` lalu `ended` sesuai aturan effective_status; attempt in_progress pada sesi ended menjadi `auto_submitted`
- [ ] Attempt in_progress tanpa `state.last_activity_at` baru selama > 30 menit menjadi `abandoned`; yang melewati batas sesi menjadi `expired`
- [ ] Fungsi idempoten dan tidak bergantung pada urutan eksekusi

**Langkah Eksekusi (Subtasks):**
1. **Tulis app_internal.sweep_sessions**: Update sessions menurut effective_status; finalisasi attempt memakai `finalize_attempt`; update status abandoned/expired berdasarkan `last_activity_at`.
1. **Tulis tes pgTAP**: Tambah ke `state_machine.sql`: sweeper menyimpan closed/ended, abandoned setelah 30 menit simulasi, perilaku RPC sama dengan atau tanpa sweeper.

**Dependensi:** `TASK-40`

**Catatan Teknis:**
- Perilaku RPC tidak boleh bergantung pada cron (TECH_SPEC §4.3).

---

### TASK-62: Fungsi purge_retention dan purge_rate_limits

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `security` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Retensi 90 hari otomatis untuk data pribadi dan pembersihan idempotency_keys serta rate_limits (FR-SEC-06, OD-04).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] `purge_retention` menghapus sessions dengan `opened_at` lebih dari 90 hari (cascade ke semua tabel turunan) dan idempotency_keys kedaluwarsa
- [ ] `purge_rate_limits` menghapus jendela lebih tua dari 10 menit
- [ ] Kedua fungsi idempoten; sesi 91 hari terhapus, sesi 89 hari tetap

**Langkah Eksekusi (Subtasks):**
1. **Tulis purge_retention**: `DELETE FROM public.sessions WHERE opened_at < now() - interval '90 days'` lalu hapus idempotency_keys dengan expires_at < now().
1. **Tulis purge_rate_limits**: Hapus baris dengan window_start lebih tua dari 10 menit.
1. **Tulis tes pgTAP**: Lengkapi `retention.sql`: skenario 91 hari vs 89 hari, seluruh tabel turunan (termasuk audit_logs) kosong.

**Dependensi:** `TASK-55`

**Catatan Teknis:**
- Ringkasan agregat KPI wajib diekspor sebelum purge menghapus data (TECH_SPEC §8.2).

---

### TASK-63: Migrasi 9: aktifkan pg_cron dan jadwalkan job

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `integration` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Jadwalkan empat job pg_cron dalam UTC (TECH_SPEC §5.3).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Ekstensi `pg_cron` aktif; job terdaftar: sweep_sessions `* * * * *`, purge_retention `0 19 * * *` (02:00 WIB), purge_rate_limits `*/10 * * * *`, keepalive_internal `0 */12 * * *` (`SELECT 1`)
- [ ] Penjadwalan idempoten (menjalankan migrasi ulang tidak menggandakan job)
- [ ] `cron.job` menampilkan 4 job pada database lokal/staging

**Langkah Eksekusi (Subtasks):**
1. **Buat migrasi cron**: `supabase migration new cron`; `CREATE EXTENSION IF NOT EXISTS pg_cron`; gunakan `cron.schedule` dengan nama job unik dan `cron.unschedule` sebelum menjadwalkan ulang.
1. **Verifikasi**: Query `cron.job` dan `cron.job_run_details`; catat bahwa keep-alive utama tetap workflow GitHub Actions (KEP-10).

**Dependensi:** `TASK-61`, `TASK-62`

**Catatan Teknis:**
- pg_cron ikut berhenti saat project di-pause sehingga bukan satu-satunya keep-alive (TR-01).
- Pemeriksaan mingguan `cron.job_run_details` tercantum di runbook (TR-09).

---

### TASK-64: Skrip rollback untuk migrasi 6 sampai 9

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `data-model` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Lengkapi skrip down manual untuk fungsi internal, RPC, dan cron (NFR-10).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] `supabase/rollback/` memuat down script untuk migrasi fn_internal, fn_api_wave1, fn_api_wave2, dan cron
- [ ] Menjalankan semua down terbalik lalu migrasi maju kembali berhasil tanpa error

**Langkah Eksekusi (Subtasks):**
1. **Tulis skrip down**: `DROP FUNCTION` eksplisit dengan signature, `cron.unschedule`, dan penghapusan tabel konstanta.
1. **Uji rollback lokal**: Reset database, jalankan down terbalik, lalu `supabase db reset` lagi.

**Dependensi:** `TASK-63`

**Catatan Teknis:**
- Forward-fix lebih dipilih daripada rollback destruktif di produksi.

---

### TASK-65: supabase/seed.sql: aktivitas demo dan sesi demo per game

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `data-model` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Data demo untuk pengembangan dan demo: 3 aktivitas (qa 10 soal, pairs 15 pasang, groups 12 item) dan satu sesi per game.

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] `supabase db reset` memuat 3 aktivitas valid berstatus siap dan 4 sesi demo (quiz, matching, groupsort, whackamole) dengan kode valid
- [ ] Seluruh konten lolos `validate_content`; teks berbahasa Indonesia
- [ ] Seed tidak berisi password, kunci, atau data pribadi nyata

**Langkah Eksekusi (Subtasks):**
1. **Tambah guru demo placeholder**: Insert baris `auth.users` dengan UUID tetap dan email `.local` tanpa password usable agar FK teacher_id valid; password diatur oleh skrip seed-users.
1. **Tulis aktivitas dan sesi demo**: Isi konten sesuai struktur PRD §7 (M3); buat sesi lewat INSERT langsung dengan snapshot dan kode contoh.
1. **Verifikasi**: `supabase db reset` dan periksa jumlah baris serta `validate_content`.

**Dependensi:** `TASK-60`

**Catatan Teknis:**
- Seed hanya berjalan di lokal/staging; production tidak pernah menjalankan seed (TECH_SPEC §3.4).

---

### TASK-66: scripts/seed-demo-users.ts (lokal/staging saja)

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `setup` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Buat akun demo guru dan siswa akun lewat Admin API dengan kunci dari mesin developer, tanpa pernah menyimpan rahasia di repositori.

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Skrip menolak berjalan bila `BRAINWALL_ENV=production` atau URL tidak sesuai target lokal/staging yang diizinkan
- [ ] Password dan kunci dibaca dari variabel lingkungan di mesin developer, tidak ada literal rahasia di repo
- [ ] Menjalankan skrip dua kali tidak membuat akun ganda dan mengatur role guru/siswa lewat metadata

**Langkah Eksekusi (Subtasks):**
1. **Tulis skrip dengan tsx**: `pnpm add -D tsx`; buat `scripts/seed-demo-users.ts` memakai `@supabase/supabase-js` Admin API; baca kunci dari env.
1. **Tambah penjagaan environment**: Tolak bila env menandai production; cetak pesan Bahasa Indonesia yang jelas.
1. **Jalankan lokal**: `pnpm exec tsx scripts/seed-demo-users.ts`; verifikasi profil role di tabel profiles.

**Dependensi:** `TASK-1`, `TASK-65`

**Catatan Teknis:**
- `SUPABASE_SERVICE_ROLE_KEY` hanya ada di mesin developer untuk skrip ini dan tidak pernah di Vercel atau repo (FR-SEC-02).

---

### TASK-67: supabase/analytics/kpi.sql untuk KPI-02, 03, 04, 05, 12

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `integration` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Kumpulan query manual pembuktian KPI dari analytics_events (TECH_SPEC §8.2).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] KPI-02: median selisih ts_server pasangan `student_landing` dan `attempt_started` dengan `dev` dan session_id sama
- [ ] KPI-03: median `elapsed_ms` `teacher_flow_completed` dipisah via_import true/false
- [ ] KPI-04: P75 `value_ms` web_vital_lcp; KPI-05: P95 `p95_ms` frame_sample; KPI-12: attempt_finished / student_joined per sesi
- [ ] Berkas bukan migrasi dan tidak dijalankan otomatis

**Langkah Eksekusi (Subtasks):**
1. **Tulis query KPI**: Gunakan `percentile_cont` untuk median/P75/P95; kelompokkan per sesi bila relevan.
1. **Uji dengan data seed**: Isi beberapa analytics_events contoh di database lokal dan jalankan query; periksa hasil masuk akal.

**Dependensi:** `TASK-60`

**Catatan Teknis:**
- Ekspor ringkasan agregat ke QA_PILOT_REPORT.md sebelum purge 90 hari.

---

### TASK-68: Workflow keepalive.yml (health_ping tiap 3 hari)

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `integration` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Keep-alive utama dari GitHub Actions agar project Supabase Free tidak ter-pause (NFR-05, KEP-10).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Workflow dengan cron `0 3 */3 * *` (UTC) dan `workflow_dispatch` memanggil `POST $SUPABASE_URL/rest/v1/rpc/health_ping` dengan header apikey
- [ ] Workflow gagal (merah) bila HTTP bukan 200 atau `ok` bukan true
- [ ] URL dan anon key dibaca dari Actions variables `SUPABASE_URL` dan `SUPABASE_ANON_KEY`, tanpa literal di berkas

**Langkah Eksekusi (Subtasks):**
1. **Tulis keepalive.yml**: Gunakan `curl --fail` dengan JSON kosong, parse respons dengan `jq -e '.ok == true'`.
1. **Catat risiko dan jalankan manual**: Dokumentasikan bahwa GitHub menonaktifkan workflow terjadwal pada repo publik tidak aktif 60 hari; jalankan lewat workflow_dispatch untuk membuktikan.

**Dependensi:** `TASK-1`, `TASK-50`, `TASK-9`

**Catatan Teknis:**
- Variabel Actions diisi manual oleh pemilik repo (lihat prereq).

---

### TASK-69: Validasi environment (Zod) dan klien supabase-js

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `setup` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Satu modul untuk membaca variabel VITE_* dengan validasi dan satu klien Supabase yang hanya memakai kunci anon (FR-SEC-02).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] `src/lib/env.ts` memvalidasi VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, VITE_APP_BASE_URL, VITE_USE_MOCK dengan Zod dan gagal jelas bila hilang (kecuali pada mode mock)
- [ ] `src/lib/supabase/client.ts` mengekspor satu klien dengan sesi Auth tersimpan; tidak ada referensi `service_role` di source
- [ ] `pnpm build` lalu `pnpm check:secrets` lulus

**Langkah Eksekusi (Subtasks):**
1. **Tulis env.ts**: Parse `import.meta.env` dengan skema Zod; ekspor objek `env` bertipe; `VITE_USE_MOCK` menjadi boolean.
1. **Tulis klien supabase**: `createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true } })`.
1. **Tulis tes Vitest**: Uji env valid, env tidak lengkap, dan mode mock tanpa URL.

**Dependensi:** `TASK-4`, `TASK-8`, `TASK-5`

**Catatan Teknis:**
- Jangan pernah mengimpor kunci dari berkas selain env Vite.

---

### TASK-70: Skema Zod konten (qa, pairs, groups) dan SessionSettings

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `data-model` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Satu sumber skema di klien yang mencerminkan validate_content dan validate_settings di server, termasuk batas PRD §7 (M3).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Skema `qa`: 2-100 soal, 2-6 opsi per soal, tepat satu `is_correct`; `pairs`: 3-100 pasang; `groups`: 2-6 grup dan total 4-60 item
- [ ] `SessionSettings` memuat timer_detik (10/20/30/60/null), acak_soal, acak_opsi, jumlah_nyawa 1-5, ronde_detik 30-120, mole_ms 800-3000, spawn_ms 500-2000, cek_instan, izinkan_main_ulang, wajib_nama_asli dengan default TECH_SPEC §3.2
- [ ] Teks opsi > 80 karakter menghasilkan peringatan (bukan error) untuk konten yang dimainkan sebagai Whack-a-Mole

**Langkah Eksekusi (Subtasks):**
1. **Tulis skema konten**: `src/lib/schemas/content.ts`: struktur `item_id, pertanyaan, opsi[{choice_id,teks,is_correct}], gambar_url?`; `pair_id, kiri_teks, kanan_teks, kiri_gambar?, kanan_gambar?`; `group_id, nama_grup, items[{item_id,teks}]`. Teks pertanyaan maks 300.
1. **Tulis SessionSettings**: `src/lib/schemas/settings.ts` dengan default dan rentang; ekspor tipe dan fungsi `mergeSettings(template, session)` dengan presedensi sesi menang (FR-GAME-05).
1. **Tulis tes Vitest**: `src/lib/schemas/schemas.test.ts`: kasus valid/invalid per jenis, mergeSettings (jumlah_nyawa 3 vs 5), peringatan 80 karakter.

**Dependensi:** `TASK-2`

**Catatan Teknis:**
- Server tetap memvalidasi ulang (jangan percaya klien).
- Timer adalah satu pengaturan `timer_detik`, bukan per soal (TECH_SPEC §3.2); DESIGN §7.2 menulis pilihan timer per soal, defaultnya mengikuti TECH_SPEC.

---

### TASK-71: contract.ts: envelope, kode error, dan skema RPC guru serta join

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `api-endpoint` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Cermin Bagian 4 TECH_SPEC di `src/lib/rpc/contract.ts` untuk envelope, katalog error, dan RPC-01, 02, 04, 05, 11, 12.

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Skema envelope diskriminasi `{ok:true,data}` atau `{ok:false,error_code,message_id,details?}` dan enum seluruh `error_code` TECH_SPEC §4.5 termasuk INTERNAL_ERROR dan NETWORK_ERROR
- [ ] Argumen dan respons Zod tersedia untuk create_session, set_session_status, get_session_public, join_session, log_event, health_ping sesuai contoh JSON Bagian 4
- [ ] Tipe TypeScript diturunkan dari skema (`z.infer`) dan diekspor

**Langkah Eksekusi (Subtasks):**
1. **Tulis envelope dan enum error**: Buat `ErrorCode` enum Zod dan `envelope(dataSchema)` generik.
1. **Tulis skema RPC**: Buat skema request/response per RPC; `join_session` memuat participant_id, participant_token, nickname, session{id,kode,game_type,integrity_level,pengaturan_publik}.
1. **Tulis tes Vitest**: Validasi fixture contoh dari TECH_SPEC lolos dan fixture rusak gagal.

**Dependensi:** `TASK-70`

**Catatan Teknis:**
- Perubahan kontrak hanya lewat Change Request (TECH_SPEC §10.6); pemilik: Nama A.

---

### TASK-72: contract.ts: skema RPC bermain, hasil, dan payload 4 game

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `api-endpoint` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Lengkapi contract.ts untuk RPC-03, 06, 07, 08, 09, 10, 13-17 dan payload per game (TECH_SPEC §4.4).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Skema start_attempt per game (quiz, matching, groupsort, whackamole) memakai union diskriminasi `game_type`; payload Kuis tidak memiliki field `is_correct`
- [ ] Skema submit_answer, submit_attempt (payload flips/placements/taps + client_duration_ms + frame_sample), get_leaderboard, get_session_results, get_integrity_detail
- [ ] Skema IntegrityEvent: jenis dari allowlist klien, metadata <= 256 byte

**Langkah Eksekusi (Subtasks):**
1. **Tulis skema payload game**: Ikuti tabel TECH_SPEC §4.4 untuk setiap game; `taps[{item_id,choice_id,spawn_t,hit_t}]`, `flips[{left,right,t}]`, `placements[{item_id,group_id,t}]`.
1. **Tulis skema respons RPC**: Respons sesuai Bagian 4.3: submit_answer (`is_correct, poin, correct_choice_id, finished, next, summary`), submit_attempt, leaderboard (tanpa nama_asli).
1. **Tulis tes Vitest**: Pastikan skema leaderboard menolak field `nama_asli` dan fixture contoh lolos.

**Dependensi:** `TASK-71`

**Catatan Teknis:**
- Tipe hasil `supabase gen types` hanya mencakup tabel; Zod menjaga bentuk RPC (TECH_SPEC §6.4).

---

### TASK-73: Wrapper rpc(): parse envelope, peta error, dan retry idempoten

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `api-endpoint` · **Prioritas:** `HIGH` · **Kompleksitas:** `high` · **Estimasi:** `5 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Semua pemanggilan RPC melewati satu fungsi yang mem-parse envelope dengan Zod, memetakan kegagalan transport, dan mengulang otomatis hanya RPC idempoten (NFR-04).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Kegagalan jaringan menghasilkan error `NETWORK_ERROR`; HTTP >= 400 dari PostgREST menjadi `INTERNAL_ERROR`; pesan SQL mentah tidak pernah ditampilkan
- [ ] RPC idempoten (submit_answer, submit_attempt, start_attempt, get_*) diulang sampai 3 kali dengan jeda 1, 2, 4 detik dan `idempotency_key` yang sama; `join_session` tidak pernah diulang otomatis
- [ ] Hasil ber-tipe `Result<T, RpcError>` dengan `error_code`, `message_id`, dan `details.fields`

**Langkah Eksekusi (Subtasks):**
1. **Tulis rpc()**: `src/lib/rpc/index.ts`: `rpc(name, args, schema)` memanggil `supabase.rpc`, mem-parse envelope, mengembalikan Result.
1. **Tambah retry backoff**: Parameter `idempotent: boolean`; gunakan jeda `[1000,2000,4000]` ms dan hentikan pada error bisnis (ok:false).
1. **Tulis tes Vitest**: Dengan fake timers: tiga retry berurutan memakai key sama, join tidak diulang, error bisnis tidak diulang.

**Dependensi:** `TASK-72`, `TASK-69`

**Catatan Teknis:**
- Waktu tunggu 1/2/4 detik mengikuti NFR-04.

---

### TASK-74: Strategi mock: MSW, fixture, dan VITE_USE_MOCK

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `integration` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Frontend dapat dikerjakan tanpa Supabase memakai mock yang bentuknya identik dengan kontrak dan divalidasi skema yang sama (TECH_SPEC §6.4, TR-04).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] `VITE_USE_MOCK=true` menjalankan MSW di dev dan mencegat `POST /rest/v1/rpc/:nama` dengan fixture yang divalidasi skema contract.ts
- [ ] `VITE_USE_MOCK=false` melewati mock sepenuhnya dan MSW tidak ikut ke bundle produksi
- [ ] Fixture mencakup alur sukses dan error utama RPC gelombang 1 (join, start_attempt Kuis, submit_answer, leaderboard)

**Langkah Eksekusi (Subtasks):**
1. **Pasang MSW**: `pnpm add -D msw`; buat `src/mocks/browser.ts` dan `src/mocks/handlers.ts`; aktifkan hanya bila `env.VITE_USE_MOCK` di `main.tsx` dengan dynamic import.
1. **Tulis fixture dan handler**: Handler per RPC mengembalikan envelope dari fixture contoh TECH_SPEC; sediakan varian error (SESSION_CLOSED, PROFANITY_DETECTED).
1. **Validasi fixture dengan Zod**: Tes Vitest memastikan setiap fixture lolos skema kontrak.

**Dependensi:** `TASK-72`

**Catatan Teknis:**
- Gunakan dynamic import agar MSW tidak masuk bundle awal (batas 180 KB).

---

### TASK-75: Kamus microcopy: error_code ke teks Indonesia dan label CTA baku

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `functional` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Satu tempat untuk seluruh pesan error dan label tombol sesuai tone of voice DESIGN §1.3 dan taksonomi error PRD §9.3.

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Setiap `error_code` TECH_SPEC §4.5 memiliki pesan Bahasa Indonesia ramah (siswa) atau ringkas profesional (guru) tanpa istilah teknis
- [ ] Konstanta CTA baku: Mulai Bermain, Lanjut, Buat Aktivitas, Simpan Perubahan, Terbitkan Aktivitas, Ekspor CSV
- [ ] Istilah dilarang (Kuis/Game sebagai nama entitas, PIN, Token, Kode Room) tidak muncul di kamus

**Langkah Eksekusi (Subtasks):**
1. **Tulis kamus error**: `src/lib/microcopy/errors.ts` map ErrorCode → {siswa, guru}; contoh siswa: 'Belum tepat, yuk perhatikan petunjuknya dan lanjut ke soal berikutnya!' untuk umpan balik jawaban.
1. **Tulis konstanta label**: `src/lib/microcopy/labels.ts` berisi CTA baku dan istilah resmi (Aktivitas, Hasil, Kode Aktivitas).
1. **Tulis tes Vitest**: Tes memastikan semua ErrorCode terpetakan dan tidak ada kata terlarang.

**Dependensi:** `TASK-71`

**Catatan Teknis:**
- Kode sesi di UI disebut 'Kode Aktivitas' (DESIGN §1.3) walau entitas teknisnya sesi.

---

### TASK-76: Komponen Button dan IconButton (5 varian, 3 ukuran, 8 state)

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `ui-ux` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Tombol sesuai DESIGN §5.2.A dan matriks 8 state §5.1.

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Varian primary, secondary, outline, ghost, danger dengan ukuran sm 36px, md 44px, lg 52px; target sentuh >= 44px pada `pointer: coarse`
- [ ] Loading menampilkan Loader2 sambil mempertahankan label dan lebar, `aria-busy=true`, dan menonaktifkan klik ganda; IconButton wajib `aria-label` (TypeScript)
- [ ] Tidak ada nilai hex/px/durasi mentah di kode; semua gaya memakai token tokens.css atau utilitas Tailwind (DESIGN §11)
- [ ] Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis Button.tsx**: `src/components/ui/Button.tsx` dengan varian dan ukuran dari token; hover hanya di `@media (hover: hover)`; active `scale(0.98)` dengan duration-fast.
1. **Tulis IconButton.tsx**: Prop `aria-label` wajib; ikon 20px; `aria-hidden` pada ikon.
1. **Verifikasi state**: Render halaman uji sementara dan periksa 8 state; jalankan helper axe; hapus halaman uji.

**Dependensi:** `TASK-4`, `TASK-6`

**Catatan Teknis:**
- Gunakan ikon lucide-react saja; Loader2 berputar nonaktif bila prefers-reduced-motion.

---

### TASK-77: Komponen Input, Textarea, dan Select

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `ui-ux` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Field form 44px dengan label terlihat, state error, dan penghitung karakter (DESIGN §5.2.B).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Input/Select tinggi 44px radius 12px teks 16px; label `<label>` di atas kontrol dengan jarak 8px; placeholder tidak menggantikan label
- [ ] State error: border 2px error, ikon XCircle 16px, pesan di bawah, `aria-invalid` dan `aria-describedby`
- [ ] Textarea menampilkan penghitung karakter dan tinggi minimal 96px; Select native memakai ikon ChevronDown
- [ ] Tidak ada nilai hex/px/durasi mentah di kode; semua gaya memakai token tokens.css atau utilitas Tailwind (DESIGN §11)
- [ ] Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis Input.tsx dan Select.tsx**: Dalam `src/components/ui/`; fokus: border 2px primary + shadow-focus; hover border-strong.
1. **Tulis Textarea.tsx**: Prop `maxLength` dan penghitung `n/maks` dengan `aria-live=polite`.
1. **Verifikasi**: Periksa semua state di halaman uji dan jalankan axe.

**Dependensi:** `TASK-76`

---

### TASK-78: Komponen Checkbox, Radio, Switch, Chip, dan Badge

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `ui-ux` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Kontrol kecil dengan area sentuh 44x44px dan state terpilih berikon (DESIGN §5.1, §10).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Checkbox dan Radio visual 24px dengan area sentuh 44x44px; Switch 52x32px dengan `role=switch`
- [ ] Chip filter memakai `aria-pressed` dan ikon Check saat terpilih; Badge memakai pasangan token `-surface` dan `-text` untuk status success/warning/error dan kategori
- [ ] Status tidak hanya bergantung pada warna (ikon + teks)
- [ ] Tidak ada nilai hex/px/durasi mentah di kode; semua gaya memakai token tokens.css atau utilitas Tailwind (DESIGN §11)
- [ ] Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis Checkbox, Radio, Switch**: Elemen asli `<input>` yang di-style token; fokus 3px outline.
1. **Tulis Chip dan Badge**: Chip sebagai `<button aria-pressed>`; Badge pil dengan varian status.
1. **Verifikasi**: Uji keyboard (Space/Enter) dan kontras dengan axe.

**Dependensi:** `TASK-76`

**Catatan Teknis:**
- Palet kategori mata pelajaran tidak dipakai di MVP (OQ-04).

---

### TASK-79: Komponen Card, ProgressBar, dan Skeleton

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `ui-ux` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Kartu, bar progres, dan placeholder loading bebas layout shift (DESIGN §5.2.C-D, §6.2).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Card radius 16px, border default, shadow-sm, padding 20px (16px mobile, 24px besar); varian interaktif naik 2px saat hover hanya di perangkat pointer
- [ ] ProgressBar tinggi 12px (gameplay) / 8px, animasi `transform: scaleX`, atribut `role=progressbar` dan aria-valuemin/max/now
- [ ] Skeleton berukuran identik dengan komponen aslinya sehingga CLS = 0
- [ ] Tidak ada nilai hex/px/durasi mentah di kode; semua gaya memakai token tokens.css atau utilitas Tailwind (DESIGN §11)
- [ ] Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis Card.tsx**: Varian `static` dan `interactive`; transisi `transform` dan `box-shadow`.
1. **Tulis ProgressBar.tsx dan Skeleton.tsx**: ProgressBar memakai transform-origin kiri; Skeleton menerima width/height dari token.
1. **Verifikasi**: Periksa dengan Playwright dan axe.

**Dependensi:** `TASK-4`

**Catatan Teknis:**
- Hanya properti transform/opacity yang dianimasikan (DESIGN §8).

---

### TASK-80: Komponen Modal/BottomSheet dan Toast

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `ui-ux` · **Prioritas:** `HIGH` · **Kompleksitas:** `high` · **Estimasi:** `5 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Dialog terpusat di >= 600px dan bottom sheet di < 600px dengan focus trap, serta toast ber-role (DESIGN §5.2.D).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Modal max-width 560px radius 24px; < 600px menjadi bottom sheet radius `24px 24px 0 0`; `role=dialog`, `aria-modal=true`, Escape menutup, fokus kembali ke pemicu
- [ ] Focus trap menjaga Tab tetap di dalam dialog; animasi mount/unmount dengan Motion (240ms/350ms, ease-out)
- [ ] Toast di z-toast (1000) dengan `role=alert` untuk error/feedback dan `role=status` untuk sukses; provider dan hook `useToast`
- [ ] Tidak ada nilai hex/px/durasi mentah di kode; semua gaya memakai token tokens.css atau utilitas Tailwind (DESIGN §11)
- [ ] Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis Modal.tsx**: Gunakan elemen `<dialog>` atau portal dengan focus trap manual; ukuran responsif via `useMediaQuery`.
1. **Tulis Toast.tsx**: Provider + antrean; pasangan warna status; durasi otomatis 5 detik, error menunggu ditutup.
1. **Verifikasi**: Uji Tab/Escape, pengembalian fokus, dan reduced motion di Playwright.

**Dependensi:** `TASK-76`

**Catatan Teknis:**
- Gunakan Motion hanya untuk mount/unmount; hover dan fokus memakai CSS murni (DESIGN §8).

---

### TASK-81: Komponen Tabs dengan navigasi panah keyboard

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `ui-ux` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Tabs aksesibel untuk Creator Studio (mobile) dan halaman Hasil.

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] `role=tablist/tab/tabpanel`, `aria-selected`, panah kiri/kanan memindahkan fokus dan Home/End berfungsi
- [ ] Tab aktif memakai `--border-focus` bawah dan teks primary-hover; target sentuh >= 44px
- [ ] Tidak ada nilai hex/px/durasi mentah di kode; semua gaya memakai token tokens.css atau utilitas Tailwind (DESIGN §11)
- [ ] Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis Tabs.tsx**: Komponen terkontrol dan tak-terkontrol dengan roving tabindex.
1. **Verifikasi**: Uji panah, Home/End, dan axe.

**Dependensi:** `TASK-76`

---

### TASK-82: Komponen DataTable dan Pagination

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `ui-ux` · **Prioritas:** `HIGH` · **Kompleksitas:** `high` · **Estimasi:** `5 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Tabel nilai padat dengan baris 48px, Inter tabular, kolom pertama sticky di mobile, dan sorting aksesibel (DESIGN §7.4).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Tinggi baris dan header 48px, font Inter 14px dengan `tabular-nums`; kolom pertama `position: sticky; left: 0` di < 600px dengan bayangan kanan tipis
- [ ] Header kolom dapat diurutkan dengan `aria-sort=ascending|descending`; Pagination memilih 10/25/50 baris dengan target sentuh >= 44px
- [ ] Tabel bebas horizontal scroll pada body halaman (scroll hanya di kontainer tabel)
- [ ] Tidak ada nilai hex/px/durasi mentah di kode; semua gaya memakai token tokens.css atau utilitas Tailwind (DESIGN §11)
- [ ] Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis DataTable.tsx**: Generik berbasis definisi kolom; sorting terkontrol; sticky first column dengan z-index token.
1. **Tulis Pagination.tsx**: Kontrol halaman, ukuran halaman 10/25/50, label Bahasa Indonesia.
1. **Verifikasi**: Uji di 360x800 bahwa nama tetap terlihat saat tabel digeser; jalankan axe.

**Dependensi:** `TASK-78`, `TASK-79`

**Catatan Teknis:**
- Pagination dilakukan di klien karena hasil <= sekitar 200 baris (TECH_SPEC §4.1).

---

### TASK-83: EmptyState, ErrorState, dan pembungkus ScreenState

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `ui-ux` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Pola lima kondisi layar baku PRD §13: kosong, loading, parsial, aktif, error (DESIGN §6.1).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] EmptyState dan ErrorState memakai lingkaran 64px (primary-subtle / error-surface), ikon 32px, judul H3, deskripsi maksimal 42ch, tombol CTA md
- [ ] `ScreenState` menerima status dari TanStack Query atau hasil RPC lalu merender Skeleton, EmptyState, banner parsial, atau ErrorState
- [ ] Spinner hanya untuk aksi lokal di dalam tombol; struktur halaman memakai Skeleton
- [ ] Tidak ada nilai hex/px/durasi mentah di kode; semua gaya memakai token tokens.css atau utilitas Tailwind (DESIGN §11)
- [ ] Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis EmptyState dan ErrorState**: Dalam `src/components/ui/`; judul dan CTA via props.
1. **Tulis ScreenState**: API `<ScreenState query={q} empty={...} partial={...}>` yang memetakan status ke komponen yang tepat.
1. **Verifikasi**: Render ketiga kondisi di halaman uji; jalankan axe.

**Dependensi:** `TASK-79`, `TASK-76`

**Catatan Teknis:**
- Dipakai oleh seluruh layar pada tabel TECH_SPEC §6.3.

---

### TASK-84: Layout: PageContainer, SkipLink, Header, dan BottomNav

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `ui-ux` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Kerangka halaman dan navigasi empat menu dengan perilaku per breakpoint (DESIGN §3, §4).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] PageContainer max-width 1280px dengan gutter 16/24/32px; Header 56px (mobile) / 64px (>= 600px); BottomNav hanya < 600px berisi Beranda, Template, Aktivitas Saya, Profil dengan `aria-current=page`
- [ ] SkipLink adalah elemen fokus pertama dan mengarah ke `#main-content`; BottomNav memakai `env(safe-area-inset-bottom)`
- [ ] Header dan BottomNav disembunyikan pada rute `/play/*`
- [ ] Tidak ada nilai hex/px/durasi mentah di kode; semua gaya memakai token tokens.css atau utilitas Tailwind (DESIGN §11)
- [ ] Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis PageContainer dan SkipLink**: Gunakan token layout `--container-max` dan `--page-gutter`; SkipLink tampak saat fokus.
1. **Tulis Header dan BottomNav**: Ikon Home, LayoutGrid, FolderKanban, UserCircle (24px mobile, 20px desktop); item aktif memakai latar primary-subtle.
1. **Tulis AppLayout**: Layout route yang menyembunyikan navigasi bila `useMatch('/play/*')`.
1. **Verifikasi**: Playwright di 360x800 dan 1280x800 serta axe.

**Dependensi:** `TASK-76`, `TASK-75`

**Catatan Teknis:**
- Tidak ada sidebar vertikal (DESIGN §4.1).

---

### TASK-85: AuthProvider, hook role, dan guard rute

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `security` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> State sesi Auth tunggal dengan peran dari tabel profiles dan guard untuk rute guru dan peserta (FR-AUTH-03).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] `AuthProvider` memantau `onAuthStateChange` dan memuat role dari `profiles`; hook `useAuth()` memberi session, role, loading
- [ ] `RequireGuru` mengarahkan pengguna tanpa role guru ke `/login?next=<rute>`; `RequireLogin` untuk /profile dan /riwayat
- [ ] Guard tidak berkedip (menampilkan Skeleton saat loading) dan `next` hanya menerima path internal

**Langkah Eksekusi (Subtasks):**
1. **Tulis AuthProvider**: `src/features/auth/AuthProvider.tsx` dengan React context; ambil `profiles` milik sendiri setelah login.
1. **Tulis guard**: `RequireGuru` dan `RequireLogin`; validasi `next` dimulai dengan `/` dan bukan `//`.
1. **Tulis tes Vitest**: Uji redirect tanpa sesi, guru lolos, siswa akun ditolak di rute guru.

**Dependensi:** `TASK-69`, `TASK-83`

**Catatan Teknis:**
- Guard di klien bukan batas keamanan; RLS/RPC yang menegakkan (FR-AUTH-03).

---

### TASK-86: Routing, code-splitting, dan halaman 404

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `functional` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Susun rute TECH_SPEC §6.1 dengan React Router, React.lazy per rute, QueryClientProvider, dan ToastProvider.

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Rute terdefinisi: /, /join, /join/:code, /play/:sessionId, /login, /register, /reset-password, /activities, /riwayat, /creator/new, /creator/:activityId, /results/:sessionId, /templates, /profile, dan 404
- [ ] Seluruh rute selain halaman gabung dimuat lazy; entry chunk tetap <= 180 KB gzip (`pnpm check:bundle`)
- [ ] Refresh pada URL dalam berfungsi di Vercel preview berkat rewrite SPA

**Langkah Eksekusi (Subtasks):**
1. **Tulis router**: `src/routes/index.tsx` dengan `createBrowserRouter`, AppLayout, guard guru untuk /activities, /creator/*, /results/*.
1. **Pasang provider**: Di `main.tsx`: QueryClientProvider (staleTime wajar), AuthProvider, ToastProvider, RouterProvider.
1. **Tulis placeholder lazy**: Buat halaman placeholder per rute untuk menjaga struktur; task fitur menggantinya.
1. **Verifikasi**: `pnpm build && pnpm check:bundle`; buka rute dalam via `pnpm preview`.

**Dependensi:** `TASK-84`, `TASK-85`, `TASK-10`

**Catatan Teknis:**
- Sintaks `:param` (bukan `[param]` ala Next.js) sesuai Δ TECH_SPEC §6.1.
- `/results/:sessionId` per sesi, bukan per aktivitas (OQ-05).

---

### TASK-87: Halaman login guru dan siswa akun

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `functional` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Login email + password via Supabase Auth dengan pesan error yang tidak membocorkan keberadaan email (FR-AUTH-01).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Email dan password valid mengarahkan guru ke `/activities` (atau `next`)
- [ ] Password salah atau email tak terdaftar menampilkan pesan yang sama: tidak membocorkan apakah email terdaftar
- [ ] Tombol Masuk menampilkan loading dan menonaktifkan klik ganda; validasi inline email
- [ ] Lima kondisi layar sesuai ScreenState; Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis LoginPage**: `src/features/auth/LoginPage.tsx` dengan React Hook Form atau state lokal + Zod; panggil `supabase.auth.signInWithPassword`.
1. **Tangani error generik**: Petakan semua error kredensial ke satu pesan microcopy.
1. **Tulis E2E**: `e2e/auth.spec.ts`: login sukses (akun demo lokal), password salah, email tidak terdaftar menghasilkan pesan identik.

**Dependensi:** `TASK-86`, `TASK-77`, `TASK-75`

**Catatan Teknis:**
- Membutuhkan akun demo dari seed-users-script untuk E2E lokal.

---

### TASK-88: Halaman pendaftaran guru

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `functional` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Pendaftaran email + password (minimal 8 karakter) dengan metadata role guru untuk trigger handle_new_user (FR-AUTH-01, FR-AUTH-02).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Pendaftaran berhasil membuat akun dan profil berperan `guru`; password < 8 karakter ditolak di klien dengan pesan jelas
- [ ] Klien tidak dapat memilih role `admin`; metadata hanya `guru`
- [ ] Perilaku email sudah terdaftar dan konfirmasi email mengikuti konfigurasi (OQ-09) tanpa membocorkan data
- [ ] Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis RegisterPage**: Form nama, email, password; `supabase.auth.signUp` dengan `options.data = { role: 'guru', nama }`.
1. **Tangani hasil pendaftaran**: Bila konfirmasi email aktif tampilkan instruksi cek email; bila tidak, masuk langsung.
1. **Tulis E2E**: Tambah ke `e2e/auth.spec.ts`: daftar guru, role profil guru, validasi password.

**Dependensi:** `TASK-87`

**Catatan Teknis:**
- Pendaftaran siswa akun ditangani task terpisah (Should).

---

### TASK-89: Halaman profil dan keluar

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `functional` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Profil menampilkan nama, peran, email, mengubah nama (kolom nama saja), dan tombol Keluar.

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Nama dapat diubah dan tersimpan; perubahan role tidak tersedia di UI dan ditolak server (42501)
- [ ] Tombol Keluar memanggil `signOut`, membersihkan cache query, dan mengarahkan ke `/login`
- [ ] Lima kondisi layar; Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis ProfilePage**: Baca `profiles` milik sendiri via TanStack Query; form nama dengan `UPDATE profiles SET nama`.
1. **Tulis aksi keluar**: `signOut()` lalu `queryClient.clear()` dan navigate.
1. **Tulis E2E**: Tambah ke `e2e/auth.spec.ts`: ubah nama, keluar.

**Dependensi:** `TASK-87`, `TASK-83`

---

### TASK-90: Reset password lewat tautan email (Should)

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `functional` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Permintaan tautan pemulihan dan pengaturan password baru minimal 8 karakter (FR-AUTH-05).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Form permintaan memanggil `resetPasswordForEmail` dan menampilkan pesan netral tanpa membocorkan email terdaftar
- [ ] Rute `/reset-password` menerima sesi pemulihan dan memperbarui password (>= 8 karakter); setelah itu dapat login dengan password baru
- [ ] Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis form permintaan**: Di LoginPage tambah tautan 'Lupa password' menuju form email.
1. **Tulis ResetPasswordPage**: Tangani event `PASSWORD_RECOVERY`; panggil `updateUser({ password })`.
1. **Tulis E2E**: Uji alur dengan Inbucket/Mailpit lokal Supabase.

**Dependensi:** `TASK-87`

**Catatan Teknis:**
- Prioritas Should; batas laju email Free tier (OQ-09, TR-14).

---

### TASK-91: Integrasi RPC asli: matikan mock dan periksa kontrak di CI

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `integration` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Hubungkan frontend ke Supabase lokal dan cegah divergensi kontrak: skema Zod divalidasi terhadap respons RPC nyata dari database seed (TR-04, TECH_SPEC §6.4).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] `VITE_USE_MOCK=false` dengan `supabase start` membuat panggilan RPC nyata berjalan dari klien
- [ ] Pemeriksaan kontrak menjalankan RPC gelombang 1 terhadap data seed dan memvalidasi tiap respons dengan skema Zod; gagal bila bentuk berubah
- [ ] Pemeriksaan kontrak berjalan di CI setelah `supabase start` dan `db reset`

**Langkah Eksekusi (Subtasks):**
1. **Tulis skrip pemeriksaan kontrak**: `src/lib/rpc/contract.integration.test.ts` (Vitest project terpisah) memanggil health_ping, get_session_public, join_session, start_attempt, submit_answer, get_leaderboard dengan data seed.
1. **Tambah ke CI**: Tambah langkah pada job database di ci.yml: reset, seed, jalankan pemeriksaan kontrak.
1. **Uji dengan merusak kontrak**: Ubah sementara satu field respons di SQL dan pastikan tes gagal, lalu kembalikan.

**Dependensi:** `TASK-73`, `TASK-74`, `TASK-50`, `TASK-65`, `TASK-9`

**Catatan Teknis:**
- Titik merge 1: fondasi database dan RPC asli (TECH_SPEC §10.4).

---

### TASK-92: Komponen QuestionCard dengan slot gambar terbatas

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `ui-ux` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Kontainer soal terpusat max 760px dengan slot media yang tidak menyebabkan layout shift (DESIGN §5.3.1).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] QuestionCard lebar maks 760px, radius 24px, border default, shadow-md, padding 24px (16px di mobile); teks soal memakai token h2
- [ ] Slot gambar `max-height: 220px; width: 100%; object-fit: contain; radius 12px`, `loading=lazy`, dan `alt` dari data
- [ ] Tidak ada layout shift saat gambar dimuat (ruang dicadangkan dengan rasio 16:9)
- [ ] Tidak ada nilai hex/px/durasi mentah di kode; semua gaya memakai token tokens.css atau utilitas Tailwind (DESIGN §11)
- [ ] Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis QuestionCard.tsx**: `src/components/gameplay/QuestionCard.tsx` menerima `pertanyaan`, `gambarUrl?`, `alt?`, children (opsi).
1. **Reservasi ruang gambar**: Gunakan wrapper `aspect-ratio: 16/9` dengan batas tinggi 220px dari token.
1. **Verifikasi**: Render dengan dan tanpa gambar di halaman uji; ukur CLS = 0 dan jalankan axe.

**Dependensi:** `TASK-79`

**Catatan Teknis:**
- Gambar publik Storage dimuat lazy dan di-cache immutable (FR-ACT-06).

---

### TASK-93: Komponen AnswerOptionButton dengan 4 state umpan balik

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `ui-ux` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Tombol opsi jawaban tinggi minimal 56px dengan siklus warna selected, processing, correct, incorrect (DESIGN §5.3.2).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Tinggi min 56px, radius 16px, border 2px; tata letak: badge huruf 32x32 (A-F) kiri, teks body-lg tengah, slot ikon 24px kanan
- [ ] Selected: border primary + latar primary-subtle; Processing: warning-surface + Loader2 dan semua opsi `aria-disabled`; Correct: success-surface + CheckCircle2; Incorrect: error-surface + XCircle
- [ ] Status disampaikan lewat ikon dan teks, bukan warna saja; 8 state interaktif terpenuhi
- [ ] Tidak ada nilai hex/px/durasi mentah di kode; semua gaya memakai token tokens.css atau utilitas Tailwind (DESIGN §11)
- [ ] Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis AnswerOptionButton.tsx**: Prop `letter`, `text`, `state` (default|selected|processing|correct|incorrect|disabled), `onSelect`; elemen `<button>`.
1. **Tambah label aksesibel**: `aria-pressed` untuk selected; teks tersembunyi 'Benar'/'Belum tepat' untuk pembaca layar.
1. **Verifikasi**: Semua state di halaman uji; uji kontras dengan axe.

**Dependensi:** `TASK-76`

**Catatan Teknis:**
- Pintasan keyboard 1-6/A-F ditangani oleh engine Kuis, bukan komponen ini.

---

### TASK-94: Komponen TimerChip dengan tiga kondisi waktu

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `ui-ux` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Chip timer Inter tabular dengan perubahan kondisi di bawah 10 dan 5 detik (DESIGN §5.3.3).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Tinggi 40px pill, Inter 16px tabular-nums, ikon Clock 18px; normal (> 10 dtk) primary-subtle; peringatan (< 10 dtk) warning-surface + AlertTriangle; kritis (< 5 dtk) error-surface
- [ ] Kedipan kritis (opacity 1 → 0.65) otomatis statis bila `prefers-reduced-motion: reduce`
- [ ] Dapat dijeda (prop `paused`) dan memberi label aksesibel `Sisa waktu N detik` tanpa mengumumkan setiap detik
- [ ] Tidak ada nilai hex/px/durasi mentah di kode; semua gaya memakai token tokens.css atau utilitas Tailwind (DESIGN §11)
- [ ] Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis TimerChip.tsx**: Prop `remainingSeconds`, `paused`; kondisi diturunkan dari nilai; format `mm:ss`.
1. **Tangani reduced motion**: Gunakan media query CSS untuk menonaktifkan animasi kedip.
1. **Verifikasi**: Uji tiga kondisi dan mode reduced motion di Playwright.

**Dependensi:** `TASK-79`

**Catatan Teknis:**
- Timer di klien hanya tampilan; waktu otoritatif dari server (KEP-05).

---

### TASK-95: Komponen FeedbackBanner dan tombol Lanjut

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `ui-ux` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Banner hasil per soal berikon dengan nada ramah siswa dan tombol Lanjut yang bisa dipicu Enter/Space (DESIGN §1.3, §7.3).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Banner benar memakai success-surface/-text + CheckCircle2, salah memakai error-surface/-text + XCircle; `role=alert`
- [ ] Pesan salah berbunyi ramah (mis. 'Belum tepat, yuk perhatikan petunjuknya dan lanjut ke soal berikutnya!'), tidak pernah 'Jawaban salah! Skor dikurangi.'
- [ ] Tombol 'Lanjut' tersedia dan menerima fokus otomatis saat banner tampil
- [ ] Tidak ada nilai hex/px/durasi mentah di kode; semua gaya memakai token tokens.css atau utilitas Tailwind (DESIGN §11)
- [ ] Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis FeedbackBanner.tsx**: Prop `correct`, `poin`, `onNext`; teks dari kamus microcopy.
1. **Kelola fokus**: Fokuskan tombol Lanjut saat banner muncul; Enter/Space memicu `onNext`.
1. **Verifikasi**: Uji dengan pembaca layar sederhana (role alert) dan axe.

**Dependensi:** `TASK-76`, `TASK-75`

---

### TASK-96: Dashboard Aktivitas Saya dengan lima kondisi layar

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `functional` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Daftar aktivitas guru (non-hapus) dengan aksi Buka Sesi, Edit, Duplikasi sesuai tabel kondisi PRD §13.

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Kosong: ilustrasi + CTA 'Buat Aktivitas Pertama' dan 'Impor dari CSV'; loading: skeleton kartu 3 baris; draft diberi badge kuning 'Belum Siap Dimainkan'; aktif: kartu dengan tombol Buka Sesi, Edit, Duplikasi; error: banner + 'Coba Lagi'
- [ ] Query hanya `deleted_at IS NULL` terurut `updated_at DESC` memakai `.range()`; RLS memastikan hanya milik guru
- [ ] Tombol Buka Sesi dinonaktifkan untuk draft dengan penjelasan
- [ ] Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis ActivitiesPage**: `src/features/activities/ActivitiesPage.tsx` dengan TanStack Query `supabase.from('activities').select(...).is('deleted_at', null).order('updated_at',{ascending:false}).range(...)`.
1. **Tulis ActivityCard**: Kartu interaktif dengan judul, jenis konten, jumlah item, status, tanggal; aksi dalam menu atau tombol.
1. **Tulis E2E**: `e2e/creator.spec.ts` bagian dashboard: kosong, daftar, draft badge; jalankan axe.

**Dependensi:** `TASK-86`, `TASK-83`, `TASK-78`, `TASK-70`

**Catatan Teknis:**
- Aksi Duplikasi dan Hapus ditambahkan oleh task terpisah.

---

### TASK-97: Hapus aktivitas (soft delete) dengan konfirmasi

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `functional` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Guru menghapus aktivitas tanpa merusak sesi berjalan maupun riwayat sesi lama (FR-ACT-02).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Konfirmasi modal sebelum menghapus; aksi mengisi `deleted_at` lewat UPDATE (bukan DELETE) dan kartu hilang dari daftar
- [ ] Sesi dari aktivitas tersebut tetap dapat dibuka hasilnya dan `content_snapshot` tidak berubah
- [ ] Toast sukses; kegagalan menampilkan pesan error dengan opsi coba lagi
- [ ] Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis aksi hapus**: Mutation `update({deleted_at: new Date().toISOString()})` dengan invalidasi query daftar.
1. **Tulis modal konfirmasi**: Teks jelas bahwa hasil sesi lama tetap tersimpan; tombol danger.
1. **Tulis E2E**: Hapus aktivitas yang punya sesi lalu buka hasil sesi: data tetap utuh.

**Dependensi:** `TASK-96`, `TASK-80`

---

### TASK-98: Pencarian dan filter aktivitas (Should)

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `functional` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Cari berdasarkan judul dan filter jenis konten atau status (FR-ACT-07).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Mengetik kata kunci memfilter daftar hanya yang judulnya mengandung kata kunci dalam <= 300 ms pada 15 aktivitas
- [ ] Filter chip jenis (qa/pairs/groups) dan status (draft/siap) dapat dikombinasikan; ada tombol reset
- [ ] Hasil kosong menampilkan EmptyState pencarian; Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis kontrol pencarian**: Input dengan ikon Search maks 480px dan chip filter; debounce 150 ms.
1. **Terapkan filter lokal lalu server**: Filter segera pada baris yang sudah dimuat; bila daftar > satu halaman gunakan `.ilike('judul', ...)` sebagai pelengkap.
1. **Tulis E2E**: Tambah ke `e2e/creator.spec.ts`: 15 aktivitas seed, ukur waktu tampil hasil filter.

**Dependensi:** `TASK-96`

**Catatan Teknis:**
- Prioritas Should; full-text search di luar lingkup (ILIKE saja).

---

### TASK-99: Duplikasi aktivitas (Should)

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `functional` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Tombol Duplikasi memanggil RPC-18 dan membuka salinan draft di Creator Studio (FR-ACT-04).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Aksi menghasilkan aktivitas baru berjudul 'Salinan - <judul>' berstatus draft dengan konten identik
- [ ] Setelah sukses pengguna diarahkan ke `/creator/:id` baru; toast sukses
- [ ] Error FORBIDDEN/ACTIVITY_NOT_FOUND ditampilkan sebagai pesan ramah

**Langkah Eksekusi (Subtasks):**
1. **Tambah aksi duplikasi**: Panggil `rpc('duplicate_activity')` lewat wrapper; tombol loading.
1. **Navigasi dan cache**: Invalidasi daftar; navigate ke creator baru.
1. **Tulis E2E**: Duplikasi dan periksa judul serta status draft.

**Dependensi:** `TASK-96`, `TASK-58`, `TASK-73`

**Catatan Teknis:**
- Prioritas Should.

---

### TASK-100: Creator Studio: muat dan simpan aktivitas serta metadata

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `functional` · **Prioritas:** `HIGH` · **Kompleksitas:** `high` · **Estimasi:** `5 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Rute `/creator/new` dan `/creator/:activityId` untuk memilih jenis konten, mengisi judul 3-120 dan deskripsi <= 500, serta menyimpan ke tabel activities (FR-ACT-01).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Aktivitas baru tersimpan dengan `content_schema_version = 1`, status `draft`, dan muncul di daftar guru
- [ ] Judul < 3 atau > 120 karakter dan deskripsi > 500 ditolak inline; tombol Simpan Perubahan menampilkan loading
- [ ] Memuat aktivitas milik guru lain menghasilkan halaman tidak ditemukan (RLS 0 baris)
- [ ] Lima kondisi layar; Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis CreatorPage dan state editor**: `src/features/activities/CreatorPage.tsx` dengan state aktivitas (useReducer) dan loader TanStack Query untuk `/:activityId`.
1. **Tulis metadata form**: Pilihan jenis konten (qa/pairs/groups) saat baru (terkunci setelah ada item), judul, deskripsi dengan Zod.
1. **Tulis simpan**: INSERT/UPDATE `activities` dengan `konten`, `pengaturan`, `jenis_konten`; tangani error RLS.
1. **Tulis E2E**: `e2e/creator.spec.ts`: buat aktivitas, simpan, muncul di daftar.

**Dependensi:** `TASK-96`, `TASK-77`, `TASK-70`, `TASK-81`

**Catatan Teknis:**
- Area kepemilikan: src/features/* milik Nama B (TECH_SPEC §10.2).

---

### TASK-101: Creator qa: navigasi butir soal (tambah, duplikat, urut ulang, hapus)

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `ui-ux` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Daftar nomor soal untuk aktivitas qa dengan operasi dasar (DESIGN §7.2.A).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Tombol '+ Tambah Soal' menambah soal kosong (maks 100); duplikasi menyalin soal dengan id baru; hapus meminta konfirmasi dan tidak bisa menghapus soal terakhir (minimal 1)
- [ ] Urutan dapat diubah (tombol naik/turun dan animasi layout Motion) dan nomor soal dengan error ditandai ikon + teks
- [ ] Item aktif dapat dipilih via klik atau keyboard; Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis QuestionNav**: `src/components/creator/` daftar horizontal (mobile) atau vertikal (desktop) dengan tombol aksi IconButton ber-aria-label.
1. **Tulis operasi reducer**: Aksi addItem, duplicateItem, moveItem, removeItem dengan pembangkit `item_id` unik.
1. **Tulis tes Vitest**: Reducer: batas 100, minimal 1, id unik, urutan.

**Dependensi:** `TASK-100`, `TASK-76`

**Catatan Teknis:**
- Publikasi mensyaratkan >= 2 soal (PRD); penghapusan di editor boleh sampai 1.

---

### TASK-102: Creator qa: form soal dengan 2-6 opsi dan penanda jawaban benar

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `ui-ux` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Editor teks soal, daftar opsi A-F, dan radio jawaban benar (DESIGN §7.2.A).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Teks soal wajib maks 300 karakter dengan penghitung; opsi minimal 2 dan maksimal 6; tombol hapus opsi nonaktif saat tersisa 2
- [ ] Tepat satu opsi dapat ditandai 'Tandai sebagai jawaban benar' (radio 44x44px); opsi kosong menampilkan error inline
- [ ] Setiap baris memiliki badge huruf, Input 44px, radio, dan IconButton Trash2 ber-aria-label; Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis QuestionForm**: `src/components/creator/QuestionForm.tsx` memakai Textarea, Input, Radio, IconButton.
1. **Tulis aturan opsi**: Tambah opsi hingga 6; hapus opsi menjaga tepat satu jawaban benar (reset bila opsi benar dihapus).
1. **Tulis E2E**: Tambah ke `e2e/creator.spec.ts`: 2→6 opsi, hapus, validasi kosong.

**Dependensi:** `TASK-101`, `TASK-77`, `TASK-78`

**Catatan Teknis:**
- Slot unggah gambar disediakan oleh task image upload (Should).

---

### TASK-103: Creator qa: LivePreviewPanel dan tab mobile Edit/Pratinjau

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `ui-ux` · **Prioritas:** `HIGH` · **Kompleksitas:** `high` · **Estimasi:** `5 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Pratinjau real-time layar siswa 360x640 yang dapat dicoba, serta layout dua kolom di desktop dan tab di mobile (DESIGN §7.2.A).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Desktop (>= 900px): kolom kiri 60% editor dan kolom kanan 40% pratinjau sticky `top: 88px`; < 900px: Tabs 'Edit Soal' dan 'Pratinjau Siswa' dengan ActionBar sticky bawah
- [ ] Pratinjau merender QuestionCard, AnswerOptionButton, dan TimerChip secara real-time saat guru mengetik
- [ ] Toggle 'Uji Coba Interaktif' memungkinkan klik opsi dan melihat umpan balik benar/salah lokal
- [ ] Pratinjau tidak memanggil server; Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis LivePreviewPanel**: Bingkai 360x640 proporsional yang memakai komponen gameplay dengan data soal aktif.
1. **Atur layout responsif**: CSS grid 60/40 di >= 900px; di bawahnya Tabs + ActionBar dengan `position: sticky`.
1. **Tulis mode interaktif**: State lokal untuk pilihan dan umpan balik tanpa RPC.
1. **Tulis E2E**: Ketik soal → pratinjau berubah; interaktif menunjukkan benar/salah; uji di 360x800 dan 1280x800.

**Dependensi:** `TASK-102`, `TASK-92`, `TASK-93`, `TASK-94`, `TASK-95`, `TASK-81`

**Catatan Teknis:**
- Jaga performa: render pratinjau dengan debounce ringan.

---

### TASK-104: Peringatan perubahan belum disimpan

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `ui-ux` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Banner sticky dan dialog konfirmasi agar draf tidak hilang (DESIGN §7.2.B).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Perubahan yang belum disimpan memunculkan banner warning dengan ikon AlertTriangle, teks 'Ada perubahan yang belum disimpan', dan tombol Simpan Perubahan
- [ ] Berpindah rute atau menutup tab saat dirty memunculkan dialog konfirmasi (router blocker dan `beforeunload`)
- [ ] Setelah menyimpan, banner hilang dan blocker dilepas; Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis UnsavedChangesBanner**: `src/components/creator/UnsavedChangesBanner.tsx` sticky di atas editor.
1. **Pasang blocker**: `useBlocker` React Router dan listener `beforeunload` saat `isDirty`.
1. **Tulis E2E**: Edit tanpa simpan lalu navigasi: dialog muncul; simpan: banner hilang.

**Dependensi:** `TASK-100`, `TASK-80`

**Catatan Teknis:**
- Dirty dihitung dengan membandingkan state dengan snapshot terakhir tersimpan.

---

### TASK-105: Creator pairs: editor pasangan kiri-kanan

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `ui-ux` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Editor konten `pairs` untuk Matching Pairs: minimal 3 dan maksimal 100 pasang (PRD §7 M3).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Baris pasangan memiliki Input kiri dan kanan; tambah baris hingga 100 dan hapus baris dengan konfirmasi; minimal 3 untuk terbit
- [ ] Sel kosong menampilkan error inline; urutan dapat dipindah; setiap pasang memiliki `pair_id` unik
- [ ] Slot gambar kiri/kanan disediakan (aktif bila fitur gambar aktif); Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis PairsEditor**: `src/components/creator/PairsEditor.tsx` dengan daftar baris dan tombol '+ Tambah Pasangan'.
1. **Tulis reducer pasangan**: Aksi tambah, hapus, pindah dengan batas 3-100.
1. **Tulis E2E**: Buat aktivitas pairs dengan 3 pasangan lalu simpan.

**Dependensi:** `TASK-100`, `TASK-77`

**Catatan Teknis:**
- Batching 6-8 pasang dilakukan di game, bukan editor.

---

### TASK-106: Creator groups: editor grup dan item

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `ui-ux` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Editor konten `groups` untuk Group Sort: 2-6 grup dengan total 4-60 item.

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Guru dapat menambah/menghapus grup (2-6) dan item di dalam grup; total item 4-60 divalidasi
- [ ] Nama grup wajib; item kosong dan duplikat dalam satu grup ditandai; `group_id` dan `item_id` unik
- [ ] Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis GroupsEditor**: `src/components/creator/GroupsEditor.tsx` dengan kartu per grup dan daftar item.
1. **Tulis reducer grup**: Aksi tambah/hapus grup dan item dengan batas dari skema.
1. **Tulis E2E**: Buat 2 grup dengan 4 item lalu simpan.

**Dependensi:** `TASK-100`, `TASK-77`

---

### TASK-107: Creator: panel pengaturan aktivitas (template pengaturan)

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `functional` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Panel pengaturan sebagai default template yang kelak ditimpa pengaturan sesi (FR-GAME-05).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Hanya pengaturan relevan per jenis yang tampil: qa (timer_detik, acak_soal, acak_opsi, jumlah_nyawa, ronde_detik, mole_ms, spawn_ms), pairs (tidak ada), groups (acak_soal, cek_instan)
- [ ] Pengaturan umum izinkan_main_ulang dan wajib_nama_asli (default true) tersedia; semua tervalidasi dengan skema SessionSettings
- [ ] Nilai tersimpan di `activities.pengaturan`; Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis SettingsPanel**: `src/components/creator/SettingsPanel.tsx` memakai Select, Switch, Input angka dengan rentang.
1. **Hubungkan ke state editor**: Sertakan `pengaturan` pada simpan aktivitas.
1. **Tulis E2E**: Ubah jumlah nyawa dan timer; muat ulang; nilai bertahan.

**Dependensi:** `TASK-100`, `TASK-78`, `TASK-70`

**Catatan Teknis:**
- Timer adalah satu pengaturan untuk seluruh Kuis (lihat catatan skema).

---

### TASK-108: Terbitkan Aktivitas: validasi sebelum terbit dan status siap

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `functional` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Aktivitas hanya dapat diterbitkan bila lolos validasi minimum; ringkasan error ditampilkan di nomor soal bermasalah (FR-ACT-05).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Tombol 'Terbitkan Aktivitas' menolak bila ada soal kosong, opsi kosong, bukan tepat satu jawaban benar, atau jumlah item di bawah minimum (qa >= 2, pairs >= 3, groups >= 4 item dan >= 2 grup)
- [ ] Error ditampilkan inline pada nomor soal/baris yang bermasalah; sukses mengubah status menjadi `siap`
- [ ] Bila aktivitas siap diedit hingga tidak valid, simpan menurunkan status ke draft dengan pemberitahuan
- [ ] Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis validator klien**: `validateForPublish(jenis, konten)` memakai skema Zod dan mengembalikan error per indeks.
1. **Tulis aksi terbitkan**: Validasi lalu UPDATE `status = 'siap'`; tangani error trigger `ACTIVITY_NOT_READY`.
1. **Tulis E2E**: Draft 0 item tidak bisa terbit; setelah lengkap berhasil dan tombol Buka Sesi aktif.

**Dependensi:** `TASK-102`, `TASK-105`, `TASK-106`, `TASK-107`, `TASK-104`

**Catatan Teknis:**
- Server tetap menjadi penegak aturan lewat trigger dan create_session.

---

### TASK-109: Utilitas kompresi gambar klien ke WebP <= 80 KB (Should)

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `functional` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Kompres file JPG/PNG/WebP menjadi WebP maksimal 900x900 px dan <= 80 KB sebelum diunggah (FR-ACT-06, FR-SEC-05).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] File 3 MB menjadi WebP <= 80 KB (batas absolut 200 KB) dengan dimensi maks 900x900
- [ ] Tipe selain jpeg/png/webp (mis. SVG) ditolak dengan pesan jelas sebelum kompresi
- [ ] Utilitas memakai `browser-image-compression` dan tidak membuat request jaringan

**Langkah Eksekusi (Subtasks):**
1. **Tulis compressImage**: `src/lib/storage/compress.ts`: opsi `fileType: 'image/webp'`, `maxSizeMB: 0.08`, `maxWidthOrHeight: 900`, `useWebWorker: true`.
1. **Tambah fallback kualitas**: Bila hasil > 80 KB turunkan `initialQuality` bertahap; tolak bila tetap > 200 KB.
1. **Tulis tes Vitest**: Uji penolakan SVG dan penghitungan batas dengan stub library.

**Dependensi:** `TASK-2`

**Catatan Teknis:**
- Prioritas Should; flag build-time `VITE_FF_IMAGES`.

---

### TASK-110: Unggah gambar soal ke Storage dan daftarkan assets (Should)

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `functional` · **Prioritas:** `HIGH` · **Kompleksitas:** `high` · **Estimasi:** `5 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Uploader di form soal dengan pratinjau 16:9, teks alt, dan batas 20 gambar per aktivitas (FR-ACT-06, FR-SEC-05).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] File terunggah ke `activity-images/<uid>/<activity_id>/<uuid>.webp` dengan cacheControl 31536000 dan baris `assets` dibuat; URL tersimpan di item konten
- [ ] Unggahan SVG atau > 200 KB langsung ke bucket ditolak server; gambar ke-21 pada satu aktivitas ditolak
- [ ] Pratinjau rasio 16:9, tombol hapus gambar, input teks alternatif; gambar tampil di game dengan `loading=lazy`
- [ ] Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis ImageUploader**: `src/components/creator/ImageUploader.tsx` dengan drag-and-drop dan input file; kompres lewat compressImage.
1. **Tulis upload dan registrasi**: `supabase.storage.from('activity-images').upload(path, file, {cacheControl:'31536000'})` lalu INSERT `assets`.
1. **Tulis E2E**: `e2e/security.spec.ts` bagian storage: SVG ditolak, 500 KB ditolak, 21 gambar ditolak.

**Dependensi:** `TASK-109`, `TASK-102`, `TASK-22`

**Catatan Teknis:**
- Hanya aktif bila `VITE_FF_IMAGES=true` sampai lulus uji.

---

### TASK-111: Template CSV bahasa Indonesia (UTF-8 BOM, titik koma)

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `functional` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Unduh template untuk qa, pairs, groups yang terbuka rapi di Excel Windows berlokal Indonesia (FR-IMP-01).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Berkas diawali BOM UTF-8, pemisah `;`, dan berisi baris contoh; qa: `pertanyaan;jawaban_benar;salah_1;salah_2;salah_3;salah_4;salah_5`, pairs: `kiri;kanan`, groups: `grup;item`
- [ ] Dibuka di Excel Windows lokal Indonesia, kolom A sampai G terpisah rapi (uji manual terdokumentasi)
- [ ] Unit test memverifikasi BOM, pemisah, dan header

**Langkah Eksekusi (Subtasks):**
1. **Tulis generator template**: `src/lib/csv/template.ts` mengembalikan string dengan `\uFEFF` dan CRLF; fungsi `downloadTemplate(jenis)` memakai Blob dan anchor.
1. **Tulis tes Vitest**: `src/lib/csv/template.test.ts`: BOM, delimiter, header tiap jenis.
1. **Uji manual Excel**: Buka ketiga berkas di Excel Windows Indonesia dan catat hasil di QA_PILOT_REPORT.

**Dependensi:** `TASK-2`

**Catatan Teknis:**
- Kolom dalam kurung siku di PRD opsional: sel kosong diabaikan sehingga mendukung 2-6 opsi.

---

### TASK-112: Parser impor: deteksi pemisah, BOM, NFC, dan batas 100 baris

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `functional` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Satu parser untuk teks tempel dan berkas (FR-IMP-02, FR-IMP-03, FR-IMP-06).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Mendeteksi pemisah `;`, `,`, atau tab otomatis dan menangani UTF-8 dengan/tanpa BOM; karakter aksen/tanda baca tidak rusak
- [ ] Berkas > 256 KB atau > 100 baris data ditolak sebelum parsing penuh dengan pesan 'Maksimal 100 baris per impor (file Anda memiliki 125 baris)'
- [ ] Teks tempel dari Excel menghasilkan struktur identik dengan unggah berkas yang sama

**Langkah Eksekusi (Subtasks):**
1. **Tulis parseCsvText**: `src/features/import/parser.ts` memakai Papa Parse dengan kandidat delimiter `[';', ',', '\t']`; hapus BOM; normalisasi `normalize('NFC')`; trim sel.
1. **Tulis pemeriksaan batas**: Periksa ukuran (256 KB) dan jumlah baris sebelum memetakan.
1. **Tulis tes Vitest**: `parser.test.ts`: tiga pemisah, BOM, aksen, 125 baris ditolak, paste vs file identik.

**Dependensi:** `TASK-111`

**Catatan Teknis:**
- Tidak ada penulisan database pada tahap ini (FR-IMP-05).

---

### TASK-113: Pemeta baris CSV ke item konten dengan error dan peringatan

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `functional` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Ubah baris menjadi item qa/pairs/groups dan tandai error (wajib diperbaiki) dan peringatan per nomor baris (FR-IMP-04).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] qa: 2-6 opsi dari kolom yang terisi (sel kosong diabaikan); baris tanpa `jawaban_benar` atau kurang dari 2 opsi = error merah; teks > 80 karakter = peringatan kuning (batas mole)
- [ ] pairs memerlukan kiri dan kanan terisi; groups memerlukan grup dan item terisi dan menghasilkan 2-6 grup
- [ ] Setiap hasil memuat nomor baris, daftar error, dan daftar peringatan

**Langkah Eksekusi (Subtasks):**
1. **Tulis mapper per jenis**: `src/features/import/mapper.ts` dengan fungsi `mapQa`, `mapPairs`, `mapGroups` yang menghasilkan `{row, item?, errors[], warnings[]}`.
1. **Bangkitkan id**: Buat `item_id`, `choice_id`, `pair_id`, `group_id` unik; acak posisi benar tidak diperlukan (urutan kolom dipertahankan).
1. **Tulis tes Vitest**: Kasus FR-IMP-04: baris ke-4 tanpa jawaban benar = error, baris ke-9 > 80 karakter = peringatan, 15 baris.

**Dependensi:** `TASK-112`, `TASK-70`

**Catatan Teknis:**
- Tabel pratinjau mengonsumsi hasil ini.

---

### TASK-114: Modal Impor CSV: unduh template, tempel teks, unggah berkas

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `ui-ux` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Modal impor dengan lima kondisi layar PRD §13 (kosong, loading parsing, parsial, aktif, error).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Kondisi awal menampilkan tiga tombol unduh template dan area tempel/unggah (.csv/.txt); proses parsing menampilkan indikator progres
- [ ] File > 100 baris atau format rusak total menampilkan pesan tolak; tombol Batal menutup modal tanpa mengubah item aktivitas
- [ ] Teks tempel dan berkas melewati parser yang sama
- [ ] Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis ImportModal**: `src/features/import/ImportModal.tsx` memakai Modal, tombol unduh template, Textarea tempel, input file.
1. **Hubungkan parser dan mapper**: Parse lalu map sesuai `jenis_konten` aktivitas; simpan hasil ke state lokal modal.
1. **Tulis E2E**: `e2e/import.spec.ts`: paste 10 baris, unggah 125 baris ditolak, Batal tidak mengubah item.

**Dependensi:** `TASK-113`, `TASK-80`, `TASK-100`

**Catatan Teknis:**
- Impor ditulis ke state editor dan baru ke database saat guru menyimpan aktivitas.

---

### TASK-115: Tabel pratinjau impor dan tombol Simpan X Soal

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `ui-ux` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Pratinjau interaktif berwarna merah/kuning/hijau dengan nomor baris dan simpan ke editor hanya bila tanpa error (FR-IMP-04, FR-IMP-05).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Baris error ditandai merah dan baris peringatan kuning dengan ikon + teks + nomor baris; baris valid hijau
- [ ] Tombol 'Simpan X Soal' aktif hanya bila nol error; tersedia 'Hapus baris bermasalah' untuk membuang baris error
- [ ] Menyimpan menambahkan item ke state editor; Batal tidak mengubah apa pun
- [ ] Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis PreviewTable**: Tabel berbasis DataTable dengan kolom nomor baris, status, dan isi ringkas.
1. **Tulis aksi simpan dan buang**: Tambahkan item valid ke reducer editor; tombol buang baris error.
1. **Tulis E2E**: Lengkapi `e2e/import.spec.ts`: baris error merah, peringatan kuning, simpan hanya jika valid.

**Dependensi:** `TASK-114`, `TASK-82`

---

### TASK-116: Modal Buka Sesi: pilih game, pengaturan, dan Mode Integritas

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `functional` · **Prioritas:** `HIGH` · **Kompleksitas:** `high` · **Estimasi:** `5 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Guru membuka sesi dari aktivitas siap: game kompatibel, pengaturan sesi yang menimpa template, Mode Integritas default Standar, kedaluwarsa opsional (FR-SES-01, FR-ACT-03, FR-INT-01).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Hanya game kompatibel yang dapat dipilih (pairs: Matching saja; qa: Kuis dan Whack-a-Mole; groups: Group Sort); pilihan lain dinonaktifkan dengan alasan
- [ ] Mode Integritas default `Standar` dengan pilihan Off/Standar/Ketat; toggle wajib_nama_asli (default aktif) dan izinkan_main_ulang; `expires_at` opsional dikonversi WIB ke UTC
- [ ] Sukses mengarahkan ke `/results/:sessionId` dengan kode dan tautan; error ACTIVITY_NOT_READY dan lainnya ditampilkan ramah
- [ ] Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis CreateSessionModal**: `src/features/sessions/CreateSessionModal.tsx` memakai Modal, Select, Switch, radio Mode Integritas.
1. **Panggil create_session**: Gabungkan hanya override yang diubah dari template; panggil RPC via wrapper; petakan error.
1. **Tulis E2E**: `e2e/creator.spec.ts`: buka sesi qa, default Standar, game tidak kompatibel nonaktif, draft ditolak.

**Dependensi:** `TASK-108`, `TASK-71`, `TASK-73`, `TASK-80`

**Catatan Teknis:**
- Menampilkan integrity default Standar memenuhi FR-INT-01.

---

### TASK-117: Panel bagikan sesi: kode besar, tautan, dan salin

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `ui-ux` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Tampilkan kode 6 karakter dan tautan `/join/:kode` dengan tombol salin satu ketukan.

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Kode ditampilkan besar (token display) dan tautan memakai `VITE_APP_BASE_URL`; tombol 'Salin Link' menyalin dan menampilkan Toast sukses
- [ ] Fallback salin bila Clipboard API tidak tersedia (pilih teks otomatis)
- [ ] Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis SharePanel**: `src/features/sessions/SharePanel.tsx` dengan kode, tautan, tombol salin.
1. **Tulis util salin**: `navigator.clipboard.writeText` dengan fallback `execCommand`.
1. **Tulis E2E**: Buka sesi lalu salin link: toast muncul dan URL memuat kode yang benar.

**Dependensi:** `TASK-116`

**Catatan Teknis:**
- Pesan sebutan: 'Kode Aktivitas' (DESIGN §1.3).

---

### TASK-118: Modal QR Code besar di sisi klien (Should)

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `functional` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Tampilkan QR untuk diproyeksikan, dibuat sepenuhnya di browser (FR-SES-05).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] QR dirender dengan `qrcode.react` tanpa request jaringan eksternal dan mengarah ke URL `/join/:kode` yang valid
- [ ] Modal besar dengan kontras tinggi dan kode teks di bawahnya; dapat ditutup dengan Escape
- [ ] Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis QrModal**: `src/features/sessions/QrModal.tsx` dengan `QRCodeSVG`, level koreksi M.
1. **Hubungkan dari SharePanel**: Tombol 'Tampilkan QR'.
1. **Tulis E2E**: Pantau `page.on('request')`: tidak ada request ke domain eksternal saat modal terbuka; URL QR benar.

**Dependensi:** `TASK-117`, `TASK-80`

**Catatan Teknis:**
- Prioritas Should.

---

### TASK-119: Telemetri teacher_flow_completed (KPI-03)

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `integration` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Stopwatch klien dari klik 'Buat Aktivitas' sampai sesi terbuka, dikirim lewat log_event (TECH_SPEC §8.2).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Stopwatch dimulai saat klik 'Buat Aktivitas' dan disimpan di sessionStorage per aktivitas baru
- [ ] Setelah `create_session` sukses, event `teacher_flow_completed` dikirim dengan `elapsed_ms`, `via_import`, dan `item_count` tanpa data pribadi
- [ ] Kegagalan telemetri tidak mengganggu alur guru

**Langkah Eksekusi (Subtasks):**
1. **Tulis util stopwatch**: `src/lib/telemetry/teacherFlow.ts` mulai/baca/hapus stopwatch.
1. **Kirim event**: Panggil `log_event` setelah create_session sukses; tandai `via_import` bila impor CSV dipakai.
1. **Tulis tes Vitest**: Uji perhitungan elapsed dan penghapusan setelah kirim.

**Dependensi:** `TASK-116`, `TASK-114`, `TASK-73`

**Catatan Teknis:**
- Pengganti `activity_create_started` karena klik hanya diketahui klien (TECH_SPEC §8.2 Δ).

---

### TASK-120: Deteksi WhatsApp In-App Browser dan flag kapabilitas

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `functional` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Modul `src/lib/integrity/iab.ts` yang mendeteksi IAB/WebView dan kapabilitas browser untuk dikirim sebagai `p_capabilities` (FR-SES-08, FR-INT-04).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] `detectEnvironment()` mengembalikan flag `lingkungan_terbatas` bila User-Agent memuat `WhatsApp` atau menandakan WebView terbatas, dan `no_fullscreen` bila `document.documentElement.requestFullscreen` tidak ada
- [ ] Browser biasa (Chrome Android, Safari iOS) tidak diberi flag `lingkungan_terbatas`
- [ ] Unit test memakai contoh User-Agent WhatsApp, Android WebView, Chrome Android, dan Safari iOS

**Langkah Eksekusi (Subtasks):**
1. **Tulis detectEnvironment**: Heuristik: UA berisi `WhatsApp`; UA Android berisi `; wv)`; iOS dengan `AppleWebKit` tetapi tanpa token `Safari/`. Cek ketersediaan localStorage dalam try/catch.
1. **Tulis tes Vitest**: `src/lib/integrity/iab.test.ts` dengan UA contoh dan stub `requestFullscreen`.

**Dependensi:** `TASK-2`, `TASK-5`

**Catatan Teknis:**
- Heuristik bersifat best-effort; validasi akhir di perangkat fisik WhatsApp (TECH_SPEC §9.2).

---

### TASK-121: Penyimpanan aman: device_id, token peserta, dan meta sesi

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `functional` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Utilitas penyimpanan tahan IAB untuk device_id acak, token peserta, dan meta sesi (TECH_SPEC §4.1, §6.1).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] `device_id` UUID acak disimpan di localStorage dengan cadangan sessionStorage bila localStorage tidak tersedia; bukan fingerprinting
- [ ] Token peserta di `sessionStorage` kunci `bw:pt:<kode>`; meta sesi `bw:sess:<sessionId>` (kode, game_type, integrity_level, pengaturan_publik, nickname, capabilities); mapping attempt `bw:attid:<sessionId>`
- [ ] Semua akses dibungkus try/catch dan tidak melempar saat penyimpanan diblokir

**Langkah Eksekusi (Subtasks):**
1. **Tulis modul storage**: `src/lib/storage/session.ts` dengan fungsi get/set/clear tertipe dan helper `safeStorage()`.
1. **Tulis tes Vitest**: Uji fallback saat localStorage melempar error dan kunci sesuai spesifikasi.

**Dependensi:** `TASK-2`, `TASK-5`

**Catatan Teknis:**
- Token tidak boleh ditulis ke log atau telemetri.

---

### TASK-122: Halaman /join: input kode 6 karakter dan validasi sesi

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `functional` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Siswa memasukkan kode atau membuka tautan `/join/:code`; sistem memvalidasi lewat get_session_public (FR-SES-03).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Input kode otomatis huruf besar, menyaring ke alfabet `ABCDEFGHJKMNPQRSTUVWXYZ23456789`, panjang 6; tautan `/join/:code` mengisi otomatis
- [ ] Kode tak terdaftar menampilkan `SESSION_NOT_FOUND` dan sesi tutup `SESSION_CLOSED`/`SESSION_ENDED` dengan pesan Indonesia jelas; spinner validasi ke server
- [ ] Entry chunk halaman ini minimal (tanpa game/creator/results); Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis JoinPage**: `src/features/join/JoinPage.tsx`: state kode, panggilan `get_session_public`, kondisi lima layar.
1. **Tulis input kode**: Komponen dengan `inputMode='text'`, `autocapitalize='characters'`, tanpa auto-zoom iOS (16px).
1. **Tulis E2E**: `e2e/join.spec.ts`: kode salah, sesi closed, tautan langsung; axe.

**Dependensi:** `TASK-86`, `TASK-73`, `TASK-77`, `TASK-75`

**Catatan Teknis:**
- Jaga LCP join <= 3,0 detik: komponen minimal dan font di-subset.

---

### TASK-123: Interstisial WhatsApp IAB dengan tombol Salin Link

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `ui-ux` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Layar arahan buka di Chrome/Safari dan opsi lanjut di sini dengan flag lingkungan_terbatas (FR-SES-08).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] User-Agent WhatsApp menampilkan banner 'Buka di Chrome / Safari agar permainan lancar dan nilai tidak hilang' dengan tombol 'Salin Link' satu ketukan
- [ ] Pilihan 'Lanjut di Sini' menyimpan flag `lingkungan_terbatas` yang dikirim saat join dan menonaktifkan penalti blur/fullscreen
- [ ] Peringatan iOS non-fullscreen tampil sebagai kondisi parsial; Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis IabInterstitial**: `src/features/join/IabInterstitial.tsx` memakai SharePanel util salin dan teks microcopy.
1. **Hubungkan ke JoinPage**: Tampilkan sebelum form bila `detectEnvironment().lingkungan_terbatas`; simpan pilihan di state.
1. **Tulis E2E**: Atur User-Agent WhatsApp di Playwright: interstisial tampil; Lanjut di Sini menyimpan flag.

**Dependensi:** `TASK-122`, `TASK-120`, `TASK-117`

---

### TASK-124: Form gabung: pemberitahuan privasi, dua isian, dan join_session

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `functional` · **Prioritas:** `HIGH` · **Kompleksitas:** `high` · **Estimasi:** `5 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Form identitas minimal dengan persetujuan privasi UU PDP; hanya dua kolom isian (FR-ID-01, FR-ID-03, FR-SEC-07, FR-SEC-08, FR-AUTH-04).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Pemberitahuan privasi (data apa yang disimpan, nama asli hanya dilihat guru pemilik, dihapus otomatis 90 hari) tampil di atas tombol 'Setuju & Gabung'
- [ ] Hanya dua kolom: 'Nama Lengkap / Inisial' dan 'Nickname Leaderboard'; petunjuk inisial + nomor absen (contoh `DP - 12`) bila diizinkan sekolah
- [ ] Validasi klien (nama 1-60, nickname 2-20, daftar kata kasar) dan respons server `PROFANITY_DETECTED`/`VALIDATION_ERROR` ditampilkan per field; join_session tidak diulang otomatis
- [ ] Sukses menyimpan token dan meta di sessionStorage lalu menuju `/play/:sessionId`; Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis JoinForm**: `src/features/join/JoinForm.tsx` dengan dua Input, teks privasi, tombol; kirim `p_consent=true`, `p_device_id`, `p_capabilities`.
1. **Tulis daftar kata kasar klien**: `src/lib/profanity/index.ts` memakai sumber daftar yang sama dengan seed server dan normalisasi sama; tes Vitest memastikan daftar sinkron.
1. **Simpan hasil join**: Tulis token dan meta lewat fe-device-storage; navigasi ke arena.
1. **Tulis E2E**: `e2e/join.spec.ts` dan `e2e/privacy.spec.ts`: hanya 2 kolom (FR-SEC-07), pemberitahuan privasi tampil (FR-SEC-08), nickname kasar ditolak, nickname kembar menjadi 'Dimas #2'.

**Dependensi:** `TASK-122`, `TASK-121`, `TASK-73`, `TASK-42`

**Catatan Teknis:**
- Daftar kata kasar tidak ditulis di dokumen; dijaga satu sumber dengan server.

---

### TASK-125: Telemetri halaman gabung: student_landing dan web_vital_lcp

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `integration` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Kirim event pengukuran KPI-02 dan KPI-04 dari halaman gabung (PRD §4.2).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] `student_landing` dikirim saat halaman `/join` selesai termuat dengan `device_id` tanpa data pribadi
- [ ] `web_vital_lcp` mengirim `value_ms` dari `PerformanceObserver` (largest-contentful-paint) saat visibilitychange/pagehide, sekali per halaman
- [ ] Kegagalan telemetri tidak mengganggu pengguna dan tidak diulang agresif

**Langkah Eksekusi (Subtasks):**
1. **Tulis modul telemetri**: `src/lib/telemetry/index.ts` dengan `logEvent(name, meta)` ke `log_event` (fire-and-forget).
1. **Pasang PerformanceObserver**: Observer LCP di JoinPage; kirim nilai terakhir saat halaman disembunyikan.
1. **Tulis tes Vitest**: Uji bahwa LCP dikirim sekali dan student_landing sekali.

**Dependensi:** `TASK-122`, `TASK-73`

**Catatan Teknis:**
- Event rpc_error dikirim dari wrapper rpc(): maksimal 20 per menit per perangkat.

---

### TASK-126: Beranda: input kode cepat dan pintasan guru

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `functional` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Halaman `/` untuk siswa (input kode) dan guru (ringkasan serta pintasan) (DESIGN §4.2).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Siswa/publik melihat input kode dan tombol 'Mulai Bermain' yang menuju `/join/:kode`
- [ ] Guru yang login melihat pintasan 'Buat Aktivitas' dan 'Aktivitas Saya' serta ringkasan aktivitas terakhir
- [ ] Lima kondisi layar untuk bagian data guru; Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis HomePage**: `src/features/home/HomePage.tsx` dengan cabang berdasarkan role.
1. **Tulis ringkasan guru**: Ambil 3 aktivitas terakhir dari `activities` memakai TanStack Query.
1. **Tulis E2E**: Tambah ke `e2e/join.spec.ts`: input kode dari beranda menuju halaman gabung.

**Dependensi:** `TASK-122`, `TASK-96`

---

### TASK-127: Halaman Template: katalog 4 jenis game dan unduh template CSV

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `ui-ux` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Katalog statis empat game dengan tautan Buat Aktivitas dan unduh template CSV (OQ-04 default).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Empat kartu (Kuis Pilihan Ganda, Matching Pairs, Group Sort, Whack-a-Mole) dengan deskripsi singkat, jenis konten yang kompatibel, dan tombol 'Buat Aktivitas'
- [ ] Tombol unduh template CSV untuk qa, pairs, groups
- [ ] Palet aksen mata pelajaran tidak dipakai di MVP; Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis TemplatesPage**: `src/features/home/TemplatesPage.tsx` dengan data statis dan Card interaktif.
1. **Hubungkan CTA**: Tautan ke `/creator/new?jenis=...` dan fungsi `downloadTemplate`.
1. **Tulis E2E**: Klik kartu mengarah ke creator dengan jenis yang benar.

**Dependensi:** `TASK-86`, `TASK-79`, `TASK-111`

**Catatan Teknis:**
- Filter pencarian mata pelajaran (DESIGN §7.1) ditunda di luar MVP.

---

### TASK-128: Kerangka arena: GameEngineProps, top bar, dan registri game lazy

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `functional` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Antarmuka engine seragam dan kerangka halaman arena (NFR-08, DESIGN §7.3).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] `GameEngineProps<TStart,TSubmit>` mengikuti TECH_SPEC §6.1 dan setiap game di `src/games/{quiz,matching,groupsort,whackamole}` dimuat dengan `React.lazy`
- [ ] Top bar 56px: tombol 'Keluar' (ghost), ProgressBar 'Soal X dari Y', slot TimerChip; Header dan BottomNav tersembunyi di arena
- [ ] Konteks `IntegrityContext` dengan `drain()` (default mengembalikan array kosong) tersedia untuk engine
- [ ] Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis tipe dan registri**: `src/games/types.ts` untuk GameEngineProps dan `src/games/registry.ts` dengan lazy import per game_type.
1. **Tulis GameShell**: `src/components/gameplay/GameShell.tsx` dengan top bar dan area konten `min-height: 100dvh`.
1. **Tulis IntegrityContext default**: Context dengan `drain: () => []` dan `emit: () => {}` yang diganti pada task integritas.

**Dependensi:** `TASK-84`, `TASK-79`, `TASK-72`, `TASK-94`

**Catatan Teknis:**
- Satu engine per game; tidak boleh impor silang antar game.

---

### TASK-129: Rute /play/:sessionId: guard token dan pemuatan attempt

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `functional` · **Prioritas:** `HIGH` · **Kompleksitas:** `high` · **Estimasi:** `5 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Rute arena memeriksa token peserta, memulihkan attempt bila ada, dan menangani status sesi (FR-GAME-00, FR-GAME-08, FR-ID-06).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Tanpa token peserta pengguna diarahkan ke `/join/:kode`; token valid memuat meta sesi dari sessionStorage
- [ ] `MAX_ATTEMPTS_REACHED` mengarahkan ke layar hasil/leaderboard; `SESSION_ENDED` menampilkan pesan dan papan akhir; error lain tampil sebagai ErrorState
- [ ] Attempt tersimpan dipulihkan lewat `get_attempt_state`; engine yang sesuai dimuat dari registri
- [ ] Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis PlayPage**: `src/features/play/PlayPage.tsx` yang membaca `bw:sess:<sessionId>` dan `bw:pt:<kode>`.
1. **Tangani status**: Peta error_code ke layar; simpan `attempt_id` di `bw:attid:<sessionId>`.
1. **Tulis E2E**: `e2e/game-common.spec.ts`: tanpa token redirect, MAX_ATTEMPTS_REACHED.

**Dependensi:** `TASK-128`, `TASK-121`, `TASK-73`, `TASK-86`

**Catatan Teknis:**
- Pemanggilan `start_attempt` terjadi setelah hitung mundur selesai (task berikutnya).

---

### TASK-130: Layar aturan singkat dan hitung mundur 3-2-1

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `ui-ux` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Kondisi kosong arena: ringkasan aturan per game dan hitung mundur sebelum start_attempt (PRD §13).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Layar menampilkan ringkasan aturan per game dan tombol 'Mulai Bermain'; menekan tombol memulai hitung mundur 3-2-1 lalu memanggil `start_attempt`
- [ ] Hitung mundur statis (tanpa animasi) bila `prefers-reduced-motion`; kondisi loading menampilkan progress preload gambar pertama
- [ ] Event `attempt_started` tercatat server setelah start_attempt; Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis RulesScreen**: `src/features/play/RulesScreen.tsx` dengan aturan per game dari data statis Bahasa Indonesia.
1. **Tulis Countdown**: Komponen 3-2-1 dengan `aria-live=assertive` singkat; panggil start_attempt setelah selesai.
1. **Tulis E2E**: Tambah ke `e2e/game-common.spec.ts`: urutan aturan, hitung mundur, mulai.

**Dependensi:** `TASK-129`, `TASK-76`

**Catatan Teknis:**
- Hitung mundur di klien dilakukan sebelum start_attempt agar timer soal pertama tidak berkurang.

---

### TASK-131: Konfirmasi keluar (Back, tombol Keluar) dan rotasi layar aman

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `functional` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Back browser dan tombol Keluar memunculkan modal konfirmasi; rotasi layar tidak mereset state (FR-GAME-00).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Back browser/popstate dan tombol Keluar menampilkan 'Tinggalkan permainan? Progres saat ini akan disimpan'; Batal tetap di arena, Keluar kembali ke beranda
- [ ] Memutar orientasi layar tidak mereset state permainan
- [ ] Menutup tab saat attempt berjalan menampilkan `beforeunload`

**Langkah Eksekusi (Subtasks):**
1. **Tulis hook useLeaveGuard**: `src/features/play/useLeaveGuard.ts` dengan blocker router dan `beforeunload`.
1. **Hubungkan ke GameShell**: Tombol Keluar memicu modal yang sama.
1. **Tulis E2E**: `e2e/game-common.spec.ts`: Back memunculkan modal; ubah viewport 360x800 ke 800x360 tidak mereset soal.

**Dependensi:** `TASK-129`, `TASK-80`

---

### TASK-132: Antrean kirim dengan persistensi, backoff, dan kirim ulang manual

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `functional` · **Prioritas:** `HIGH` · **Kompleksitas:** `high` · **Estimasi:** `5 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Seluruh submit game melewati antrean idempoten yang bertahan setelah refresh (NFR-04, FR-SCO-01).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Setiap pengiriman memakai `idempotency_key` yang dibangkitkan sekali; jawaban tertunda disimpan di sessionStorage `bw:att:<attempt_id>` dan dikirim ulang setelah refresh
- [ ] Kegagalan jaringan diulang 3 kali dengan jeda 1, 2, 4 detik; setelah gagal tampil modal 'Gagal mengirim skor setelah 3x percobaan' dengan tombol 'Kirim Ulang Manual'
- [ ] Retry tidak menggandakan skor (respons identik dari server)

**Langkah Eksekusi (Subtasks):**
1. **Tulis SubmitQueue**: `src/lib/rpc/queue.ts` dengan `enqueue(call)`, persistensi, dan flush berurutan.
1. **Tulis modal gagal kirim**: Komponen `SubmitFailedModal` dengan tombol kirim ulang manual memakai key yang sama.
1. **Tulis tes Vitest**: Fake timers: tiga retry, key identik, pemulihan dari sessionStorage.

**Dependensi:** `TASK-73`, `TASK-80`

**Catatan Teknis:**
- Progres dan antrean tidak hilang saat refresh (FR-GAME-08).

---

### TASK-133: OfflineRecoveryBanner dan hook status online

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `ui-ux` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Banner kondisi parsial saat koneksi putus dan jeda timer selama rekoneksi (DESIGN §5.3.4).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Saat offline tampil banner z-toast dengan ikon WifiOff, teks 'Koneksi internet terputus. Jawabanmu yang sudah masuk tetap aman.' dan tombol 'Sambungkan Kembali'
- [ ] Timer soal dijeda selama offline dan progres tidak direset; tombol memicu flush antrean
- [ ] Event `koneksi_terputus` (< 2 menit) tersedia untuk integritas dengan bobot 0; Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis useOnlineStatus**: `src/lib/useOnlineStatus.ts` dengan event `online`/`offline`.
1. **Tulis OfflineRecoveryBanner**: `src/components/gameplay/OfflineRecoveryBanner.tsx` dengan tombol sambung ulang yang memanggil flush.
1. **Tulis E2E**: Playwright `context.setOffline(true)`: banner muncul; kembali online: pulih tanpa reset.

**Dependensi:** `TASK-132`, `TASK-128`

---

### TASK-134: ResultSummary dengan confetti bersyarat

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `ui-ux` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Kartu skor akhir siswa dengan statistik ringkas dan perayaan terbatas (DESIGN §7.3, §8).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Menampilkan skor besar (`--text-display`), jumlah benar, jumlah salah, rata-rata waktu, dan skor persen
- [ ] Confetti hanya sekali bila skor >= 75%, maks 2,5 detik, maks 60 partikel, dan dibatalkan sepenuhnya bila `prefers-reduced-motion`
- [ ] Confetti hanya menganimasikan transform/opacity; Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis ResultSummary**: `src/components/gameplay/ResultSummary.tsx` memakai Card radius xl dan angka tabular.
1. **Tulis confetti ringan**: 60 elemen CSS dengan animasi transform/opacity tanpa pustaka tambahan; periksa reduced motion lewat `matchMedia`.
1. **Tulis E2E**: Skor 80% memicu confetti; skor 60% tidak; reduced motion menonaktifkan.

**Dependensi:** `TASK-79`, `TASK-72`

**Catatan Teknis:**
- Tidak menambah dependensi baru agar bundle tetap kecil.

---

### TASK-135: Layar leaderboard siswa dengan polling 15 detik

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `functional` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Peringkat sesi hanya nickname dengan sorotan baris pemain sendiri (FR-SCO-03, PRD §13).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Tabel rank, nickname, skor, waktu dengan baris `is_current_player` disorot (bukan hanya warna); respons tidak memuat nama asli
- [ ] Polling tiap 15 detik hanya saat tab terlihat dan layar tampil; masih dapat dibuka setelah sesi `ended`
- [ ] Lima kondisi: 'Belum ada peserta yang menyelesaikan sesi ini', skeleton, error + muat ulang; Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis LeaderboardScreen**: `src/features/play/LeaderboardScreen.tsx` dengan TanStack Query `refetchInterval` kondisional pada `document.visibilityState`.
1. **Hubungkan ke akhir game**: Tampil setelah ResultSummary dan dari kondisi MAX_ATTEMPTS_REACHED.
1. **Tulis E2E**: Dua peserta simulasi: urutan benar dan tidak ada nama asli di respons jaringan.

**Dependensi:** `TASK-134`, `TASK-82`, `TASK-83`, `TASK-48`

---

### TASK-136: Engine Kuis: reducer, submit_answer per soal, dan pintasan keyboard

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `functional` · **Prioritas:** `URGENT` · **Kompleksitas:** `very high` · **Estimasi:** `8 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Mesin Kuis satu soal per giliran yang memvalidasi jawaban ke server tanpa kunci di klien (FR-GAME-01).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Alur: pilih opsi → Processing → server mengembalikan benar/salah dengan `correct_choice_id` → FeedbackBanner → 'Lanjut'; tidak ada `is_correct` pada respons soal yang belum dijawab di tab Network
- [ ] Pintasan `1-6` / `A-F` memilih opsi dan `Enter`/`Space` melanjutkan; timer ditampilkan (`timer_detik`) dan jawaban terlambat tetap dapat dikirim (bonus 0)
- [ ] Soal terakhir menampilkan ResultSummary lalu leaderboard; event integritas terkumpul dikirim bersama submit_answer
- [ ] Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis reducer Kuis**: `src/games/quiz/reducer.ts` dengan state idle/processing/feedback/finished dan hidrasi dari payload.
1. **Tulis QuizEngine**: `src/games/quiz/QuizEngine.tsx` menggunakan QuestionCard, AnswerOptionButton, TimerChip, FeedbackBanner; submit lewat SubmitQueue dengan `p_integrity_events` dari `IntegrityContext.drain()`.
1. **Tulis pintasan keyboard**: Listener keydown hanya aktif saat fokus tidak di input; abaikan saat Processing.
1. **Tulis E2E**: `e2e/game-quiz.spec.ts`: alur penuh 10 soal, tidak ada is_correct di respons, bonus kecepatan, shortcut keyboard.

**Dependensi:** `TASK-128`, `TASK-92`, `TASK-93`, `TASK-94`, `TASK-95`, `TASK-132`, `TASK-134`, `TASK-131`

**Catatan Teknis:**
- Titik merge 2: vertical slice Kuis di staging (TECH_SPEC §10.4).

---

### TASK-137: Pemulihan attempt setelah refresh atau putus singkat

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `functional` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Siswa melanjutkan state attempt in_progress setelah refresh < 2 menit tanpa kehilangan progres (FR-GAME-08).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Refresh di soal ke-5 dari 10 memulihkan soal ke-5 dari `get_attempt_state` dan tidak dihitung sebagai pelanggaran keras
- [ ] Antrean submit tertunda di sessionStorage dikirim ulang setelah pemulihan dengan key yang sama
- [ ] Pemulihan juga berlaku untuk game non-Kuis (state payload dari server)

**Langkah Eksekusi (Subtasks):**
1. **Hidrasi dari server**: Di PlayPage panggil `get_attempt_state` bila `bw:attid:<sessionId>` ada; teruskan payload ke engine.
1. **Pulihkan antrean**: Baca `bw:att:<attempt_id>` dan flush.
1. **Tulis E2E**: `e2e/game-common.spec.ts`: refresh di soal 5, state pulih, tidak ada flag keras.

**Dependensi:** `TASK-136`, `TASK-44`

**Catatan Teknis:**
- Event `koneksi_terputus` < 2 menit berbobot 0.

---

### TASK-138: Matching Pairs: papan kartu, batching ronde, dan logika buka-tutup

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `functional` · **Prioritas:** `HIGH` · **Kompleksitas:** `high` · **Estimasi:** `5 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Papan kartu dari elemen `<button>` dengan ronde 6 pasang (< 600px) atau 8 pasang (>= 600px) (FR-GAME-02, OQ-06).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] 15 pasang pada layar 360px dibagi 3 ronde (6, 6, 3); setiap kartu area sentuh >= 44x44px dan papan tanpa horizontal scroll
- [ ] Dua kartu dibuka: cocok tetap terbuka, tidak cocok menutup kembali dengan jeda singkat dan dihitung mismatch; pasangan cocok tidak dapat dibuka lagi
- [ ] Mengubah ukuran layar tidak mereset progres; kartu dapat dijangkau keyboard
- [ ] Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis logika ronde**: `src/games/matching/rounds.ts` membagi kartu per ronde dari `card_id/pair_id/side`; ambang 600px via `matchMedia`.
1. **Tulis MatchingBoard**: `src/games/matching/MatchingBoard.tsx` dengan kartu `<button aria-pressed>` dan animasi flip transform/opacity.
1. **Tulis tes Vitest**: Reducer kartu: match, mismatch, ronde 6/6/3, resize tidak mereset.

**Dependensi:** `TASK-128`, `TASK-79`

**Catatan Teknis:**
- Animasi hanya transform/opacity untuk 50 fps di RAM <= 4 GB.

---

### TASK-139: Matching Pairs: log flips, timer, dan submit_attempt

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `functional` · **Prioritas:** `HIGH` · **Kompleksitas:** `high` · **Estimasi:** `5 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Catat setiap bukaan sepasang kartu dengan waktu relatif lalu kirim ke server untuk dinilai (FR-GAME-02, FR-SCO-01).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Log `flips: [{left, right, t}]` dengan `t` dari `performance.now()` relatif awal attempt dan `client_duration_ms` dikirim lewat `submit_attempt` dengan `idempotency_key`
- [ ] Setelah semua ronde selesai tampil ResultSummary dengan skor dari server (contoh 6 pasang, 25 detik, 2 mismatch = 570)
- [ ] Badge verifikasi sebagian muncul di sisi guru; Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis MatchingEngine**: `src/games/matching/MatchingEngine.tsx` memakai MatchingBoard, TimerChip (elapsed), log flips.
1. **Kirim ke server**: Panggil submit lewat SubmitQueue dengan payload dan integrity events.
1. **Tulis E2E**: `e2e/game-matching.spec.ts`: 15 pasang 3 ronde di 360px, skor sesuai, submit ulang idempoten.

**Dependensi:** `TASK-138`, `TASK-132`, `TASK-134`, `TASK-52`

**Catatan Teknis:**
- Skor ditentukan server; tampilan lokal hanya perkiraan.

---

### TASK-140: Group Sort: antrean kartu dan tap-to-place

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `ui-ux` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Interaksi default mobile: ketuk item lalu ketuk grup tujuan tanpa drag-and-drop (FR-GAME-03).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Item disajikan bertahap sebagai antrean satu per satu; mengetuk item memilihnya (`aria-pressed`) dan mengetuk kotak grup memindahkannya
- [ ] 2-6 grup dengan area sentuh >= 44x44px; item yang sudah ditempatkan dapat dipilih ulang dan dipindah sebelum selesai
- [ ] Seluruh kontrol berupa `<button>` yang dapat dijangkau keyboard; Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis GroupBox dan ItemCard**: `src/games/groupsort/` komponen memakai Card interaktif dan token.
1. **Tulis state pilihan/penempatan**: Reducer: select, place (mencatat penempatan terbaru), move.
1. **Tulis tes Vitest**: Reducer: tap-to-place, pindah ulang, urutan antrean.

**Dependensi:** `TASK-128`, `TASK-79`

**Catatan Teknis:**
- Drag-and-drop (dnd-kit) adalah Could dan tidak termasuk.

---

### TASK-141: Group Sort: log placements, cek instan, dan submit_attempt

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `functional` · **Prioritas:** `HIGH` · **Kompleksitas:** `high` · **Estimasi:** `5 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Catat penempatan dengan waktu relatif; umpan balik lokal hanya bila cek_instan aktif (FR-GAME-03, OQ-11).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Log `placements: [{item_id, group_id, t}]` dikirim lewat `submit_attempt`; server menghitung ulang terhadap snapshot
- [ ] Mode `cek_instan=true` memberi umpan balik benar/salah segera menggunakan kunci grup yang dikirim; mode default tidak menerima kunci
- [ ] Hasil menampilkan ResultSummary; Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis GroupSortEngine**: `src/games/groupsort/GroupSortEngine.tsx` memakai komponen UI dan log penempatan.
1. **Tulis umpan balik cek instan**: Gunakan `group_id` per item dari payload hanya bila tersedia.
1. **Tulis E2E**: `e2e/game-groupsort.spec.ts`: ketuk Harimau lalu Karnivora berpindah; submit dan skor dari server.

**Dependensi:** `TASK-140`, `TASK-132`, `TASK-134`, `TASK-52`

---

### TASK-142: Whack-a-Mole: game loop rAF dan render mole transform-only

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `functional` · **Prioritas:** `URGENT` · **Kompleksitas:** `very high` · **Estimasi:** `8 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Loop animasi yang menjaga P95 frame <= 22 ms: update posisi lewat ref dan transform, bukan re-render React per frame (FR-GAME-04, KPI-05, TR-06).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Mole muncul tiap `spawn_ms` (default 900) dan terlihat `mole_ms` (default 1500) dengan `transform: translate3d()` dan `will-change: transform`
- [ ] Tidak ada re-render React per frame; update DOM langsung via ref dan `requestAnimationFrame`
- [ ] Teks opsi pada mole maksimal 80 karakter terpotong dengan elipsis; Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis loop dan spawner**: `src/games/whackamole/loop.ts` dengan timer berbasis `performance.now()` dan pool elemen mole.
1. **Tulis WhackStage**: `src/games/whackamole/WhackStage.tsx` dengan lubang grid dan mole `<button>` yang dapat diketuk.
1. **Ukur frame**: Prototipe diukur di Android RAM <= 4 GB sejak awal; kurangi jumlah mole serentak bila perlu.

**Dependensi:** `TASK-128`

**Catatan Teknis:**
- Hanya transform/opacity yang dianimasikan; hindari layout thrashing (DESIGN §8).

---

### TASK-143: Whack-a-Mole: nyawa, skor lokal, soal, dan log ketukan

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `functional` · **Prioritas:** `HIGH` · **Kompleksitas:** `high` · **Estimasi:** `5 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Aturan permainan sisi klien yang konsisten dengan penilaian server: ketuk benar +100, salah -1 nyawa (FR-GAME-04).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Soal aktif tampil; ketukan benar menambah 100 dan maju ke soal berikutnya; ketukan salah mengurangi satu nyawa; game selesai bila semua soal benar, waktu ronde habis, atau nyawa 0
- [ ] Log `taps: [{item_id, choice_id, spawn_t, hit_t}]` dicatat dengan waktu relatif (`performance.now()`) dan indikator nyawa (ikon + angka) tampil
- [ ] Pengaturan default nyawa 3, mole 1500 ms, spawn 900 ms, ronde 60 detik, dan nilai sesi menimpa template; Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis reducer aturan**: `src/games/whackamole/reducer.ts` untuk skor, nyawa, indeks soal, kondisi selesai.
1. **Tulis log ketukan**: Rekam `spawn_t` dan `hit_t` per mole yang diketuk.
1. **Tulis tes Vitest**: Reducer: nyawa habis, soal selesai, waktu habis.

**Dependensi:** `TASK-142`

**Catatan Teknis:**
- Penanda `is_correct` ikut payload karena umpan balik 50 fps (KEP-17).

---

### TASK-144: Whack-a-Mole: sampel frame P95 dan submit_attempt

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `functional` · **Prioritas:** `HIGH` · **Kompleksitas:** `high` · **Estimasi:** `5 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Ukur interval frame, sertakan `frame_sample` dalam payload akhir, dan kirim hasil (KPI-05, FR-GAME-04).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Sampler menghitung P95 interval frame (ms) selama ronde dan mengirim `{p95_ms, frames}` bersama `taps` dan `client_duration_ms` lewat `submit_attempt`
- [ ] Hasil dari server menampilkan ResultSummary; badge 'Perlu Ditinjau' muncul di sisi guru bila server memberi flag reaksi tak wajar
- [ ] Pada perangkat acuan Android RAM <= 4 GB P95 <= 22 ms (diukur manual dan dicatat); Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis FrameSampler**: `src/games/whackamole/frameSampler.ts` dengan array delta rAF dan fungsi percentile.
1. **Tulis WhackEngine**: `src/games/whackamole/WhackEngine.tsx` menyatukan stage, aturan, sampler, dan SubmitQueue.
1. **Tulis E2E**: `e2e/game-whack.spec.ts`: ketukan cepat < 250 ms ditandai flag; selesai dan skor tampil.

**Dependensi:** `TASK-143`, `TASK-132`, `TASK-134`, `TASK-52`

**Catatan Teknis:**
- Uji fisik di Android dan iPhone wajib pada Minggu 3 (TECH_SPEC §9.1).

---

### TASK-145: Detektor integritas: tab tersembunyi, fokus, fullscreen, koneksi

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `security` · **Prioritas:** `HIGH` · **Kompleksitas:** `high` · **Estimasi:** `5 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Modul `src/lib/integrity` yang menghasilkan event sesuai taksonomi PRD §7.8.1 (FR-INT-02, KPI-09).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] `visibilitychange` hidden bertahan > 3.000 ms menghasilkan `tab_tersembunyi`; blur/focus < 3.000 ms menghasilkan `fokus_hilang_singkat` (notifikasi 1,5 detik tidak menambah bobot keras)
- [ ] `fullscreenchange` (bukan saat submit selesai) menghasilkan `keluar_fullscreen`; offline/online < 2 menit menghasilkan `koneksi_terputus`
- [ ] Waktu event dicatat relatif (`performance.now()`) dan tidak ada heartbeat berkala

**Langkah Eksekusi (Subtasks):**
1. **Tulis detector**: `src/lib/integrity/detector.ts` dengan fungsi `startDetector(emit)` dan pembersihan listener.
1. **Tulis tes Vitest**: `detector.test.ts` memakai fake timers: tersembunyi 4 detik vs 1,5 detik, offline < 2 menit, fullscreen exit.
1. **Dokumentasikan batas jujur**: Komentar kode: flag adalah bukti pendukung, bukan vonis (FR-INT-05).

**Dependensi:** `TASK-120`, `TASK-5`

**Catatan Teknis:**
- Perilaku iOS/IAB diuji di perangkat fisik (TR-13).

---

### TASK-146: Deteksi multi-tab dengan BroadcastChannel dan kunci localStorage

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `security` · **Prioritas:** `HIGH` · **Kompleksitas:** `high` · **Estimasi:** `5 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Cegah dua tab sesi yang sama bermain bersamaan (PRD §7.8.1, FR-INT-02).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Membuka tab kedua pada sesi yang sama menghasilkan event `multi_tab`; Mode Standar menampilkan modal blokir di tab kedua dan Ketat memblokir tab kedua serta mencatat bobot 2
- [ ] Pada IAB tanpa localStorage deteksi turun derajat dan dicatat sebagai kapabilitas, bukan pelanggaran
- [ ] Kunci dilepas saat tab ditutup

**Langkah Eksekusi (Subtasks):**
1. **Tulis multiTab.ts**: `BroadcastChannel('bw-<kode>')` dengan ping/pong dan kunci `localStorage` berstempel waktu.
1. **Tampilkan modal blokir**: Modal pada tab kedua dengan teks ramah dan tombol kembali.
1. **Tulis E2E**: `e2e/integrity.spec.ts`: dua halaman Playwright pada sesi yang sama.

**Dependensi:** `TASK-145`, `TASK-80`

**Catatan Teknis:**
- Bobot dihitung server; klien hanya mengirim `jenis`.

---

### TASK-147: Buffer event integritas dan pengiriman berkelompok

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `security` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Kumpulkan event di memori dan sessionStorage, kirim bersama submit_answer/submit_attempt tanpa heartbeat (PRD §7.8.1 butir 4).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Event disimpan di memori dan `bw:ev:<attempt_id>`; `drain()` mengambil maksimal 50 event dengan metadata <= 256 byte per event
- [ ] Mode Off tidak mengumpulkan event; tidak ada panggilan jaringan khusus integritas
- [ ] Event tidak hilang saat refresh dan tidak terkirim dua kali

**Langkah Eksekusi (Subtasks):**
1. **Tulis buffer**: `src/lib/integrity/buffer.ts` dengan `push`, `drain(max=50)`, `persist`, `restore`.
1. **Sediakan IntegrityProvider**: Isi `IntegrityContext.drain` dengan buffer nyata dan hubungkan detector.
1. **Tulis tes Vitest**: Batas 50, metadata dipangkas, pemulihan dari sessionStorage, Off tidak mengumpulkan.

**Dependensi:** `TASK-145`, `TASK-128`

**Catatan Teknis:**
- Jenis `reaksi_tak_wajar` dan `dugaan_spoofing` tidak pernah dibuat klien.

---

### TASK-148: Perilaku Mode Standar dan Ketat termasuk auto-submit berbobot

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `security` · **Prioritas:** `URGENT` · **Kompleksitas:** `very high` · **Estimasi:** `8 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Standar mencatat dan menampilkan banner; Ketat menambah bobot, satu modal peringatan resmi, dan auto-submit pada bobot >= 5 (FR-INT-01..04).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Standar: banner peringatan tanpa auto-submit; Off: tidak ada pencatatan; notifikasi < 3 detik menjaga bobot keras 0
- [ ] Ketat: modal peringatan resmi sekali (mengirim event `grace_warning_shown`); auto-submit via `submit_attempt` `p_reason='auto_integrity'` hanya bila bobot keras >= 5 dan peringatan sudah tampil, dengan alasan penghentian ditampilkan
- [ ] iOS tanpa Fullscreen API: syarat fullscreen dilewati tanpa penalti dan badge 'Ketat terbatas (iOS)'; IAB menonaktifkan penalti blur/fullscreen
- [ ] Perubahan bobot hanya hitungan lokal untuk UI; server menghitung ulang

**Langkah Eksekusi (Subtasks):**
1. **Tulis IntegrityProvider mode-aware**: `src/features/play/IntegrityProvider.tsx` memetakan level sesi ke perilaku dan menghitung bobot lokal dari tabel PRD.
1. **Tulis modal peringatan dan banner**: Komponen `IntegrityWarningModal` dan `IntegrityBanner` dengan ikon + teks.
1. **Tulis auto-submit**: Panggil submit_attempt dengan `p_reason='auto_integrity'` lewat SubmitQueue saat syarat terpenuhi.
1. **Tulis E2E**: `e2e/integrity.spec.ts`: Standar default, notifikasi 1,5 dtk tanpa bobot, Ketat memicu auto-submit setelah peringatan, WebKit tanpa Fullscreen API.

**Dependensi:** `TASK-147`, `TASK-146`, `TASK-136`, `TASK-47`

**Catatan Teknis:**
- FR-INT-03 berprioritas Should; Mode Standar adalah default dan Must.

---

### TASK-149: Layar pemberitahuan pemantauan sebelum bermain

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `ui-ux` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Siswa wajib membaca apa yang dipantau pada Mode Standar/Ketat sebelum game mulai (FR-INT-06, FR-INT-07).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Pada sesi Standar atau Ketat tampil pemberitahuan bahwa perpindahan tab dicatat untuk guru; game baru mulai setelah menekan 'Mengerti & Mulai'; sesi Off tidak menampilkannya
- [ ] Aplikasi tidak pernah memanggil `getUserMedia` atau `getDisplayMedia` dan header Permissions-Policy melarangnya
- [ ] Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis IntegrityNotice**: `src/features/play/IntegrityNotice.tsx` dengan teks Indonesia dan tombol 'Mengerti & Mulai'.
1. **Sisipkan ke alur arena**: Tampil setelah identitas dan sebelum layar aturan bila level != off.
1. **Tulis E2E**: `e2e/security.spec.ts`: stub `getUserMedia`/`getDisplayMedia` tidak pernah dipanggil; pemberitahuan tampil pada Standar.

**Dependensi:** `TASK-148`, `TASK-130`, `TASK-10`

---

### TASK-150: Halaman Hasil /results/:sessionId dengan polling 10 detik

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `functional` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Kerangka halaman hasil per sesi: memuat get_session_results dan mengelola lima kondisi layar (FR-SCO-04, FR-SES-07).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Data dimuat dari RPC-03 dan di-refetch tiap 10 detik hanya saat tab terlihat; sesi guru lain menghasilkan error FORBIDDEN yang ditampilkan ramah
- [ ] Header memuat judul sesi, Kode Aktivitas, game, status, dan Mode Integritas; tab 'Hasil' dan 'Analisis Soal' (Should)
- [ ] Lima kondisi: kosong 'Belum ada peserta...', skeleton 8 baris 48px, parsial (badge), aktif, error + 'Coba Lagi'; Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis ResultsPage**: `src/features/results/ResultsPage.tsx` dengan TanStack Query `refetchInterval` kondisional `visibilityState`.
1. **Tulis kerangka tab dan header**: Gunakan Tabs dan komponen status sesi.
1. **Tulis E2E**: `e2e/results.spec.ts`: guru pemilik melihat hasil; guru lain ditolak; polling berhenti saat tab tersembunyi.

**Dependensi:** `TASK-86`, `TASK-83`, `TASK-81`, `TASK-72`, `TASK-73`, `TASK-49`

**Catatan Teknis:**
- Rute per sesi (OQ-05), bukan per aktivitas.

---

### TASK-151: Kontrol sesi: tutup, buka kembali, akhiri, dan bagikan

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `functional` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Bar kontrol di halaman hasil untuk transisi status sesi dengan konfirmasi (FR-SES-04, FR-SES-06).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Tombol 'Tutup Sesi' (memberi grace 10 menit bagi yang masih bermain), 'Buka Kembali' (hanya bila belum ended), dan 'Akhiri Sesi Sekarang' dengan modal konfirmasi
- [ ] Teks penjelas menyebut grace 10 menit; `INVALID_TRANSITION` dari server ditampilkan sebagai pesan jelas; status dan waktu kedaluwarsa tampil
- [ ] SharePanel dan QR dapat dibuka dari bar ini; Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis SessionControls**: `src/features/results/SessionControls.tsx` memanggil `set_session_status` lewat wrapper.
1. **Tulis modal konfirmasi akhiri**: Tombol danger dengan penjelasan bahwa attempt aktif langsung ditutup sebagai auto_submitted.
1. **Tulis E2E**: Tutup lalu buka kembali; akhiri membuat tombol lain nonaktif.

**Dependensi:** `TASK-150`, `TASK-117`, `TASK-80`, `TASK-40`

**Catatan Teknis:**
- Sesi `ended` bersifat terminal (OQ-08 default).

---

### TASK-152: Kartu ringkasan analitik: rata-rata, soal tersulit, ketuntasan

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `ui-ux` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Tiga kartu ringkasan di atas tabel hasil (DESIGN §7.4).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Grid 3 kolom di desktop dan 1 kolom di mobile: Rata-Rata Skor Kelas (angka display Inter tabular + badge), Soal Paling Sulit (nomor dan cuplikan + persen benar terendah), Tingkat Ketuntasan ('X dari Y siswa tuntas', ambang 75%)
- [ ] Ambang 75% adalah konstanta konfigurasi frontend (OQ-05); attempt arsip dikecualikan
- [ ] Bila analisis soal belum tersedia kartu Soal Paling Sulit menampilkan pesan netral; Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis AnalyticsSummaryCards**: `src/components/results/AnalyticsSummaryCards.tsx` memakai Card dan token display.
1. **Hitung agregat**: Rata-rata dari `score_percent`, tuntas = `score_percent >= KKM` dengan KKM dari `src/lib/config.ts`.
1. **Tulis tes Vitest**: Hitungan rata-rata dan ketuntasan untuk beberapa distribusi.

**Dependensi:** `TASK-150`, `TASK-79`, `TASK-56`

**Catatan Teknis:**
- Data soal tersulit berasal dari RPC-16 (Should).

---

### TASK-153: Tabel hasil siswa: sorting, filter, pagination, dan badge verifikasi

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `functional` · **Prioritas:** `HIGH` · **Kompleksitas:** `high` · **Estimasi:** `5 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Tabel nilai lengkap untuk guru dengan badge transparan tingkat verifikasi (FR-SCO-04, FR-SCO-08).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Kolom nama asli, nickname, skor mentah, nilai 0-100, durasi, badge verifikasi ('Terverifikasi Penuh (Server)' untuk Kuis; 'Terverifikasi Sebagian (Log Aksi)' dengan tooltip untuk game lain), bobot flag, status
- [ ] Dapat diurutkan menurut nama, skor, durasi, dan jumlah flag; pencarian nama; filter Semua/Tuntas/Perlu Bimbingan; pagination 10/25/50 di klien
- [ ] Badge 'Perlu Ditinjau' untuk flag reaksi tak wajar, 'Ketat terbatas (iOS)', dan 'IAB' ditampilkan dengan ikon + teks; kolom nama sticky di < 600px; Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis ResultsTable**: `src/components/results/ResultsTable.tsx` berbasis DataTable dengan definisi kolom.
1. **Tulis badge dan tooltip**: Komponen `VerificationBadge`, `FlagBadge` dengan teks tooltip penjelas batas kepercayaan game aksi.
1. **Tulis filter dan sorting**: Filter status ketuntasan dan pencarian di klien; sorting terkontrol `aria-sort`.
1. **Tulis E2E**: `e2e/results.spec.ts`: urut skor/nama, badge sebagian untuk Whack-a-Mole, nama sticky di 360px.

**Dependensi:** `TASK-150`, `TASK-82`, `TASK-78`

**Catatan Teknis:**
- Hasil `perlu_ditinjau` dari RPC-03; keputusan akhir ada di guru (FR-INT-05).

---

### TASK-154: Modal rincian flag integritas per siswa

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `functional` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Guru melihat jenis, durasi, dan waktu kejadian tanpa mengubah skor (FR-INT-05).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Mengklik badge flag pada baris siswa membuka modal berisi daftar event (jenis, kategori, bobot, durasi bila ada, waktu WIB) dari RPC-13
- [ ] Teks menegaskan skor asli siswa tetap utuh dan tidak ada diskualifikasi otomatis
- [ ] Lima kondisi modal (loading skeleton, kosong, error); Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis IntegrityDetailModal**: `src/components/results/IntegrityDetailModal.tsx` memanggil `get_integrity_detail`.
1. **Format waktu dan jenis**: Konversi UTC ke WIB dan label Indonesia untuk tiap jenis.
1. **Tulis E2E**: Siswa dengan 3 flag tab_tersembunyi: modal menampilkan 3 baris; skor tidak berubah.

**Dependensi:** `TASK-153`, `TASK-80`, `TASK-53`

---

### TASK-155: Pustaka ekspor CSV: BOM, titik koma, koma desimal, anti formula injection

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `security` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Ekspor hasil siap Excel Indonesia dengan sanitasi sel berbahaya (FR-SCO-05, FR-SEC-03).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Berkas diawali BOM UTF-8, pemisah `;`, akhir baris CRLF, semua kolom teks diberi tanda kutip; angka memakai koma desimal (mis. `80,00`); waktu WIB `dd/MM/yyyy HH:mm`
- [ ] Sel teks diawali `=`, `+`, `-`, `@`, tab, atau CR diberi awalan `'` (contoh `=1+1` → `'=1+1`, `=cmd|'/C calc'!A0` aman); kolom numerik tidak diberi awalan
- [ ] Kolom: no, nama_asli, nickname, skor_mentah, max_score, score_percent, accuracy_percent, durasi_detik, verifikasi, bobot_integritas, status, waktu_selesai

**Langkah Eksekusi (Subtasks):**
1. **Tulis sanitizeCell dan formatter**: `src/lib/csv/export.ts` dengan `sanitizeCell`, `formatNumberId`, `formatWib`.
1. **Tulis buildCsv**: Gabungkan header dan baris dengan aturan kutip, `;`, CRLF, BOM.
1. **Tulis tes Vitest**: `export.test.ts`: BOM, pemisah, koma desimal, `=1+1`, `@SUM(A1:A2)`, `=cmd|'/C calc'!A0`, tab/CR, angka tak berawalan.
1. **Uji manual Excel**: Buka hasil di Excel Windows Indonesia: kolom terpisah rapi dan tidak ada formula yang dieksekusi; catat di QA_PILOT_REPORT.

**Dependensi:** `TASK-2`, `TASK-5`

**Catatan Teknis:**
- Spec memperluas PRD (hanya = dan @) ke + - tab CR (TECH_SPEC §6.6).

---

### TASK-156: ExportCsvButton dengan state loading dan toast sukses

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `functional` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Tombol Ekspor CSV di toolbar hasil memakai pustaka ekspor (DESIGN §7.4, FR-SCO-05).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Klik masuk state loading (`aria-busy`, spinner, teks 'Mengekspor...') lalu mengunduh berkas `hasil-<kode>-<tanggal>.csv` dan menampilkan Toast sukses 'Berkas CSV nilai kelas berhasil diunduh'
- [ ] Berkas memuat hanya peserta sesi tersebut (tanpa campuran sesi lain) dan tanpa attempt arsip
- [ ] Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis ExportCsvButton**: `src/components/results/ExportCsvButton.tsx` varian outline ikon Download.
1. **Buat unduhan**: Blob `text/csv;charset=utf-8` dan anchor sementara; revoke URL setelahnya.
1. **Tulis E2E**: `e2e/results.spec.ts`: unduhan terjadi, header benar, isi hanya sesi 8A saat ada sesi 8B.

**Dependensi:** `TASK-153`, `TASK-155`

---

### TASK-157: Koreksi nama asli dan nickname peserta oleh guru

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `functional` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Modal edit yang memanggil RPC-14 dan tercatat di audit_logs (FR-ID-05).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Guru dapat mengubah `nama_asli` (1-60) dan `nickname` (2-20) sebuah peserta; hasil diperbarui di tabel tanpa muat ulang halaman
- [ ] Validasi per field dan pesan PROFANITY_DETECTED/VALIDATION_ERROR ditampilkan; setiap perubahan tercatat di audit_logs (diverifikasi pgTAP di sisi server)
- [ ] Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis EditParticipantModal**: `src/components/results/EditParticipantModal.tsx` dengan dua Input dan tombol Simpan.
1. **Panggil update_participant**: Gunakan wrapper rpc; invalidasi query hasil; toast sukses.
1. **Tulis E2E**: Koreksi 'Dmas Pratama' menjadi 'Dimas Pratama' tampil di tabel.

**Dependensi:** `TASK-153`, `TASK-77`, `TASK-54`

---

### TASK-158: Hapus Permanen Data Sesi dengan konfirmasi dua langkah

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `security` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Hak hapus data kapan saja oleh guru pemilik (FR-SEC-06).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Tombol 'Hapus Permanen Data Sesi' membuka konfirmasi dua langkah (baca peringatan lalu ketik Kode Aktivitas) sebelum memanggil RPC-15
- [ ] Setelah berhasil, pengguna kembali ke `/activities` dengan toast dan sesi tidak lagi dapat dibuka; aktivitas sumber tetap ada
- [ ] Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis DeleteSessionModal**: `src/components/results/DeleteSessionModal.tsx` dengan langkah 1 peringatan dan langkah 2 input kode.
1. **Panggil delete_session_data**: Wrapper rpc lalu navigate dan invalidasi cache.
1. **Tulis E2E**: Hapus sesi: halaman hasil lama tidak ditemukan; aktivitas tetap.

**Dependensi:** `TASK-151`, `TASK-55`

**Catatan Teknis:**
- Server tidak meminta konfirmasi tambahan; dua langkah hanya di UI.

---

### TASK-159: Tab Analisis Soal: soal tersulit dan distribusi pengecoh (Should)

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `functional` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Laporan akurasi per soal untuk membahas soal yang paling banyak salah (FR-SCO-06).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Daftar soal terurut dari persentase benar terendah ke tertinggi dengan distribusi opsi dipilih dan rata-rata waktu jawab
- [ ] Sesi non-Kuis menampilkan penjelasan bahwa analisis per soal belum tersedia
- [ ] Lima kondisi layar; Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis ItemAnalysisTab**: `src/components/results/ItemAnalysisTab.tsx` memanggil `get_item_analysis` dan menampilkan DataTable/Card.
1. **Visualisasi distribusi**: Batang sederhana CSS dengan ikon + angka (bukan hanya warna).
1. **Tulis E2E**: 30 peserta simulasi: soal tersulit di atas.

**Dependensi:** `TASK-150`, `TASK-82`, `TASK-56`

**Catatan Teknis:**
- Prioritas Should.

---

### TASK-160: Aksi arsipkan attempt/peserta tidak valid (Should)

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `functional` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Guru menyembunyikan entri duplikat dari hasil dan leaderboard (FR-SCO-07).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Aksi baris 'Arsipkan' dengan konfirmasi; entri hilang dari tabel hasil dan dari leaderboard siswa setelah muat ulang
- [ ] Rata-rata kelas dihitung ulang tanpa entri arsip; data tidak dihapus fisik
- [ ] Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tambah aksi arsip di ResultsTable**: Menu baris dengan IconButton ber-aria-label.
1. **Panggil archive_attempt**: Wrapper rpc, invalidasi query, toast.
1. **Tulis E2E**: Arsipkan entri duplikat: hilang dari hasil dan leaderboard.

**Dependensi:** `TASK-153`, `TASK-57`

**Catatan Teknis:**
- Prioritas Should.

---

### TASK-161: Akun siswa opsional: pendaftaran dan prefill identitas (Should)

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `functional` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Siswa dapat mendaftar akun dan identitas gabung terisi otomatis dari profil (FR-AUTH-04, FR-ID-04).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Pendaftaran siswa menghasilkan profil berperan `siswa`; saat membuka `/join/:code` setelah login, `nama_asli` terisi dari profil dan nickname disarankan serta dapat diubah
- [ ] `participants.user_id` terisi untuk peserta yang login; tamu tetap dapat bermain tanpa akun
- [ ] Fitur dikendalikan flag build-time `VITE_FF_STUDENT_ACCOUNT`; Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tambah mode siswa di RegisterPage**: Pilihan 'Daftar sebagai siswa' dengan metadata `role: 'siswa'` di balik flag.
1. **Prefill di JoinForm**: Baca `profiles.nama` dan isi kolom bila login; nickname default dari kata pertama nama (dapat diedit).
1. **Tulis E2E**: Siswa akun login lalu buka tautan sesi: kolom terisi, hasil tersimpan.

**Dependensi:** `TASK-124`, `TASK-88`

**Catatan Teknis:**
- Tabel `profiles` tidak memiliki kolom nickname (PRD §9.1); prefill nickname dari profil memerlukan keputusan tim, default di sini hanya saran dari nama.

---

### TASK-162: Halaman /riwayat untuk siswa akun (Should)

- **Penanggung Jawab:** **Padli** (Frontend, UI/UX & Design)
- **Kategori:** `functional` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Riwayat bermain, skor tertinggi, dan posisi leaderboard dari RPC-19 (FR-ID-04).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Siswa login melihat daftar sesi yang pernah diikuti dengan judul aktivitas, game, skor, nilai 0-100, peringkat, dan tanggal; tamu diarahkan ke login
- [ ] Tidak menampilkan data peserta lain
- [ ] Lima kondisi layar; Diverifikasi di browser menggunakan Playwright pada viewport 360 x 800 tanpa horizontal scroll

**Langkah Eksekusi (Subtasks):**
1. **Tulis RiwayatPage**: `src/features/history/RiwayatPage.tsx` memanggil `get_my_history`.
1. **Tampilkan daftar**: Kartu ringkas dengan skor dan rank; kondisi kosong ramah.
1. **Tulis E2E**: Setelah bermain sebagai siswa akun, entri muncul di /riwayat.

**Dependensi:** `TASK-161`, `TASK-59`, `TASK-83`

**Catatan Teknis:**
- Rute dikunci `RequireLogin`.

---

### TASK-163: Instrumentasi KPI-06: skrip pengukuran beban 40 peserta dari satu IP

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `integration` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Skrip `scripts/load/join40.mjs` yang mensimulasikan 40 klien serentak (join, start, submit) untuk membuktikan KPI-06 dan NFR-03 (alat ukur, bukan tes fitur).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Skrip menjalankan 40 klien serentak dari satu mesin: join_session, start_attempt, submit_answer, dan melaporkan P95 latensi serta jumlah error 429/5xx
- [ ] Target >= 40 peserta tanpa error 429/5xx dan P95 join_session dan submit_answer <= 800 ms; hasil dicetak sebagai JSON ringkas
- [ ] Skrip menolak berjalan terhadap production dan membaca URL/anon key dari variabel lingkungan

**Langkah Eksekusi (Subtasks):**
1. **Tulis join40.mjs**: Node `fetch` ke `/rest/v1/rpc/*` dengan header `apikey`; 40 perangkat memakai `device_id` berbeda dan nickname sama untuk menguji sufiks.
1. **Hitung metrik**: Kumpulkan durasi tiap panggilan dan hitung P50/P95 dan jumlah status 429/5xx.
1. **Jalankan terhadap lokal/staging**: Catat hasil Minggu 2 dan Minggu 5 untuk QA_PILOT_REPORT.

**Dependensi:** `TASK-46`, `TASK-50`, `TASK-65`

**Catatan Teknis:**
- Dijalankan terhadap staging pada Minggu 2 dan 5 (TECH_SPEC §9.1).

---

### TASK-164: Lighthouse CI untuk halaman gabung (LCP KPI-04)

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `setup` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Konfigurasi pemeriksaan performa mobile untuk `/join` dengan throttling 4G.

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] `lighthouserc.json` mengukur `/join` pada profil mobile throttled dan menegaskan LCP <= 3000 ms (P75 diukur tambahan lewat event web_vital_lcp saat pilot)
- [ ] Dapat dijalankan manual lewat workflow_dispatch dan lokal dengan `pnpm lhci`
- [ ] Laporan diunggah sebagai artifact

**Langkah Eksekusi (Subtasks):**
1. **Pasang dan konfigurasi LHCI**: `pnpm add -D @lhci/cli`; atur `collect.url` ke `pnpm preview`, `settings.preset` mobile.
1. **Tambah job CI manual**: Job `lighthouse` di ci.yml pada `workflow_dispatch`.
1. **Jalankan dan catat**: Catat hasil awal dan ukuran bundle awal.

**Dependensi:** `TASK-122`, `TASK-9`

**Catatan Teknis:**
- Pengukuran akhir di perangkat fisik Minggu 5.

---

### TASK-165: Deploy staging: migrasi ke Supabase #1 dan Vercel Preview

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `integration` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Migration Owner menerapkan migrasi ke project staging dan Vercel Preview diarahkan ke staging (TECH_SPEC §2.5, §11).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] `supabase db push` ke project staging berhasil dan `health_ping` mengembalikan ok; pgTAP lulus di CI sebelum push
- [ ] Vercel Preview memakai env staging (scope Preview) dan Production memakai env production; tidak ada rahasia di repo
- [ ] Header keamanan terverifikasi dengan `curl -I` pada URL preview; anonymous sign-ins tetap OFF dan password minimum 8

**Langkah Eksekusi (Subtasks):**
1. **Tautkan dan dorong migrasi**: Oleh Migration Owner (Nama C): `supabase link --project-ref <ref-staging>` lalu `supabase db push`. Tidak menyimpan password database di repo.
1. **Atur env Vercel**: Isi VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, VITE_APP_BASE_URL untuk scope Preview secara manual di dashboard.
1. **Verifikasi**: Panggil `health_ping`, jalankan satu alur join di preview, cek header, dan jalankan `seed-demo-users` untuk akun demo staging.

**Dependensi:** `TASK-1`, `TASK-63`, `TASK-64`, `TASK-91`, `TASK-10`, `TASK-68`

**Catatan Teknis:**
- Hanya Migration Owner yang menjalankan db push (TECH_SPEC §10.2).
- Region Supabase dipilih saat project dibuat (OQ-10).

---

### TASK-166: README: setup lokal dan perintah standar

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `documentation` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Dokumentasikan setup lokal sesuai TECH_SPEC Lampiran B tanpa rahasia.

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] README memuat prasyarat (Node 24 LTS, Corepack/pnpm, Docker), langkah `pnpm install`, `supabase start`, `db reset`, seed akun demo, `pnpm dev`, serta perintah test (Vitest, pgTAP, Playwright)
- [ ] README menjelaskan `VITE_USE_MOCK=true` untuk mengerjakan UI tanpa Supabase dan melarang commit `.env.local`, dump, atau kunci
- [ ] Perintah dalam README dapat diikuti anggota baru hingga aplikasi berjalan

**Langkah Eksekusi (Subtasks):**
1. **Tulis README.md**: Salin struktur Lampiran B TECH_SPEC; tambah struktur folder ringkas dan tautan ke PRD/DESIGN/TECH_SPEC.
1. **Uji di mesin bersih**: Ikuti README dari clone baru dan koreksi langkah yang kurang.

**Dependensi:** `TASK-165`

**Catatan Teknis:**
- README setup mutakhir adalah bagian checklist kesiapan demo.

---

### TASK-167: Runbook: deploy, keep-alive, backup/restore, dan pemulihan

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `documentation` · **Prioritas:** `MEDIUM` · **Kompleksitas:** `medium` · **Estimasi:** `3 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Prosedur operasional TECH_SPEC §11 agar pemulihan project dan migrasi dapat dilakukan cepat (NFR-05, NFR-10).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Memuat urutan migrasi production (dump skema, link, db push, verifikasi health_ping, baru merge frontend), rollback manual, tombol darurat (`REVOKE EXECUTE` join_session; `set_session_status('ended')`)
- [ ] Memuat backup `pg_dump` yang mengecualikan data participants, participant_identities, attempts, attempt_answers, integrity_events, audit_logs, uji restore sekali di lokal, dan penyimpanan dump di luar repositori
- [ ] Memuat pemulihan project ter-pause (< 5 menit), pemeriksaan mingguan `cron.job_run_details`, dan pemantauan kuota (ambang 70%)

**Langkah Eksekusi (Subtasks):**
1. **Tulis docs/RUNBOOK.md**: Susun bagian per prosedur dengan perintah dari TECH_SPEC §11 dan peringatan data pribadi.
1. **Latih sekali**: Jalankan backup dan restore di lokal dan catat waktu pemulihan.

**Dependensi:** `TASK-165`, `TASK-64`

**Catatan Teknis:**
- Dump penuh hanya bila perlu: dienkripsi, di luar repo publik, dihapus <= 90 hari (TR-15).

---

### TASK-168: Panduan pengguna guru dan siswa serta panduan impor CSV

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `documentation` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Panduan singkat Bahasa Indonesia untuk guru (buat aktivitas, buka sesi, hasil, ekspor) dan siswa (gabung, bermain) beserta panduan impor CSV (PRD §17 Bundel 1).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Panduan guru mencakup membuat aktivitas, impor CSV dengan template, membuka sesi, membagikan link/kode/QR, memantau hasil, mengoreksi nama, mengekspor CSV ke Excel
- [ ] Panduan siswa mencakup bergabung dari WhatsApp (buka di Chrome/Safari), mengisi identitas, bermain empat game, melihat skor
- [ ] Panduan impor CSV menjelaskan kolom template, 2-6 opsi, batas 100 baris, dan arti error merah/peringatan kuning

**Langkah Eksekusi (Subtasks):**
1. **Tulis docs/PANDUAN_GURU.md dan PANDUAN_SISWA.md**: Gunakan istilah resmi DESIGN §1.3 dan tangkapan layar dari staging.
1. **Tulis docs/PANDUAN_IMPOR_CSV.md**: Contoh baris untuk qa, pairs, groups dan pesan error yang muncul.

**Dependensi:** `TASK-165`, `TASK-115`, `TASK-156`

**Catatan Teknis:**
- Bagian dari Bundel 1 (PRD §17).

---

### TASK-169: Lembar persetujuan pemrosesan data uji coba (UU PDP)

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `documentation` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Finalisasi draf Lampiran C TECH_SPEC menjadi berkas siap cetak 1 halaman (PRD §12.1).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Berkas `docs/LEMBAR_PERSETUJUAN_PILOT.md` memuat tujuan, data yang diproses, siapa yang melihat, peran Pengendali/Pemroses, penyimpanan dan lokasi, hak, dan opsi inisial
- [ ] Placeholder kurung siku (sekolah, kelas, guru, tanggal, lokasi server, kontak) ditandai jelas untuk diisi manual
- [ ] Dokumen menyatakan bukan nasihat hukum dan lokasi data mengikuti keputusan OQ-10

**Langkah Eksekusi (Subtasks):**
1. **Salin dan rapikan Lampiran C**: Pindahkan isi dari TECH_SPEC Lampiran C ke `docs/`; pastikan panjang target 1 halaman.
1. **Sesuaikan dengan keputusan OQ-10**: Isi lokasi server sesuai region Supabase yang terpilih; minta guru/sekolah meninjau.

**Dependensi:** `TASK-1`

**Catatan Teknis:**
- Harus ditandatangani sebelum uji di kelas nyata (PRD §15).

---

### TASK-170: Kerangka QA_PILOT_REPORT.md dengan pemetaan AC ke tes

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `documentation` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Wadah bukti QA: pemetaan AC Must ke tes, hasil perangkat fisik, hasil beban 40 peserta, dan KPI pilot (PRD §17 Bundel 4).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Tabel pemetaan FR Must ke jenis tes, lokasi, dan status disalin dari TECH_SPEC §9.2 dan statusnya diperbarui seiring tes lulus
- [ ] Bagian untuk checklist perangkat fisik (Android RAM <= 4 GB, iPhone Safari, WhatsApp IAB), hasil `join40`, hasil Excel, dan tabel KPI-01 sampai KPI-12 dengan query dari kpi.sql
- [ ] Catatan bahwa ringkasan agregat telemetri harus diekspor sebelum purge 90 hari

**Langkah Eksekusi (Subtasks):**
1. **Tulis QA_PILOT_REPORT.md**: Buat bagian dan tabel kosong; masukkan pemetaan §9.2.
1. **Tautkan sumber data**: Rujuk `supabase/analytics/kpi.sql` dan `scripts/load/join40.mjs` untuk pengisian.

**Dependensi:** `TASK-67`, `TASK-163`

**Catatan Teknis:**
- Dimiliki seluruh tim (TECH_SPEC §10.1).

---

### TASK-171: CHANGELOG.md dan skrip demo/presentasi

- **Penanggung Jawab:** **Fahmi** (Fullstack)
- **Kategori:** `documentation` · **Prioritas:** `LOW` · **Kompleksitas:** `low` · **Estimasi:** `2 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Catatan rilis dan kerangka demo sidang (PRD §17 Bundel 1 butir 13 dan 14).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] `CHANGELOG.md` memuat versi, tanggal, dan perubahan per rilis dengan format konsisten
- [ ] `docs/SKRIP_DEMO.md` memuat urutan demo (guru buat aktivitas → buka sesi → siswa bermain → hasil/ekspor), akun demo (tanpa password), kode sesi demo, dan rencana cadangan (video, dump skema, salinan seed)
- [ ] Skrip demo mencantumkan latihan penuh minimal sekali di production dengan simulasi 40 peserta

**Langkah Eksekusi (Subtasks):**
1. **Tulis CHANGELOG.md**: Gunakan format Keep a Changelog ringkas dalam Bahasa Indonesia.
1. **Tulis SKRIP_DEMO.md**: Urutan langkah, perkiraan waktu, dan rencana cadangan dari checklist TECH_SPEC §11.

**Dependensi:** `TASK-168`

**Catatan Teknis:**
- Tanggal demo bergantung OD-03.

---

### TASK-172: Deploy production: migrasi ke Supabase #2 dan verifikasi kesiapan demo

- **Penanggung Jawab:** **Bagas** (Backend, Database & Repo Owner)
- **Kategori:** `integration` · **Prioritas:** `HIGH` · **Kompleksitas:** `high` · **Estimasi:** `5 Story Points` · **Status:** `backlog`

**Deskripsi:**
> Migration Owner menerapkan migrasi ke production setelah staging lulus dan memverifikasi checklist kesiapan demo (TECH_SPEC §11).

**Kriteria Penerimaan (Acceptance Criteria):**
- [ ] Urutan: staging lulus → dump skema sebagai titik pulih di luar repo → `supabase link` production → `supabase db push` → verifikasi `health_ping` dan satu alur join → baru merge frontend yang membutuhkannya
- [ ] Env production benar (Vercel scope Production menunjuk Supabase production, `VITE_APP_BASE_URL` = `brainwall.vercel.app`) dan Actions variables keep-alive terisi
- [ ] Checklist demo terpenuhi: akun demo dan kode sesi demo, H-1 project aktif dengan kuota < 70%, lembar persetujuan ditandatangani, latihan demo penuh dengan 40 peserta simulasi

**Langkah Eksekusi (Subtasks):**
1. **Dump titik pulih**: `supabase db dump --linked -f backups/schema-<tanggal>.sql` dan simpan di luar repositori (folder backups/ ada di .gitignore).
1. **Dorong migrasi production**: Oleh Nama C: `supabase link --project-ref <ref-production>` lalu `supabase db push`. Tidak menjalankan seed di production.
1. **Verifikasi dan merge frontend**: Panggil health_ping, uji alur join, cek header keamanan, lalu merge ke main untuk auto-deploy Production.
1. **Jalankan checklist demo**: Ikuti checklist TECH_SPEC §11 dan catat hasilnya di QA_PILOT_REPORT.

**Dependensi:** `TASK-1`, `TASK-165`, `TASK-167`, `TASK-169`, `TASK-170`, `TASK-149`, `TASK-158`, `TASK-156`, `TASK-135`

**Catatan Teknis:**
- Hanya Migration Owner yang boleh `db push` ke production; migrasi dibekukan kecuali hotfix setelah titik merge Fitur lengkap.

---
