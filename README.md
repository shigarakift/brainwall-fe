# Brainwall

Platform kuis dan permainan edukasi interaktif untuk guru dan siswa.  
Dibangun sebagai SPA statis (**React + TypeScript + Vite**) yang terhubung langsung ke **Supabase** (PostgreSQL 15+, Auth, Storage) melalui `supabase-js`, dengan seluruh logika server otoritatif berada di **PL/pgSQL `SECURITY DEFINER` RPC** yang dilindungi **Row Level Security (RLS)**.

---

## Prasyarat

- **Node.js `24.x`** (lihat [.nvmrc](.nvmrc), constraint `>=24 <25` di `package.json`)
- **Corepack / pnpm `9.15.9`** (`corepack enable`; repo ini mengunci package manager melalui `only-allow pnpm` — jangan gunakan `npm install` atau `yarn`)
- **Docker** *(opsional untuk pekerjaan UI dengan mock; wajib untuk menjalankan Supabase lokal dan tes database `pgTAP`)*

---

## Setup Lokal Cepat

1. **Install dependencies**
   ```bash
   pnpm install
   ```

2. **Siapkan environment lokal**
   Salin `.env.example` menjadi `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
   Isi variabel di `.env.local`:
   - `VITE_SUPABASE_URL` — URL project Supabase (dev/staging atau lokal)
   - `VITE_SUPABASE_ANON_KEY` — anon/public key Supabase
   - `VITE_APP_BASE_URL` — default `http://localhost:5173`
   - `VITE_USE_MOCK` — set `true` jika ingin mengerjakan UI dengan data mock tanpa koneksi Supabase

3. **Jalankan dev server**
   ```bash
   pnpm dev
   ```

---

## Database Lokal & Testing (`supabase/`)

Untuk mengerjakan atau menguji migrasi, RLS, dan RPC secara lokal (memerlukan Docker berjalan):

```bash
# Menyalakan instance Supabase lokal & menerapkan semua migrasi
pnpm exec supabase start

# Reset database lokal dan jalankan seed akun/data demo dari supabase/seed.sql
pnpm exec supabase db reset

# Menjalankan seluruh unit test pgTAP di supabase/tests/
pnpm run test:db

# Menghentikan instance Supabase lokal
pnpm exec supabase stop
```

> **Catatan Mock UI tanpa Supabase:** Untuk mengembangkan komponen antarmuka tanpa menyalakan Docker/Supabase, aktifkan `VITE_USE_MOCK=true` di `.env.local` lalu jalankan `pnpm dev`. Data mock tidak boleh dipakai sebagai pengganti uji RLS/RPC server.

---

## Daftar Perintah

| Perintah | Fungsi |
| :--- | :--- |
| `pnpm dev` | Menjalankan Vite dev server |
| `pnpm build` | Type-check (`tsc -b`) dan build production |
| `pnpm preview` | Menjalankan preview hasil build lokal |
| `pnpm typecheck` | Mengecek tipe TypeScript tanpa menghasilkan output build |
| `pnpm lint` | Menjalankan ESLint |
| `pnpm format` | Memformat kode dengan Prettier |
| `pnpm format:check` | Mengecek format kode tanpa mengubah file |
| `pnpm test` | Menjalankan unit test frontend (Vitest) |
| `pnpm test:watch` | Menjalankan Vitest dalam mode watch |
| `pnpm test:db` | Menjalankan pgTAP database tests |
| `pnpm e2e` | Menjalankan end-to-end tests (Playwright) |

---

## Struktur Proyek

```text
brainwall/
├── .github/workflows/     # CI GitHub Actions (pgTAP DB tests, dll.)
├── public/                # Aset publik statis
├── src/                   # Kode aplikasi frontend (React + TypeScript)
├── supabase/
│   ├── config.toml        # Konfigurasi Supabase CLI lokal
│   ├── migrations/        # SQL migrations (tabel, RLS, fungsi internal, RPC)
│   ├── rollback/          # Script rollback per migrasi
│   ├── tests/             # Test suite pgTAP
│   └── seed.sql           # Data seed lokal
├── docs/                  # Dokumen PRD, DESIGN, TECH_SPEC, dan panduan
├── .env.example           # Template environment variables
└── package.json
```

### Dokumen Acuan
- [PRD (Product Requirements Document)](docs/PRD.md)
- [TECH_SPEC (Spesifikasi Teknis & Arsitektur)](docs/TECH_SPEC.md)
- [Panduan Pengguna Guru](docs/PANDUAN_GURU.md)
- [Panduan Pengguna Siswa](docs/PANDUAN_SISWA.md)
- [Panduan Impor CSV](docs/PANDUAN_IMPOR_CSV.md)
- [Kerangka QA & Pilot Report](docs/QA_PILOT_REPORT.md)
- [Skrip Demo Sidang](docs/SKRIP_DEMO.md)
- [Changelog](CHANGELOG.md)

---

## Aturan Kerja Tim & Keamanan Repo

1. **Jangan pernah commit `.env.local`, dump database, atau kunci rahasia**  
   Repositori ini bersifat **Public**. Hanya `VITE_SUPABASE_ANON_KEY` yang boleh dipakai di klien. **Dilarang keras** melakukan commit file `.env.local`, dump SQL (`backups/*.sql`), `SUPABASE_SERVICE_ROLE_KEY`, token privat, atau kata sandi di kode frontend, `.env.example`, log, maupun riwayat Git.
2. **Jangan copy-paste menimpa root folder proyek**  
   Selalu kerjakan perubahan di dalam branch Git yang sudah sinkron. Menimpa folder root secara manual berisiko menghapus folder `supabase/`, `.github/`, dan konfigurasi linter/formatter tim.
3. **Aturan migrasi database (`supabase/migrations/`)**  
   - Jangan mengubah file migrasi lama yang sudah masuk ke branch utama atau sudah diterapkan ke server; selalu buat file migrasi baru untuk revisi.
   - Setiap perubahan di `supabase/` wajib lolos `pnpm run test:db` dan di-review PIC Backend/DB sebelum di-merge.
4. **Jangan commit file biner desain mentah atau cache build**  
   File seperti `*.figcraft`, `*.psd`, `*.tsbuildinfo`, dan hasil test/coverage sudah diabaikan di `.gitignore` — jangan dipaksa masuk dengan `git add -f`.
5. **Checklist wajib sebelum membuka Pull Request**  
   - Sudah sinkron dengan branch target terbaru.
   - `pnpm typecheck`, `pnpm lint`, dan `pnpm build` lolos tanpa error.
   - `pnpm run test:db` lolos jika ada perubahan pada folder `supabase/`.

---

## Alur Git & Branching Tim

### Branch Utama (Terkunci — Dilarang Push Langsung)

- **`main`** — Khusus kode **production / siap server**. Hanya menerima Pull Request dari `development` (atau `hotfix/*` saat darurat).
- **`development`** — Branch **integrasi / staging** tempat menggabungkan seluruh pekerjaan tim sebelum naik ke `main`.

Keduanya dilindungi **Branch Protection**: wajib lewat Pull Request, minimal **1 approval** (bukan pembuat PR), persetujuan **Code Owners** (`.github/CODEOWNERS`), serta lolos kedua CI (**Lint, Typecheck & Build** dan **pgTAP Database Tests**).

### Konvensi Penamaan Branch Kerja

Setiap tugas/fitur dikerjakan di **branch sementara** yang dibuat dari `development` terbaru dan **otomatis terhapus** setelah di-merge:

| Pola | Kegunaan | Contoh |
| :--- | :--- | :--- |
| `feat/<area>-<deskripsi>` | Fitur baru (`fe`, `db`, `rpc`, `e2e`) | `feat/fe-quiz-page`, `feat/db-leaderboard-rpc` |
| `fix/<area>-<deskripsi>` | Perbaikan bug | `fix/fe-login-redirect`, `fix/db-scoring-rls` |
| `chore/<deskripsi>` | Konfigurasi, dependency, tooling, CI | `chore/ci-cache-tuning` |
| `docs/<deskripsi>` | Perubahan dokumentasi | `docs/git-workflow-rules` |
| `hotfix/<deskripsi>` | Perbaikan darurat langsung dari `main` | `hotfix/rpc-join-session` |

### Alur Kerja Harian

```bash
# 1. Selalu mulai dari branch development terbaru
git checkout development
git pull origin development

# 2. Buat branch baru untuk 1 task/fitur
git checkout -b feat/fe-nama-fitur

# 3. Kerjakan perubahan lalu commit (Conventional Commits)
git add <file-yang-diubah>
git commit -m "feat(fe): add quiz result summary card"

# 4. Pastikan build & check lokal lolos sebelum push
pnpm run lint
pnpm run typecheck
pnpm run build
# (Jika menyentuh folder supabase/, wajib jalankan: pnpm run test:db)

# 5. Push branch fitur lalu buka Pull Request ke `development` di GitHub
git push -u origin feat/fe-nama-fitur
```

### Aturan Merge Pull Request

- **Branch fitur → `development`**: gunakan **Squash and merge** agar histori `development` rapi per fitur (branch fitur otomatis terhapus setelah merge).
- **`development` → `main` (rilis)**: gunakan **Create a merge commit** *(jangan squash)* agar histori sinkronisasi `development` dan `main` tidak memicu konflik berulang.

### Pembagian Area Review (`.github/CODEOWNERS`)

- **Backend, Database & CI/Config** (`/supabase/`, `/.github/`, config root): **Bagas (`@shigarakift`)**
- **Frontend & UI/UX** (`/src/components/`, `/src/pages/`, `/src/features/`, `/src/styles/`, `/src/games/`, `design.md`): **Padli (`@IamFyhys`)**
- **Full-stack & Integrasi** (`/src/lib/`, `/src/games/whackamole/`, `/e2e/`, `/scripts/`, `vercel.json`, `PRD.md`): **Fahmi (`@digitaldeveloperinfo`)**
- **Kontrak RPC & `TECH_SPEC.md`**: **Bagas & Fahmi**

