# Tech Spec: Brainwall

| | |
| :--- | :--- |
| **Status** | Draft |
| **Versi** | v0.1 |
| **Pemilik dokumen** | Full-stack (integrator), pemegang kontrak RPC. Backend memegang DDL, RLS, dan migrasi. |
| **Reviewer** | Frontend + UI/UX; Backend |
| **Terakhir diperbarui** | 2026-10-21 |
| **Dokumen terkait** | [PRD.md](.agent/prd/PRD.md) v2.0 · [DESIGN.md](docs/DESIGN.md) v3.0.0 · Backlog: belum dibuat (`tasks.json` dibuat setelah dokumen ini Approved, lihat PRD §18.1 Gate 5) |

> **Konvensi dokumen**
> - Rujukan ke PRD memakai ID (`FR-…`, `NFR-…`, `KPI-…`, `OD-…`); isi PRD tidak disalin. Untuk aturan bisnis, PRD yang berlaku. Untuk hal teknis, dokumen ini yang berlaku sampai PRD/DESIGN direvisi.
> - Bagian yang berbeda dari PRD atau DESIGN ditandai **Δ** dan dicatat di Bagian 13 (pertanyaan terbuka) atau Bagian 14 (keputusan).
> - Tidak ada nilai rahasia di dokumen ini, hanya **nama** variabel.
> - Kepemilikan (siapa memegang apa) hanya ditulis di Bagian 10.2 agar tidak ada tiga versi yang saling bertentangan.
> - **Usulan** = belum disetujui tim. Tanggal berformat YYYY-MM-DD, zona WIB kecuali ditulis UTC.

---

## 1. Ringkasan & Konteks

**Tujuan teknis:** Brainwall dibangun sebagai SPA React statis di Vercel Hobby yang berbicara langsung ke Supabase (PostgreSQL 15+, Auth, Storage) lewat `supabase-js`. Seluruh logika server (join sesi, penilaian, leaderboard, integritas, retensi) berupa fungsi PL/pgSQL `SECURITY DEFINER` (RPC) yang dilindungi RLS. Tidak ada backend terpisah, Redis, WebSocket, maupun Edge Function di jalur kritis (PRD §10, `OD-07`). Alasannya: biaya Rp0 tanpa kartu kredit, 40 siswa dalam satu IP Wi-Fi sekolah, dan kuota layanan gratis yang ketat.

**Lingkup (sesuai PRD, Must):**
- M1 Autentikasi & token tamu: `FR-AUTH-01` s/d `04`
- M2 Aktivitas & snapshot imutabel: `FR-ACT-01`, `02`, `03`, `05`
- M3 Impor teks/CSV: `FR-IMP-01` s/d `06`
- M4 Empat game + mesin bersama: `FR-GAME-00` s/d `05`, `08`
- M5 Sesi & state machine: `FR-SES-01` s/d `04`, `06` s/d `08`
- M6 Identitas & privasi: `FR-ID-01`, `02`, `03`, `05`, `06`
- M7 Skor, leaderboard, ekspor: `FR-SCO-01` s/d `05`, `08`
- M8 Mode Integritas: `FR-INT-01`, `02`, `04`, `05`, `06`, `07`
- Keamanan & privasi: `FR-SEC-01` s/d `09`; non-fungsional: `NFR-01` s/d `10`
- Should dikerjakan setelah seluruh Must stabil (daftar di PRD §6). Could hanya disiapkan di skema (Bagian 3.5).

**Di luar lingkup (Non-goals):**
- Backend Go/REST, Redis, WebSocket/Realtime, Edge Function di jalur kritis (`OD-07`).
- Supabase Anonymous Sign-In untuk siswa tamu (diganti Custom Participant Token, `FR-AUTH-04`).
- Aplikasi native, scraper/impor dari URL Wordwall, galeri publik lintas guru, antarmuka admin.
- Multi-region, full-text search (pencarian aktivitas memakai `ILIKE`), mode gelap (token ada di DESIGN, tidak di MVP).

**Asumsi & batasan:**
- Tim 3 orang, 5 minggu (20 Okt – 23 Nov 2026), jadwal mingguan mengikuti PRD §18.2.
- Supabase Free: 2 project, 500 MB database per project, 5 GB egress per bulan, 50.000 MAU, project di-pause setelah 7 hari tanpa aktivitas API. Angka ini dicek ulang Oktober 2026; verifikasi lagi di dashboard sebelum pilot.
- Vercel Hobby; repositori GitHub **Public** sejak hari 1 (`OD-01`), sehingga hanya kunci publik (`VITE_SUPABASE_ANON_KEY`) yang boleh ada di klien.
- Perangkat acuan: Android RAM ≤ 4 GB, viewport 360 px, Chrome terbaru; iPhone dengan Safari terbaru; tautan sering dibuka dari WhatsApp In-App Browser (IAB).
- Lembar persetujuan pilot (UU PDP) ditandatangani sekolah sebelum uji di kelas nyata (PRD §12.1, §15).

---

## 2. System Design

### 2.1 Diagram Arsitektur

```mermaid
flowchart LR
  U["Guru / Siswa (browser HP atau laptop)"]
  V["Vercel Hobby: SPA statis React"]
  API["Supabase API: PostgREST dan Auth"]
  ST["Supabase Storage: gambar WebP"]
  PG[("PostgreSQL 15+: RLS, RPC SECURITY DEFINER, pg_cron")]
  GH["GitHub Actions: CI dan keep-alive"]
  U -->|"HTML, JS, CSS"| V
  U -->|"supabase-js: rpc dan auth"| API
  U -->|"gambar soal"| ST
  API --> PG
  ST --- PG
  GH -->|"health_ping tiap 3 hari"| API
```

### 2.2 Komponen & Tanggung Jawab

| Komponen | Tanggung jawab | Teknologi | Rujukan |
| --- | --- | --- | --- |
| SPA Frontend | UI, routing, state, mesin game di klien, deteksi integritas, parser/ekspor CSV, kompresi gambar, QR | React 18+, TypeScript, Vite, Tailwind, shadcn/ui | Bagian 6, DESIGN |
| Lapisan RPC | Join, penilaian otoritatif, leaderboard, state machine sesi, rate limit, idempotensi, retensi | PL/pgSQL `SECURITY DEFINER` | Bagian 4, 5 |
| RLS & grants | Akses langsung tabel untuk guru; `anon` tidak punya akses tabel | PostgreSQL RLS | Bagian 3.6 |
| Supabase Auth | Akun guru dan siswa akun (email + password), reset password | Supabase Auth | Bagian 7.1 |
| Supabase Storage | Gambar soal (WebP ≤ 80 KB) | Bucket `activity-images` | Bagian 5.3 |
| Penjadwal | Sweeper sesi, retensi 90 hari, bersih-bersih; keep-alive eksternal | `pg_cron`, GitHub Actions | Bagian 5.3, 11 |
| Migrasi | Skema versi-terkontrol dan skrip rollback | Supabase CLI, folder `supabase/` | Bagian 3.4 |

### 2.3 Alur Data Utama

**Alur A — Siswa tamu bergabung dan bermain Kuis (`FR-AUTH-04`, `FR-SES-03`, `FR-GAME-01`, `FR-SCO-01`)**

```mermaid
sequenceDiagram
  participant S as Siswa
  participant R as RPC Postgres
  S->>R: get_session_public(kode)
  R-->>S: status, game_type, pengaturan publik
  S->>R: join_session(kode, nama_asli, nickname, device_id, consent)
  R-->>S: participant_token (sekali), participant_id, nickname_final
  S->>R: start_attempt(token)
  R-->>S: attempt_id, soal 1 tanpa kunci jawaban
  loop setiap soal
    S->>R: submit_answer(token, item, pilihan, idempotency_key, events)
    R-->>S: benar/salah, poin, soal berikutnya
  end
  S->>R: get_leaderboard(session_id, token)
  R-->>S: peringkat (nickname saja)
```

**Alur B — Game selain Kuis (Matching, Group Sort, Whack-a-Mole)**
1. `start_attempt` mengembalikan seluruh konten sesuai matriks payload (Bagian 4.4) dan membuat `attempts.started_at` di server.
2. Klien memainkan game sepenuhnya lokal (50 fps), mencatat log aksi dengan waktu relatif (`performance.now()` terhadap awal attempt).
3. `submit_attempt` mengirim log + `idempotency_key` + buffer integritas. Server memutar ulang log terhadap `content_snapshot`, menghitung skor, memberi `verification_level = verified_partial`, dan mencatat flag.

**Alur C — Guru membuka sesi dan mengekspor nilai (`FR-SES-01`, `FR-SCO-04`, `FR-SCO-05`)**
1. Guru menyimpan aktivitas langsung ke tabel `activities` (dibatasi RLS), lalu `create_session` menyalin konten dan pengaturan ke `sessions.content_snapshot`.
2. Guru memantau hasil lewat `get_session_results` (polling tiap 10 detik saat tab terlihat).
3. Ekspor CSV dibuat **di klien** dari hasil RPC (BOM, `;`, sanitasi formula; lihat 6.6).

### 2.4 Keputusan Tech Stack

| Lapisan | Pilihan | Alasan | Opsi lain yang dipertimbangkan | Sumber |
| --- | --- | --- | --- | --- |
| Frontend | React 18+, TypeScript, Vite SPA | Statis, bundle awal ≤ 180 KB gzip, tanpa server render | Next.js (disebut di DESIGN §10) ditolak: tidak ada kebutuhan SSR, menambah beban build/fungsi di Hobby. Lihat `KEP-02`, `OQ-01` | PRD §10.2 |
| Routing | React Router (mode library) + rewrite SPA di `vercel.json` | Ringan, pola umum untuk SPA | TanStack Router | Usulan |
| State server | TanStack Query untuk data guru (daftar, hasil); wrapper `rpc()` sendiri untuk submit game | Cache dan polling siap pakai; submit game butuh antrean idempoten dengan backoff 1/2/4 detik (`NFR-04`) | Redux Toolkit Query | Usulan |
| Styling | Tailwind CSS 3.4 + shadcn/ui, token dari `src/styles/tokens.css` | DESIGN §2.9 sudah menulis `tailwind.config.ts` | Tailwind 4 (konfigurasi CSS-first) | PRD §10.2, DESIGN |
| Font | Nunito dan Inter, **self-host** lewat paket `@fontsource-variable/*` (subset latin) | Menjaga LCP join ≤ 3,0 detik, tanpa request ke pihak ketiga; **Δ** menggantikan `next/font/google` di DESIGN §2.3 | Google Fonts | Usulan |
| Animasi | Motion for React + CSS transform | Sesuai PRD; objek Whack-a-Mole memakai `transform: translate3d` | GSAP (dihapus) | PRD §10.2 |
| Validasi | Zod (skema konten, pengaturan, envelope RPC, baris impor) | Satu sumber skema untuk klien dan mock | Yup | PRD §10.2 |
| Backend | PostgreSQL RPC (`PL/pgSQL`) + RLS | Tanpa cold start, tanpa kuota Edge Function | Edge Function, Go | PRD `OD-07` |
| Database | Supabase PostgreSQL 15+, region Singapura (tentatif, `OQ-10`) | Latensi lebih rendah dari Indonesia dibanding region AS/Eropa | Region lain | Usulan |
| Autentikasi | Supabase Auth (guru, siswa akun); Custom Participant Token (siswa tamu) | Menghindari batas 30 req/jam/IP | Anonymous Sign-In | PRD `FR-AUTH-04` |
| Penjadwal | `pg_cron` (pembersihan, sweeper) + GitHub Actions (keep-alive) | `pg_cron` ikut berhenti saat project di-pause, jadi tidak bisa jadi satu-satunya keep-alive | Layanan cron pihak ketiga | PRD §10.4, `KEP-10` |
| Hosting | Vercel Hobby + GitHub Public | `OD-01` | Netlify, Cloudflare Pages | PRD §10.2 |
| Pengujian | Vitest, pgTAP (`supabase test db`), Playwright, skrip beban 40 peserta | Rumus skor dan RLS paling andal diuji di database | Hanya E2E | PRD §10.2 + usulan pgTAP |
| Toolchain lokal | Node.js **24 LTS**, pnpm, Supabase CLI | Node 20 sudah EOL sejak 30 Apr 2026; **Δ** menggantikan contoh di template | Node 22 (maintenance sampai 30 Apr 2027) | Usulan |

Keputusan penting dicatat di **Bagian 14**. Perbedaan terhadap PRD/DESIGN dijelaskan di sana dan di Bagian 13.

### 2.5 Environment & Infrastruktur

| Environment | Tujuan | URL / Lokasi | Database | Cara deploy |
| --- | --- | --- | --- | --- |
| Local | Pengembangan | `localhost:5173` (Vite), Supabase lokal via Docker | Supabase CLI lokal (`supabase start`) | Manual |
| Staging | QA, uji integrasi, uji beban | Vercel Preview per PR + domain staging | Supabase project #1 (`dev/staging`) | FE otomatis per PR; DB lewat `supabase db push` oleh Migration Owner |
| Production | Pilot kelas dan demo | `brainwall.vercel.app` (`VITE_APP_BASE_URL`) | Supabase project #2 (`production`) | FE otomatis dari `main`; DB manual oleh Migration Owner setelah staging lulus |

* **Standar toolchain lokal:** Node.js 24.x LTS (dikunci di `.nvmrc` dan `engines`), pnpm dikunci lewat `packageManager` + Corepack; dilarang mencampur `npm`/`yarn`. Versi Supabase CLI dikunci di `devDependencies`.
* **CI/CD (GitHub Actions) pada setiap PR:** install → lint → `tsc --noEmit` → Vitest → build → cek ukuran bundle awal ≤ 180 KB gzip → pindai `dist/` untuk string `service_role` → cek tidak ada hex/px liar di luar `tokens.css` dan tidak ada kata "EduPlay" (DESIGN Lampiran B) → `supabase start` + `supabase test db` (pgTAP) → `pnpm audit` (gagal pada severity high). Playwright smoke test pada PR; suite penuh sebelum rilis.
* **Variabel environment (nama saja):** `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_APP_BASE_URL`, `VITE_USE_MOCK`. Khusus workflow keep-alive: `SUPABASE_URL`, `SUPABASE_ANON_KEY` (Actions variables). `SUPABASE_SERVICE_ROLE_KEY` tidak dipakai di mana pun (`FR-SEC-02`).
* **Pengelolaan secret:** `.env.local` di `.gitignore`; `.env.example` hanya placeholder; Vercel: scope *Preview* → Supabase staging, *Production* → Supabase production; GitHub Secret Scanning dan push protection aktif. Password database dan access token Supabase CLI hanya ada di mesin Migration Owner.
* **Konfigurasi project Supabase (staging dan production, diverifikasi di Minggu 1):**
  * Anonymous sign-ins: **OFF**. Panjang password minimum: **8** (default Supabase lebih pendek; `FR-AUTH-05`).
  * Ekstensi: `pgcrypto`, `pg_cron`. Skema `app_internal` tidak masuk daftar *Exposed schemas* PostgREST.
  * Bucket `activity-images`: publik-baca; batas file 200 KB; MIME `image/webp`, `image/jpeg`, `image/png` saja.
  * Konfirmasi email dan SMTP: lihat `OQ-09`.

### 2.6 Requirement Non-Fungsional

| Aspek | Target | Cara mengukur |
| --- | --- | --- |
| LCP halaman gabung (`NFR-02`, `KPI-04`) | P75 ≤ 3,0 detik di 4G, perangkat acuan | Lighthouse CI (mobile, throttled) + event `web_vital_lcp` saat pilot |
| Frame interval Whack-a-Mole (`KPI-05`) | P95 ≤ 22 ms | Event `frame_sample` + uji fisik Android RAM ≤ 4 GB |
| Ukuran bundle awal (`NFR-02`) | ≤ 180 KB gzip, game di-code-split per modul | Pemeriksaan ukuran di CI |
| Latensi RPC (`NFR-03`) | P95 `join_session` dan `submit_answer` ≤ 800 ms pada 40 peserta dari 1 IP, 0 error 5xx | Skrip beban 40 klien terhadap staging, dijalankan Minggu 2 dan Minggu 5 |
| Beban bersamaan (`KPI-06`) | ≥ 40 peserta join dan submit bersamaan tanpa 429/5xx | Skrip beban yang sama |
| Ketersediaan (`NFR-05`) | Best effort; pemulihan project ter-pause < 5 menit | Keep-alive GitHub Actions + cek H-1 sebelum demo |
| Backup (`NFR-10`) | `pg_dump` sebelum dan sesudah pilot, uji restore sekali | Runbook Bagian 11 |
| Ukuran database (`KPI-07`) | < 70% dari 500 MB | Perkiraan kasar: ±0,3 MB per sesi (40 peserta × 10 soal), jadi ±1.000 sesi baru mencapai 70%; pantau di dashboard saat pilot |
| Egress (`KPI-07`) | < 70% dari 5 GB per bulan | Perkiraan kasar: 40 × 10 gambar × 80 KB ≈ 32 MB per sesi bergambar, jadi ≈ 100 sesi bergambar per bulan mencapai 70%; polling dibatasi (4.1) |

---

## 3. Data

### 3.1 ERD

```mermaid
erDiagram
  PROFILES ||--o{ ACTIVITIES : membuat
  ACTIVITIES ||--o{ ASSETS : memiliki
  ACTIVITIES ||--o{ SESSIONS : dibuka_menjadi
  PROFILES ||--o{ SESSIONS : memiliki
  SESSIONS ||--o{ PARTICIPANTS : diikuti
  PARTICIPANTS ||--|| PARTICIPANT_IDENTITIES : identitas_privat
  PARTICIPANTS ||--o{ ATTEMPTS : bermain
  SESSIONS ||--o{ ATTEMPTS : mencakup
  ATTEMPTS ||--o{ ATTEMPT_ANSWERS : berisi
  ATTEMPTS ||--o{ INTEGRITY_EVENTS : mencatat
  PARTICIPANTS ||--o{ IDEMPOTENCY_KEYS : memiliki
  SESSIONS ||--o{ ANALYTICS_EVENTS : menghasilkan
  SESSIONS ||--o{ AUDIT_LOGS : tercatat
```

### 3.2 Kamus Data

Katalog kolom per tabel ada di PRD §9.1 dan tidak disalin. Tabel di bawah menunjukkan **di mana DDL otoritatif** tiap tabel dan perbedaannya (**Δ**). PRD §9.2 disebut "siap migrasi" tetapi tidak memuat `CREATE TABLE` untuk `profiles`, `activities`, `assets`, `sessions`, `attempts`, dan `integrity_events` (hanya `ALTER`), serta `attempt_answers` merujuk ke `attempts` yang belum didefinisikan; kekurangan itu dilengkapi di sini (`OQ-12`).

| Tabel | DDL otoritatif | Catatan |
| --- | --- | --- |
| `profiles` | Bagian ini (M0001) | Trigger `handle_new_user` membuat baris saat `auth.users` bertambah; `role` hanya boleh `guru` atau `siswa` dari metadata pendaftaran (nilai lain menjadi `siswa`); `admin` hanya lewat dashboard |
| `activities` | Bagian ini (M0001) | PRD §9.1 + `created_at`, `updated_at`; trigger `validate_activity_ready` memeriksa jumlah item minimum saat `status` menjadi `siap` |
| `assets` | Bagian ini (M0001) | Batas 200 KB dan MIME di `CHECK`; maksimal 20 gambar per aktivitas ditegakkan di kebijakan Storage |
| `sessions` | Bagian ini (M0001) | `game_type` memakai slug `quiz`, `matching`, `groupsort`, `whackamole` (sama dengan nama folder `src/games/*`, `NFR-08`); tambah `ended_at` |
| `participants` | PRD §9.2 | **Δ** indeks unik `(session_id, lower(nickname))` dan indeks unik `participant_token_hash` |
| `participant_identities` | PRD §9.2 | Apa adanya |
| `attempts` | Bagian ini (M0003) | PRD §9.1 + `attempt_no`, `state`, `accuracy_percent` (`OQ-02`), `archived_at` |
| `attempt_answers` | PRD §9.2 | **Δ** unik `(attempt_id, item_ref)` |
| `integrity_events` | Bagian ini (M0003) | `occurred_at` = waktu server menerima; waktu relatif dari klien disimpan di `metadata` |
| `audit_logs` | PRD §9.2 | **Δ** kolom `session_id` (cascade) agar `nama_asli` di `payload_before/after` ikut terhapus saat retensi |
| `idempotency_keys` | Bagian ini (M0004) | **Δ** PK komposit `(participant_id, key)` menggantikan PK `key` tunggal di PRD, supaya satu peserta tidak bisa memicu konflik dengan key peserta lain |
| `analytics_events` | PRD §9.2 | Apa adanya; penulisan hanya lewat RPC dengan allowlist nama event dan batas ukuran metadata |
| `rate_limits` | Bagian ini (M0004), baru | Penghitung jendela per menit untuk `FR-SEC-04` |

**DDL pelengkap dan Δ** (urutan eksekusi mengikuti Bagian 3.4; pernyataan `ALTER ... ADD COLUMN IF NOT EXISTS` di PRD §9.2 menjadi no-op karena kolomnya sudah ada):

```sql
-- M0001 — fondasi
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;
CREATE SCHEMA IF NOT EXISTS app_internal;   -- helper; TIDAK diekspos PostgREST

CREATE TABLE public.profiles (
  id         UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nama       VARCHAR(80) NOT NULL DEFAULT '',
  role       TEXT NOT NULL DEFAULT 'siswa' CHECK (role IN ('guru','siswa','admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  judul VARCHAR(120) NOT NULL CHECK (char_length(judul) >= 3),
  deskripsi VARCHAR(500),
  jenis_konten TEXT NOT NULL CHECK (jenis_konten IN ('qa','pairs','groups')),
  konten JSONB NOT NULL DEFAULT '[]',
  pengaturan JSONB NOT NULL DEFAULT '{}',
  content_schema_version SMALLINT NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','siap')),
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  activity_id UUID NOT NULL REFERENCES public.activities(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL UNIQUE,
  ukuran_bytes INT NOT NULL CHECK (ukuran_bytes BETWEEN 1 AND 204800),
  mime_type TEXT NOT NULL CHECK (mime_type IN ('image/webp','image/jpeg','image/png'))
);

CREATE TABLE public.sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  activity_id UUID NOT NULL REFERENCES public.activities(id) ON DELETE CASCADE,
  teacher_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  kode CHAR(6) NOT NULL CHECK (kode ~ '^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}$'),
  game_type TEXT NOT NULL CHECK (game_type IN ('quiz','matching','groupsort','whackamole')),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','closed','ended')),
  integrity_level TEXT NOT NULL DEFAULT 'standar' CHECK (integrity_level IN ('off','standar','ketat')),
  pengaturan JSONB NOT NULL DEFAULT '{}',
  content_snapshot JSONB NOT NULL,
  content_schema_version SMALLINT NOT NULL DEFAULT 1,
  opened_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  closed_at TIMESTAMPTZ, ended_at TIMESTAMPTZ, expires_at TIMESTAMPTZ
);
CREATE UNIQUE INDEX ux_sessions_kode_aktif ON public.sessions(kode) WHERE status <> 'ended';

-- M0002 — setelah DDL PRD §9.2 (participants, participant_identities)
CREATE UNIQUE INDEX ux_participants_nickname ON public.participants(session_id, lower(nickname));
CREATE UNIQUE INDEX ux_participants_token    ON public.participants(participant_token_hash);

-- M0003 — attempts dan turunannya
CREATE TABLE public.attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id UUID NOT NULL REFERENCES public.participants(id) ON DELETE CASCADE,
  session_id UUID NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
  attempt_no SMALLINT NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'in_progress'
    CHECK (status IN ('in_progress','submitted','auto_submitted','abandoned','expired')),
  skor_mentah INT NOT NULL DEFAULT 0,
  max_score INT NOT NULL CHECK (max_score > 0),
  score_percent NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (score_percent BETWEEN 0 AND 100),
  accuracy_percent NUMERIC(5,2) CHECK (accuracy_percent BETWEEN 0 AND 100),  -- OQ-02
  duration_ms INT,
  verification_level TEXT NOT NULL CHECK (verification_level IN ('verified_full','verified_partial')),
  penalty_weight_total INT NOT NULL DEFAULT 0,
  state JSONB NOT NULL DEFAULT '{}',   -- urutan item/opsi (seed acak), indeks soal aktif
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  finished_at TIMESTAMPTZ,
  archived_at TIMESTAMPTZ,             -- FR-SCO-07 (Should)
  UNIQUE (participant_id, attempt_no)
);
CREATE INDEX ix_attempts_session_status ON public.attempts(session_id, status);
CREATE UNIQUE INDEX ux_attempt_answers_item ON public.attempt_answers(attempt_id, item_ref);

CREATE TABLE public.integrity_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id UUID NOT NULL REFERENCES public.attempts(id) ON DELETE CASCADE,
  jenis TEXT NOT NULL,
  kategori TEXT NOT NULL CHECK (kategori IN ('keras','lunak','info')),
  bobot SMALLINT NOT NULL CHECK (bobot BETWEEN 0 AND 2),
  metadata JSONB NOT NULL DEFAULT '{}',
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ix_integrity_attempt ON public.integrity_events(attempt_id);

-- M0004 — tabel pendukung (audit_logs dan analytics_events: DDL PRD §9.2, dengan Δ berikut)
ALTER TABLE public.audit_logs
  ADD COLUMN session_id UUID REFERENCES public.sessions(id) ON DELETE CASCADE;

CREATE TABLE public.idempotency_keys (       -- menggantikan DDL PRD §9.2
  participant_id UUID NOT NULL REFERENCES public.participants(id) ON DELETE CASCADE,
  key UUID NOT NULL,
  rpc_name TEXT NOT NULL,
  response JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '24 hours'),
  PRIMARY KEY (participant_id, key)
);
CREATE INDEX ix_idem_expires ON public.idempotency_keys(expires_at);

CREATE UNLOGGED TABLE public.rate_limits (
  scope TEXT NOT NULL,            -- 'join', 'join_total', 'answer'
  bucket_key TEXT NOT NULL,
  window_start TIMESTAMPTZ NOT NULL,
  hits INT NOT NULL DEFAULT 1,
  PRIMARY KEY (scope, bucket_key, window_start)
);
```

**Skema JSONB `pengaturan`** (aktivitas dan sesi; satu skema Zod `SessionSettings` di klien, divalidasi ulang oleh `create_session`; nilai di `sessions.pengaturan` selalu hasil gabungan akhir, `FR-GAME-05`):

| Kunci | Tipe | Default | Berlaku untuk |
| --- | --- | --- | --- |
| `timer_detik` | `10`, `20`, `30`, `60`, atau `null` | `null` | Kuis |
| `acak_soal`, `acak_opsi` | boolean | `false` | Kuis, Group Sort |
| `jumlah_nyawa` | 1–5 | `3` | Whack-a-Mole |
| `ronde_detik`, `mole_ms`, `spawn_ms` | 30–120, 800–3000, 500–2000 | `60`, `1500`, `900` | Whack-a-Mole |
| `cek_instan` | boolean | `false` | Group Sort |
| `izinkan_main_ulang` | boolean | `false` | Semua (`FR-ID-06`) |
| `wajib_nama_asli` | boolean | `true` | Semua (`OD-05`) |

Struktur `konten` per jenis (`qa`, `pairs`, `groups`) mengikuti tabel PRD §7 (M3); divalidasi oleh skema Zod di klien **dan** fungsi `app_internal.validate_content(jenis, konten)` di server.

### 3.3 Constraint & Index

* `ux_sessions_kode_aktif`: kode unik hanya untuk sesi yang belum `ended` (`FR-SES-02`); melayani lookup `join_session` dan `get_session_public`.
* `ux_participants_token`: lookup token peserta di setiap RPC siswa (hash SHA-256, bukan token mentah).
* `ux_participants_nickname`: mencegah nickname kembar tanpa membedakan huruf besar/kecil; penambahan sufiks `#N` memakai kunci advisory per sesi supaya 40 join serentak dengan nickname sama tidak saling gagal.
* `UNIQUE (participant_id, attempt_no)`: dasar aturan percobaan (`FR-ID-06`); `ux_attempt_answers_item`: satu baris jawaban per soal per attempt.
* Index tambahan: `activities(teacher_id, updated_at DESC) WHERE deleted_at IS NULL` (daftar aktivitas guru); `sessions(teacher_id, opened_at DESC)`; `attempts(session_id, status)` (leaderboard dan hasil); `analytics_events(event_name, ts_server)` dan `(session_id)`.
* Cascade: hapus `sessions` menghapus `participants`, `participant_identities`, `attempts`, `attempt_answers`, `integrity_events`, `audit_logs`, `analytics_events` terkait (inilah mekanisme retensi `FR-SEC-06`). `participants.user_id` memakai `SET NULL`. Aktivitas tidak pernah dihapus fisik (soft delete), kecuali akun guru dihapus.

### 3.4 Migrasi & Data Seed

* **Alat:** Supabase CLI. Berkas di `supabase/migrations/` berprefiks timestamp; urutan logis di tabel berikut. Skrip rollback manual di `supabase/rollback/<prefix>_<nama>.down.sql` (Supabase CLI tidak punya *down* bawaan; `NFR-10`).

| Urutan | Nama | Isi |
| --- | --- | --- |
| 1 | `foundation` | Ekstensi, skema `app_internal`, `profiles` (+ trigger), `activities`, `assets`, `sessions`, indeks |
| 2 | `participants` | DDL PRD §9.2 untuk `participants`, `participant_identities` + indeks Δ |
| 3 | `attempts` | `attempts`, `attempt_answers`, `integrity_events` |
| 4 | `support_tables` | `audit_logs`, `idempotency_keys`, `analytics_events`, `rate_limits` |
| 5 | `rls_grants` | RLS aktif di semua tabel, kebijakan, `REVOKE`/`GRANT`, kebijakan Storage |
| 6 | `fn_internal` | Fungsi `app_internal.*` (hash token, rate limit, skor per game, status efektif sesi, finalisasi attempt, bobot integritas) |
| 7 | `fn_api_wave1` | RPC gelombang 1 + `GRANT EXECUTE` |
| 8 | `fn_api_wave2` | RPC gelombang 2 |
| 9 | `cron` | Jadwal `pg_cron` (Bagian 5.3) |

* **Aturan:** perubahan skema selalu lewat file migrasi, tidak lewat dashboard. Migrasi produksi hanya dijalankan **Migration Owner** (anggota Backend, PRD §15). Perubahan *additive-first*: tambah kolom/fungsi → deploy frontend → baru hapus yang lama.
* **Seed:** `supabase/seed.sql` memuat 3 aktivitas demo (`qa` 10 soal, `pairs` 15 pasang, `groups` 12 item) dan sesi demo per game. Akun demo dibuat oleh `scripts/seed-demo-users.ts` yang hanya berjalan di lokal/staging dengan kunci dari mesin developer; skrip dan kunci itu tidak pernah ke production.

### 3.5 Kesiapan P1/P2

* Roster kelas (`FR-ID-07`, Could): tambah tabel `rosters` dan kolom nullable `roster_entry_id` di `participant_identities`; tidak mengubah tabel yang ada.
* Match Up (`FR-GAME-07`) dan Balloon Pop (`FR-GAME-06`): nilai `game_type` baru (migrasi `CHECK`) atau kunci `pengaturan.skin`; tidak mengubah kolom.
* Akun siswa dan riwayat (`FR-ID-04`): `participants.user_id` sudah ada; cukup RPC `get_my_history`.
* Laporan akurasi (`FR-SCO-06`): `attempt_answers` terisi untuk Kuis; game lain tidak punya jawaban per soal di MVP.
* Login Google (`FR-AUTH-06`) dan antarmuka admin: kolom `profiles.role` sudah disiapkan; Auth provider cukup dikonfigurasi.

### 3.6 RLS & Hak Akses Tabel

* RLS aktif di semua tabel `public`; prinsip *deny by default*. `REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon`. Untuk fungsi: `ALTER DEFAULT PRIVILEGES ... REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC, anon, authenticated`, lalu `GRANT EXECUTE` eksplisit per RPC sesuai Bagian 4.2.
* Guru dan siswa akun memakai role `authenticated`; siswa tamu memakai role `anon` dan **tidak punya akses tabel sama sekali**, hanya RPC.

| Tabel | `anon` | `authenticated` | Catatan |
| --- | --- | --- | --- |
| `profiles` | Tidak ada | `SELECT` baris sendiri; `UPDATE` hanya kolom `nama` | Mengubah `role` ditolak `42501` (`FR-AUTH-02`): `REVOKE UPDATE` lalu `GRANT UPDATE (nama)` |
| `activities` | Tidak ada | `SELECT`, `INSERT`, `UPDATE` bila `teacher_id = auth.uid()`; `INSERT` mensyaratkan role `guru`; tanpa `DELETE` | Hapus = `UPDATE deleted_at` (`FR-ACT-02`) |
| `assets` | Tidak ada | CRUD lewat kepemilikan aktivitas | |
| `sessions` | Tidak ada | `SELECT` bila `teacher_id = auth.uid()`; tanpa `INSERT`/`UPDATE` langsung | Perubahan lewat RPC; `content_snapshot` berisi kunci jawaban sehingga tak pernah terbaca `anon` |
| `participants`, `attempts`, `attempt_answers`, `integrity_events` | Tidak ada | Tidak ada akses langsung | Guru membaca lewat RPC (`KEP-06`) |
| `participant_identities` | Tidak ada | `SELECT` bila sesi miliknya | **Δ** PRD `FR-ID-02` menyebut `SELECT/UPDATE`; `UPDATE` dipindah ke RPC agar setiap koreksi pasti masuk `audit_logs` (`FR-ID-05`) |
| `audit_logs` | Tidak ada | `SELECT` bila `actor_id = auth.uid()` | Ditulis hanya oleh fungsi |
| `idempotency_keys`, `analytics_events`, `rate_limits` | Tidak ada | Tidak ada | Hanya lewat fungsi |
| `storage.objects` (bucket `activity-images`) | `SELECT` | `INSERT`/`UPDATE`/`DELETE` hanya pada prefix `<auth.uid()>/`; `INSERT` ditolak bila sudah ada 20 objek pada prefix `<uid>/<activity_id>/` | MIME dan 200 KB dari konfigurasi bucket (`FR-SEC-05`) |

---

## 4. Kontrak RPC

> **Status kunci:** Draft. Target **Locked bertahap**: Gelombang 1 pada **2026-10-23**, Gelombang 2 pada **2026-10-30** (usulan; kolom "Gel." di 4.2). Disetujui oleh Frontend dan Backend, dipegang Full-stack. Setelah *Locked*, perubahan hanya lewat **Change Request** (Bagian 10.6).
> Proyek ini tidak punya REST API terpisah; "API" di sini adalah fungsi Postgres yang dipanggil lewat PostgREST (`/rest/v1/rpc/<nama>`) dan akses tabel langsung yang dibatasi RLS (Bagian 3.6).

### 4.1 Konvensi Umum

* **Transport:** `supabase.rpc(nama, args)`. Header `apikey` = kunci anon. Guru: JWT di header `Authorization`. Siswa tamu: tanpa JWT; token peserta dikirim sebagai argumen `p_token`, bukan header.
* **Penamaan:** fungsi dan argumen `snake_case`, argumen berawalan `p_`; field JSON respons `snake_case`. Nama kolom berbahasa Indonesia mengikuti PRD apa adanya (`nama_asli`, `skor_mentah`, ...); field baru memakai bahasa Inggris.
* **Envelope (Δ terhadap PRD §9.3, superset dari `{ error_code, message_id }`):** setiap RPC publik mengembalikan `jsonb`.
  * Sukses: `{ "ok": true, "data": { ... } }`
  * Gagal: `{ "ok": false, "error_code": "SESSION_CLOSED", "message_id": "...", "details": { "fields": [ { "field": "nickname", "message": "..." } ] } }`
  * Kesalahan bisnis memakai HTTP 200 + `ok: false`, bukan exception. `details.fields` hanya untuk `VALIDATION_ERROR` (memenuhi "pesan per field" di 5.2). `message_id` = teks Bahasa Indonesia siap tampil sebagai cadangan; frontend memakai kamus microcopy berdasarkan `error_code` (DESIGN §1.3). Kegagalan transport atau exception tak terduga (HTTP ≥ 400 dari PostgREST) dipetakan klien ke `INTERNAL_ERROR`/`NETWORK_ERROR`; pesan SQL mentah tidak pernah ditampilkan.
* **Waktu:** disimpan dan dikirim dalam UTC ISO 8601 (`2026-11-03T03:00:00Z`); konversi ke WIB dilakukan di frontend. Server memakai `clock_timestamp()` untuk kolom pengukuran waktu. Waktu dari klien selalu **relatif** (milidetik sejak awal attempt dari `performance.now()`), bukan jam dinding.
* **Autentikasi:** RPC guru mensyaratkan `auth.uid()` berperan `guru` (`UNAUTHORIZED` bila tidak, `FORBIDDEN` bila bukan pemilik). RPC siswa mensyaratkan `p_token` valid: server menghitung SHA-256 lalu mencocokkan `participant_token_hash`. Token = 32 byte acak dari CSPRNG server, dikirim **sekali** oleh `join_session`, disimpan klien di `sessionStorage` dengan kunci `bw:pt:<kode>`.
* **Idempotensi:** `p_idempotency_key` (UUID) wajib pada `submit_answer` dan `submit_attempt`. Bila `(participant_id, key)` sudah ada, server mengembalikan respons tersimpan tanpa memproses ulang; bila belum, server memproses lalu menyimpan respons (TTL 24 jam). `start_attempt` idempoten secara alami (mengembalikan attempt `in_progress` yang sudah ada).
* **Rate limit (`FR-SEC-04`):** `join_session` maksimal 10 per menit per `(kode, device_id)` ditambah plafon 200 per menit per kode; submit maksimal 60 per menit per token. Terlampaui → `RATE_LIMIT_EXCEEDED`. `device_id` adalah UUID acak buatan klien (`localStorage`, cadangan `sessionStorage` di IAB), **bukan** fingerprinting perangkat (minimisasi data, `FR-SEC-07`).
* **Versioning:** tidak ada versi di URL. Perubahan *breaking* = fungsi baru `<nama>_v2`; fungsi lama dipertahankan sampai frontend pindah. Penambahan field opsional di respons tidak perlu CR (cukup diberi tahu).
* **Pagination & polling:** hasil sesi dan leaderboard tidak dipaginasi di server (≤ ~200 baris; pagination 10/25/50 di DESIGN §7.4 dilakukan di klien). Daftar aktivitas guru memakai `.range()` pada akses tabel. Polling hasil guru tiap 10 detik dan leaderboard siswa tiap 15 detik, hanya saat tab terlihat (`visibilityState`) dan layar bersangkutan tampil.
* **Hardening fungsi:** semua fungsi `SECURITY DEFINER` memakai `SET search_path = ''` dan nama objek berskema lengkap (mis. `public.sessions`, `extensions.digest`); fungsi pembantu berada di skema `app_internal`.
* **Kode status HTTP:** 200 untuk semua hasil RPC (termasuk `ok: false`); 401/403 hanya dari lapisan Auth/PostgREST (JWT tidak valid); 5xx diperlakukan sebagai `INTERNAL_ERROR` dan boleh di-retry untuk RPC idempoten.

### 4.2 Daftar RPC

| ID | RPC | Fungsi | Akses | Rujukan PRD | Gel. | Status |
| --- | --- | --- | --- | --- | --- | --- |
| RPC-01 | `create_session` | Membuat sesi: validasi aktivitas, kompatibilitas game, gabung pengaturan, salin snapshot, buat kode | Guru | `FR-SES-01`, `02`, `FR-ACT-03`, `05`, `FR-GAME-05`, `FR-INT-01` | 1 | Draft |
| RPC-02 | `set_session_status` | Transisi `open`/`closed`/`ended` | Guru pemilik | `FR-SES-04`, `06` | 1 | Draft |
| RPC-03 | `get_session_results` | Tabel hasil per sesi (`nama_asli`, `nickname`, skor, verifikasi, flag, status) | Guru pemilik | `FR-SCO-04`, `08`, `FR-SES-07` | 1 | Draft |
| RPC-04 | `get_session_public` | Info publik sesi dari kode (status, game, pengaturan publik, wajib nama asli) | `anon`, `authenticated` | `FR-SES-03`, `FR-SEC-08` | 1 | Draft |
| RPC-05 | `join_session` | Gabung: buat peserta + identitas privat, keluarkan token | `anon`, `authenticated` | `FR-AUTH-04`, `FR-ID-01` s/d `03`, `FR-SEC-04`, `07`, `08` | 1 | Draft |
| RPC-06 | `start_attempt` | Mulai atau lanjutkan attempt, kirim payload game | Peserta | `FR-GAME-00` s/d `04`, `08`, `FR-ID-06` | 1 (Kuis), 2 (lainnya) | Draft |
| RPC-07 | `get_attempt_state` | Pulihkan state setelah refresh/putus | Peserta | `FR-GAME-08` | 1 | Draft |
| RPC-08 | `submit_answer` | Menilai satu soal Kuis | Peserta | `FR-GAME-01`, `FR-SCO-01`, `FR-SEC-09` | 1 | Draft |
| RPC-09 | `submit_attempt` | Penilaian akhir semua game; finalisasi Kuis | Peserta | `FR-GAME-02` s/d `04`, `FR-SCO-01`, `02`, `FR-INT-*` | 1 (Kuis), 2 (lainnya) | Draft |
| RPC-10 | `get_leaderboard` | Peringkat sesi (hanya `nickname`) | Peserta | `FR-SCO-03` | 1 | Draft |
| RPC-11 | `log_event` | Telemetri klien (allowlist nama event) | `anon`, `authenticated` | PRD §4.2, `NFR-09` | 1 | Draft |
| RPC-12 | `health_ping` | Keep-alive; mengembalikan `ok` dan waktu server | `anon` | `NFR-05` | 1 | Draft |
| RPC-13 | `get_integrity_detail` | Rincian flag integritas per attempt | Guru pemilik | `FR-INT-05` | 2 | Draft |
| RPC-14 | `update_participant` | Koreksi `nama_asli`/`nickname` + tulis `audit_logs` | Guru pemilik | `FR-ID-05` | 2 | Draft |
| RPC-15 | `delete_session_data` | Hapus permanen data satu sesi | Guru pemilik | `FR-SEC-06` | 2 | Draft |
| RPC-16 | `get_item_analysis` | Laporan akurasi per soal | Guru pemilik | `FR-SCO-06` (Should) | 2 | Draft |
| RPC-17 | `archive_attempt` | Menyembunyikan attempt tidak valid | Guru pemilik | `FR-SCO-07` (Should) | 3 | Draft |
| RPC-18 | `duplicate_activity` | Menyalin aktivitas secara atomik | Guru | `FR-ACT-04` (Should) | 3 | Draft |
| RPC-19 | `get_my_history` | Riwayat bermain siswa akun | `authenticated` | `FR-ID-04` (Should) | 3 | Draft |

Tanpa RPC (akses tabel langsung dengan RLS, Bagian 3.6): CRUD `activities` dan `assets`, baca/ubah nama `profiles`, unggah ke Storage, pembacaan `participant_identities` milik sendiri.

### 4.3 Spesifikasi RPC Inti

#### RPC-05: `join_session`

* **Argumen:** `p_code text`, `p_nama_asli text`, `p_nickname text`, `p_device_id uuid`, `p_consent boolean`, `p_capabilities text[]` (subset dari `no_fullscreen`, `lingkungan_terbatas`).
* **Langkah:**
  1. Rate limit `(kode, device_id)` dan plafon per kode → `RATE_LIMIT_EXCEEDED`.
  2. Cari sesi dari kode → `SESSION_NOT_FOUND`; status efektif `closed` → `SESSION_CLOSED`; `ended` → `SESSION_ENDED`.
  3. Validasi: `nama_asli` 1–60 karakter (wajib bila `pengaturan.wajib_nama_asli`), `nickname` 2–20 karakter setelah *trim* dan perataan spasi, `p_consent = true` → `VALIDATION_ERROR` dengan `details.fields`; daftar kata kasar → `PROFANITY_DETECTED`.
  4. Ambil kunci advisory `hashtext(session_id)`; pilih nickname bebas (`Dimas`, lalu `Dimas #2`, `Dimas #3`, ...; maksimal 24 karakter); `INSERT` peserta.
  5. Buat token acak 32 byte; simpan hash SHA-256; `INSERT participant_identities` dengan `consent_accepted_at = now()`. Bila pemanggil `authenticated`, isi `participants.user_id`.
  6. Catat event `student_joined`.
* **Respons sukses:**

```json
{
  "ok": true,
  "data": {
    "participant_id": "5b0f6a52-1c0d-4c1e-9d5f-2f1f0b6a7c11",
    "participant_token": "Qk3m...(43 karakter base64url)",
    "nickname": "Dimas #2",
    "session": {
      "id": "0c8e0b0a-7a52-4d1e-b1f4-8f3a6c9d2e10",
      "kode": "K7M2QX",
      "game_type": "quiz",
      "integrity_level": "standar",
      "pengaturan_publik": { "timer_detik": 20, "izinkan_main_ulang": false }
    }
  }
}
```

* **Error:** `RATE_LIMIT_EXCEEDED`, `SESSION_NOT_FOUND`, `SESSION_CLOSED`, `SESSION_ENDED`, `VALIDATION_ERROR`, `PROFANITY_DETECTED`.

#### RPC-06: `start_attempt`

* **Argumen:** `p_token text`.
* **Langkah:** verifikasi token → peserta. Status efektif sesi: `open` boleh; `closed` hanya bila peserta sudah punya attempt `in_progress` (dilanjutkan); `ended` → `SESSION_ENDED`. Jika ada attempt `in_progress`, kembalikan state-nya (*resume*). Jika tidak, hitung attempt resmi: sudah ada dan `izinkan_main_ulang = false` → `MAX_ATTEMPTS_REACHED`. Buat attempt (`attempt_no` berikutnya, `max_score` dari rumus game, `verification_level` sesuai game), simpan `state` (seed acak, urutan item). Catat `attempt_started`. Kuis: buat baris `attempt_answers` soal 1 dengan `server_started_at = clock_timestamp()`. Kembalikan payload sesuai Bagian 4.4.
* **Respons (Kuis):** `{ attempt_id, game_type, total_items, max_score, current: { item_id, pertanyaan, opsi: [{ choice_id, teks }], gambar_url, timer_detik } }`.
* **Error:** `INVALID_PARTICIPANT_TOKEN`, `SESSION_ENDED`, `SESSION_CLOSED`, `MAX_ATTEMPTS_REACHED`.

#### RPC-08: `submit_answer`

* **Argumen:** `p_token text`, `p_attempt_id uuid`, `p_item_id text`, `p_choice_id text`, `p_idempotency_key uuid`, `p_integrity_events jsonb DEFAULT '[]'`.
* **Langkah:**
  1. Cek idempotensi `(participant_id, key)`; bila ada, kembalikan respons tersimpan.
  2. Rate limit token (60 per menit).
  3. Verifikasi token; attempt milik peserta dan `in_progress` (`ATTEMPT_NOT_FOUND`, `ATTEMPT_ALREADY_SUBMITTED`); status sesi dan *grace period* sesuai `FR-SEC-09` (`SESSION_ENDED`).
  4. `p_item_id` harus sama dengan soal aktif di `attempts.state` (`ITEM_OUT_OF_ORDER`); `p_choice_id` harus ada di opsi soal (`VALIDATION_ERROR`).
  5. Nilai terhadap `content_snapshot`: `T_sisa = max(0, T_total − max(0, (server_answered_at − server_started_at) − 500 ms))`; poin `0` (salah), `100` (benar tanpa timer), atau `100 + floor(50 × T_sisa / T_total)` (benar dengan timer). **Jawaban terlambat tetap diterima dengan bonus 0**, supaya jeda jaringan atau jeda klien tidak menghukum siswa.
  6. Simpan `attempt_answers`; proses `p_integrity_events` (Bagian 5.4); majukan `state`. Bila soal terakhir: finalisasi attempt (`submitted`, `skor_mentah`, `score_percent`, `accuracy_percent`, `duration_ms`).
  7. Simpan respons idempotensi, kembalikan hasil.
* **Respons sukses:**

```json
{
  "ok": true,
  "data": {
    "is_correct": true,
    "poin": 125,
    "correct_choice_id": "c2",
    "finished": false,
    "next": {
      "item_id": "q6",
      "pertanyaan": "Ibu kota Jawa Barat adalah ...",
      "opsi": [ { "choice_id": "c1", "teks": "Bogor" }, { "choice_id": "c2", "teks": "Bandung" } ],
      "gambar_url": null,
      "timer_detik": 20
    },
    "summary": null
  }
}
```

  Kunci jawaban (`correct_choice_id`) dikembalikan **setelah** soal dijawab, tidak pernah sebelumnya.
* **Error:** `INVALID_PARTICIPANT_TOKEN`, `ATTEMPT_NOT_FOUND`, `ATTEMPT_ALREADY_SUBMITTED`, `SESSION_ENDED`, `ITEM_OUT_OF_ORDER`, `VALIDATION_ERROR`, `RATE_LIMIT_EXCEEDED`.

#### RPC-09: `submit_attempt`

* **Argumen:** `p_token text`, `p_attempt_id uuid`, `p_payload jsonb`, `p_idempotency_key uuid`, `p_integrity_events jsonb DEFAULT '[]'`, `p_reason text DEFAULT 'normal'` (`normal` atau `auto_integrity`).
* **Langkah:** langkah 1–3 sama dengan RPC-08. **Durasi otoritatif** `duration_ms = finished_at − started_at` dihitung server; durasi dari klien hanya disimpan di `metadata` untuk sanity check (selisih > 3 detik → flag `dugaan_spoofing`). Skor dihitung oleh fungsi per game dari `p_payload` (Bagian 4.4). `p_reason = 'auto_integrity'` hanya diterima bila total bobot pelanggaran keras **hasil hitungan server** ≥ 5 **dan** ada event `grace_warning_shown`; selain itu diperlakukan `normal`. Untuk Kuis, RPC ini hanya memfinalisasi attempt `in_progress` yang belum selesai (mis. waktu habis di klien).
* **Respons:** `{ attempt_id, status, skor_mentah, max_score, score_percent, accuracy_percent, duration_ms, verification_level }`.
* **Error:** sama dengan RPC-08 kecuali `ITEM_OUT_OF_ORDER`; `VALIDATION_ERROR` bila payload tidak sesuai skema game.

#### RPC-10: `get_leaderboard`

* **Argumen:** `p_session_id uuid`, `p_token text` (token harus milik sesi tersebut).
* **Perilaku:** mengurutkan `best_score DESC, best_duration_ms ASC` atas attempt `submitted`/`auto_submitted` yang `archived_at IS NULL`; mengembalikan 50 teratas ditambah baris pemain saat ini bila di luar 50. Setiap baris hanya `{ rank, nickname, best_score, best_duration_ms, is_current_player }`; `nama_asli` tidak pernah ikut dalam bentuk apa pun. Tetap bisa dipanggil setelah sesi `ended` (siswa melihat papan akhir).

#### RPC-01: `create_session`

* **Argumen:** `p_activity_id uuid`, `p_game_type text`, `p_pengaturan jsonb DEFAULT '{}'`, `p_integrity_level text DEFAULT 'standar'`, `p_expires_at timestamptz DEFAULT NULL`.
* **Langkah:** pastikan guru pemilik dan `deleted_at IS NULL` (`ACTIVITY_NOT_FOUND`/`FORBIDDEN`); `status = 'siap'` dan validasi konten ulang (`ACTIVITY_NOT_READY`); game kompatibel dengan `jenis_konten` (`VALIDATION_ERROR`); gabung `activities.pengaturan || p_pengaturan` (nilai sesi menang, `FR-GAME-05`) dan validasi kunci/rentang; salin `konten` dan pengaturan akhir ke `content_snapshot`; buat kode 6 karakter dari alfabet `FR-SES-02` (ulang sampai 5 kali bila bentrok); `INSERT`; catat event `session_opened`.
* **Respons:** `{ session_id, kode, join_path: "/join/<kode>" }`.

#### RPC-02: `set_session_status`

* **Argumen:** `p_session_id uuid`, `p_status text`.

| Dari | Ke | Efek |
| --- | --- | --- |
| `open` | `closed` | `closed_at = now()`; peserta baru ditolak; attempt `in_progress` boleh submit sampai `closed_at + 10 menit` (*grace*) |
| `closed` | `open` | `closed_at = NULL` (hanya bila belum `ended`) |
| `open` atau `closed` | `ended` | `ended_at = now()`; semua attempt `in_progress` difinalisasi `auto_submitted` |
| `ended` | apa pun | `INVALID_TRANSITION` (status terminal) |

* **Status efektif dihitung saat dibaca** oleh `app_internal.effective_status(sesi)`: bila `expires_at <= now()` dan status `open`, sesi dianggap `closed` dengan `closed_at = expires_at`; bila `now() > expires_at + 10 menit`, dianggap `ended`. Sweeper `pg_cron` menyimpan hasilnya tiap menit, tetapi perilaku RPC tidak bergantung pada cron.
* **Skor `auto_submitted`:** Kuis memakai jumlah poin yang sudah tercatat di server; game lain `skor_mentah = 0` kecuali sudah ada submit (`OQ-03`). Sesi yang ditutup manual tidak otomatis menjadi `ended` (`OQ-08`).

### 4.4 Kontrak Payload per Game

| Game (`game_type`) | Payload `start_attempt` | Tidak dikirim ke klien | Isi submit | Skor otoritatif dan verifikasi |
| --- | --- | --- | --- | --- |
| Kuis (`quiz`) | Satu soal per giliran `{ item_id, pertanyaan, opsi: [{ choice_id, teks }], gambar_url, timer_detik }`; urutan soal/opsi diacak server bila `acak_*` (disimpan di `attempts.state`) | `is_correct`, kunci jawaban | `submit_answer` per soal | Rumus PRD §7.4.1; `max_score = N × 150` (timer) atau `N × 100`; `verified_full` |
| Matching Pairs (`matching`) | Semua kartu `{ card_id, pair_id, side, teks, gambar_url }`; klien membagi ronde: 6 pasang bila lebar < 600 px, 8 pasang bila ≥ 600 px | Tidak ada yang bisa disembunyikan: `pair_id` kiri-kanan inheren terlihat klien | `{ flips: [{ left, right, t }], client_duration_ms }` | `max(0, N_pasang × 100 − N_mismatch × 10 − floor(T / 5) × 2)`; server memutar ulang `flips` (cocok bila `pair_id` kiri = kanan) dan memastikan semua pasangan selesai; `T` = durasi server; flag `reaksi_tak_wajar` bila `T < N_pasang × 1,2 detik`; `verified_partial` |
| Group Sort (`groupsort`) | `groups: [{ group_id, nama_grup }]`, `items: [{ item_id, teks }]` | `group_id` per item, **kecuali** `cek_instan = true` (butuh umpan balik lokal; kunci jadi terlihat klien tetapi tetap dinilai ulang di server) | `{ placements: [{ item_id, group_id, t }] }` | `N_benar` = item yang penempatan terakhirnya benar; `N_salah` = jumlah kejadian penempatan salah; `max(0, N_benar × 100 − N_salah × 25)` bila `cek_instan`, selain itu `N_benar × 100`; `max_score = N_item × 100`; `verified_partial` (`OQ-11`) |
| Whack-a-Mole (`whackamole`) | Per mole `{ item_id, pertanyaan, opsi: [{ choice_id, teks, is_correct }] }` + parameter (`jumlah_nyawa`, `ronde_detik`, `mole_ms`, `spawn_ms`); **Δ** penanda benar ikut terkirim karena umpan balik 50 fps tidak bisa menunggu server | Tidak ada (konsekuensi: skor hanya `verified_partial`) | `{ taps: [{ item_id, choice_id, spawn_t, hit_t }], client_duration_ms }` | Server memutar ulang berurutan: benar `+100`, salah `−1 nyawa`; berhenti saat nyawa 0, semua soal benar, atau waktu ronde habis; `max_score = N_soal × 100` (`OQ-03`); flag `reaksi_tak_wajar` bila > 2 ketukan dengan `hit_t − spawn_t < 250 ms`; `verified_partial` + sanity check |

Rumus bersama: `score_percent = round(skor_mentah / max_score × 100, 2)` (maksimum 100,00). `accuracy_percent = round(item diselesaikan benar / total item × 100, 2)` (`OQ-02`).

### 4.5 Katalog Kode Error

| `error_code` | Arti | Dikembalikan oleh | Sumber |
| --- | --- | --- | --- |
| `SESSION_NOT_FOUND` | Kode sesi tidak ditemukan | RPC-04, 05 | PRD §9.3 |
| `SESSION_CLOSED` | Sesi ditutup untuk peserta baru | RPC-05, 06 | PRD §9.3 |
| `SESSION_ENDED` | Sesi berakhir (termasuk lewat *grace*) | RPC-05, 06, 08, 09 | PRD §9.3 |
| `INVALID_PARTICIPANT_TOKEN` | Token tidak valid atau kedaluwarsa | Semua RPC siswa | PRD §9.3 |
| `ATTEMPT_ALREADY_SUBMITTED` | Attempt sudah selesai | RPC-08, 09 | PRD §9.3 |
| `MAX_ATTEMPTS_REACHED` | Jatah bermain habis | RPC-06 | PRD §9.3 |
| `PROFANITY_DETECTED` | Nama atau nickname memuat kata tidak diizinkan | RPC-05 | PRD §9.3 |
| `RATE_LIMIT_EXCEEDED` | Terlalu banyak permintaan | RPC-05, 08, 09, 11 | PRD §9.3 |
| `VALIDATION_ERROR` | Input tidak valid; rincian di `details.fields` | RPC-01, 05, 08, 09, 14 | **Δ** tambahan |
| `UNAUTHORIZED` | Belum login atau bukan role `guru` | RPC guru | **Δ** tambahan |
| `FORBIDDEN` | Bukan pemilik sesi/aktivitas | RPC guru | **Δ** tambahan |
| `ACTIVITY_NOT_FOUND` | Aktivitas tidak ada atau sudah dihapus | RPC-01, 18 | **Δ** tambahan |
| `ACTIVITY_NOT_READY` | Status `draft` atau jumlah item di bawah minimum (`FR-ACT-05`) | RPC-01 | **Δ** tambahan |
| `INVALID_TRANSITION` | Transisi status sesi tidak diizinkan | RPC-02 | **Δ** tambahan |
| `ATTEMPT_NOT_FOUND` | Attempt tidak ada atau bukan milik peserta | RPC-07, 08, 09 | **Δ** tambahan |
| `ITEM_OUT_OF_ORDER` | Soal yang dijawab bukan soal aktif | RPC-08 | **Δ** tambahan |
| `INTERNAL_ERROR`, `NETWORK_ERROR` | Dibuat **klien** dari exception/transport; tidak keluar dari fungsi | Klien | **Δ** tambahan |

---

## 5. Backend

Backend di proyek ini adalah **lapisan database**, bukan server aplikasi: tabel + RLS, fungsi RPC, trigger, dan job `pg_cron` di Supabase.

### 5.1 Struktur Modul

```text
repo/
├── supabase/
│   ├── config.toml
│   ├── migrations/            # urutan di Bagian 3.4
│   ├── rollback/              # *.down.sql, dijalankan manual
│   ├── tests/                 # pgTAP: rls, rpc_*, score_*, state_machine, retention
│   ├── analytics/kpi.sql      # query KPI-02, 03, 12 (dijalankan manual, bukan migrasi)
│   └── seed.sql
├── scripts/                   # seed-demo-users.ts, load/join40.*, check-*.mjs
├── .github/workflows/         # ci.yml, keepalive.yml
├── e2e/                       # Playwright
├── src/
│   ├── styles/                # tokens.css, globals.css
│   ├── components/{ui,layout,creator,gameplay,results}/   # DESIGN §10
│   ├── games/{quiz,matching,groupsort,whackamole}/        # NFR-08
│   ├── features/{auth,activities,import,sessions,results,join}/
│   ├── lib/{rpc,supabase,csv,integrity,storage,telemetry}/
│   └── routes/
└── vercel.json
```

| Lapisan database | Isi |
| --- | --- |
| Skema `public` | Tabel (RLS), fungsi RPC publik (validasi argumen, autentikasi, envelope), trigger `handle_new_user`, `validate_activity_ready`, pembaruan `updated_at` |
| Skema `app_internal` | Fungsi pembantu yang tidak bisa dipanggil klien: hash token, `hit_rate_limit`, skor per game, `validate_content`, `effective_status`, `finalize_attempt`, tabel bobot integritas |
| Penjadwal | Job `pg_cron` (Bagian 5.3) |

### 5.2 Validasi, Error Handling & Edge Case

| Skenario | Perilaku yang diharapkan | Rujukan PRD |
| --- | --- | --- |
| Input tidak valid | `VALIDATION_ERROR` + `details.fields` per field | `FR-ID-01`, `FR-IMP-04` |
| Nama/nickname memuat kata kasar | `PROFANITY_DETECTED` | `FR-ID-03` |
| Kode salah, sesi `closed`, sesi `ended` | `SESSION_NOT_FOUND`, `SESSION_CLOSED`, `SESSION_ENDED` dengan pesan Indonesia | `FR-SES-03` |
| Token hilang (mis. tab ditutup) | `INVALID_PARTICIPANT_TOKEN`; frontend kembali ke `/join/:kode` (menjadi peserta baru, lihat `TR-10`) | `FR-AUTH-04` |
| Klik ganda atau retry jaringan | Idempoten: respons identik, skor dihitung sekali | `FR-SCO-01`, `NFR-04` |
| Refresh atau putus < 2 menit | `get_attempt_state` memulihkan progres; bukan pelanggaran keras | `FR-GAME-08` |
| Jawaban Kuis melewati batas waktu soal | Diterima, bonus 0 | `FR-GAME-01` |
| Sesi `closed` saat siswa bermain | Submit diterima sampai `closed_at + 10 menit`; setelahnya `SESSION_ENDED` | `FR-SES-04`, `FR-SEC-09` |
| Sesi `ended` saat siswa bermain | Attempt `auto_submitted`; submit baru → `SESSION_ENDED` | `FR-SES-04` |
| Memulai attempt baru setelah `submitted` | `MAX_ATTEMPTS_REACHED` bila `izinkan_main_ulang = false` | `FR-ID-06` |
| 40 siswa join serentak dengan nickname sama | Kunci advisory per sesi; sufiks `#N` unik, tanpa error | `FR-ID-01`, `FR-AUTH-04` |
| Satu token mengirim spam submit | Hanya token itu mendapat `RATE_LIMIT_EXCEEDED`; peserta lain tidak terganggu | `FR-SEC-04` |
| Aktivitas diedit/dihapus saat sesi berjalan | `content_snapshot` tidak berubah; hasil tetap benar | `FR-ACT-02` |
| Unggah gambar salah tipe atau > 200 KB | Ditolak Storage (MIME dan batas ukuran) | `FR-SEC-05` |
| Impor CSV > 100 baris atau rusak | Ditolak di klien; database tidak disentuh | `FR-IMP-05`, `06` |
| Database tidak terjangkau atau project ter-pause | Banner degradasi; retry 1/2/4 detik (3 kali); lalu modal "Kirim Ulang Manual" (progres tetap di `sessionStorage`) | `NFR-04` |
| Peserta di WhatsApp IAB atau iOS Safari | Flag kapabilitas, tanpa penalti | `FR-SES-08`, `FR-INT-04` |
| Log game aksi menunjukkan reaksi tak wajar | Attempt tetap tersimpan, flag + badge "Perlu Ditinjau"; tidak ada diskualifikasi otomatis | `FR-GAME-04`, `FR-INT-05` |
| Guru menghapus data sesi | Cascade ke semua data terkait; konfirmasi dua langkah di UI | `FR-SEC-06` |

### 5.3 Rate Limiting, Unggah File, Job Latar Belakang & Integrasi Eksternal

* **Rate limiting:** `app_internal.hit_rate_limit(scope, key, max)` melakukan *upsert* pada `rate_limits` dengan `window_start = date_trunc('minute', clock_timestamp())`, menaikkan `hits`, dan mengembalikan `false` bila melebihi batas. Kunci join: `kode:device_id` dan plafon per `kode`; kunci submit: `participant_id`. Tabel `UNLOGGED` (cepat, boleh hilang saat crash).
* **Unggah gambar:** klien memampatkan ke WebP ≤ 80 KB, maksimal 900 × 900 px (`browser-image-compression`), mengunggah ke `activity-images/<uid>/<activity_id>/<uuid>.webp` dengan `cacheControl` 31536000 detik, lalu mendaftarkan baris `assets`. Batas server: 200 KB dan MIME `image/webp`, `image/jpeg`, `image/png` (konfigurasi bucket); maksimal 20 gambar per aktivitas (kebijakan Storage). Gambar ditampilkan dengan `loading="lazy"`.
* **Job `pg_cron` (jadwal dalam UTC):**

| Job | Jadwal | Isi |
| --- | --- | --- |
| `sweep_sessions` | `* * * * *` | Menyimpan status efektif sesi (kedaluwarsa → `closed`/`ended`); finalisasi attempt `in_progress` pada sesi `ended` menjadi `auto_submitted`; attempt tanpa pembaruan `state` > 30 menit → `abandoned`; melewati batas sesi → `expired` |
| `purge_retention` | `0 19 * * *` (02:00 WIB) | Hapus `sessions` dengan `opened_at` lebih dari 90 hari (cascade); hapus `idempotency_keys` kedaluwarsa |
| `purge_rate_limits` | `*/10 * * * *` | Hapus jendela `rate_limits` yang lebih tua dari 10 menit |
| `keepalive_internal` | `0 */12 * * *` | `SELECT 1`; hanya pelengkap, **bukan** keep-alive utama (lihat `KEP-10`) |

* **Integrasi eksternal:** hanya GitHub Actions (keep-alive dan CI). Klien siswa tidak memanggil layanan pihak ketiga: font di-*self-host*, QR dibuat di klien, tidak ada analytics pihak ketiga. Bila Supabase tidak tersedia, aplikasi menampilkan keadaan degradasi (6.3) dan tidak ada layanan cadangan.

### 5.4 Spesifikasi Teknis Mode Integritas

Taksonomi dan bobot ada di PRD §7.8.1 dan tidak disalin. Implementasi teknis:

* **Sumber bobot di server:** tabel konstanta `app_internal.integrity_weights(jenis, kategori, bobot)` diisi lewat migrasi. Server menghitung bobot dari `jenis` dan **mengabaikan bobot kiriman klien**. Jenis yang diterima dari klien: `tab_tersembunyi`, `keluar_fullscreen`, `multi_tab`, `fokus_hilang_singkat`, `koneksi_terputus`, `no_fullscreen`, `lingkungan_terbatas`, dan `grace_warning_shown` (**Δ** event info bobot 0 untuk bukti peringatan resmi). `reaksi_tak_wajar` dan `dugaan_spoofing` hanya dibuat server.
* **Modul klien `src/lib/integrity`:**
  * `visibilitychange` dengan penghitung 3.000 ms → `tab_tersembunyi` bila tetap tersembunyi; `blur`/`focus` < 3.000 ms → `fokus_hilang_singkat`; `fullscreenchange`; `offline`/`online` (< 2 menit → `koneksi_terputus`); `BroadcastChannel('bw-<kode>')` + kunci `localStorage` untuk `multi_tab`.
  * Event ditampung di memori dan `sessionStorage` (`bw:ev:<attempt_id>`), dikirim bersama `submit_answer`/`submit_attempt` (maksimal 50 event per panggilan, metadata ≤ 256 byte per event). **Tidak ada heartbeat** (PRD §7.8.1 butir 4).
* **Perilaku per mode (`sessions.integrity_level`):** `off` tidak mencatat; `standar` mencatat dan menampilkan banner peringatan tanpa auto-submit; `ketat` menambah bobot, menampilkan modal peringatan resmi satu kali (mengirim `grace_warning_shown`), dan memanggil `submit_attempt` dengan `p_reason = 'auto_integrity'` saat total bobot keras ≥ 5 setelah ≥ 1 peringatan. Server memverifikasi ulang syarat itu (RPC-09).
* **Event buatan server:** `reaksi_tak_wajar` dari log game (4.4); `dugaan_spoofing` bila selisih durasi klien dan server > 3 detik.
* **Fallback kapabilitas:** `no_fullscreen` bila `document.documentElement.requestFullscreen` tidak ada (Safari iOS); `lingkungan_terbatas` bila User-Agent memuat `WhatsApp` atau heuristik WebView; keduanya mematikan penalti blur/fullscreen. Pada IAB tanpa `localStorage`, deteksi `multi_tab` tidak tersedia (turun derajat, dicatat sebagai kapabilitas).
* **Batas yang jujur:** browser tidak bisa mengunci perangkat siswa; flag adalah bukti pendukung, bukan vonis. Keputusan akhir ada di guru (`FR-INT-05`). Sistem tidak pernah meminta kamera, mikrofon, atau rekaman layar (`FR-INT-07`); header `Permissions-Policy` memperkuatnya (7.2).
* **Pengujian:** logika deteksi diuji dengan *fake timers* (Vitest); perilaku per mode diuji E2E; perilaku iOS dan IAB diuji di perangkat fisik (Bagian 9).

---

## 6. Frontend

### 6.1 Struktur & Routing

| Route | Layar | Akses | Data yang dipakai |
| --- | --- | --- | --- |
| `/` | Beranda (guru: ringkasan dan pintasan; siswa: input kode) | Publik | RPC-04; `activities` (guru) |
| `/join`, `/join/:code` | Gabung: interstisial IAB, pemberitahuan privasi, identitas | Publik | RPC-04, 05, 11 |
| `/play/:sessionId` | Arena 4 game; Header dan BottomNav disembunyikan | Peserta (token di `sessionStorage`) | RPC-06 s/d 10 |
| `/login`, `/register`, `/reset-password` | Autentikasi guru dan siswa akun | Publik | Supabase Auth |
| `/activities` | Aktivitas Saya (guru: daftar, cari, filter) | Guru | `activities`; RPC-01, 18 |
| `/riwayat` | Riwayat siswa akun | Siswa akun | RPC-19 |
| `/creator/:activityId`, `/creator/new` | Creator Studio, impor CSV, unggah gambar | Guru | `activities`, `assets`, Storage |
| `/results/:sessionId` | Hasil, kontrol sesi (QR, tutup, akhiri), analisis soal | Guru pemilik | RPC-02, 03, 13 s/d 17 |
| `/templates` | Katalog 4 jenis game + unduh template CSV | Guru | Statis (`OQ-04`) |
| `/profile` | Profil dan keluar | Login | `profiles`, Auth |

**Δ terhadap DESIGN:** sintaks parameter `:param` (bukan `[param]` ala Next.js); hasil per **sesi** (`/results/:sessionId`, bukan per aktivitas) sesuai `FR-SES-07` (`OQ-05`); `/riwayat` dari PRD `FR-ID-04`; ambang ronde Matching mengikuti breakpoint DESIGN 600 px, sedangkan PRD menulis 640 px (`OQ-06`).

* **Guard:** rute guru butuh sesi Auth berperan `guru`, selain itu diarahkan ke `/login?next=`; `/play/:sessionId` tanpa token peserta diarahkan ke `/join/:kode`.
* **Hosting SPA:** `vercel.json` me-*rewrite* semua path ke `/index.html`; aset ber-hash diberi `Cache-Control: immutable`; header keamanan di Bagian 7.2.
* **Code-splitting:** *entry chunk* halaman gabung minimal (tanpa creator, results, atau game); `React.lazy` per rute dan per game (`NFR-02`).
* **Struktur folder komponen:** DESIGN §10 untuk `components/*`; `src/games/*` memuat satu engine per game yang mengimplementasikan antarmuka berikut (`NFR-08`):

```ts
export interface GameEngineProps<TStart, TSubmit> {
  attemptId: string;
  settings: SessionSettings;                 // hasil gabungan akhir dari sesi
  payload: TStart;                           // dari start_attempt / get_attempt_state
  submit: (body: TSubmit, key: string) => Promise<SubmitResult>; // RPC + antrean retry
  onIntegrityEvent: (e: IntegrityEvent) => void;
  onFinish: (r: SubmitResult) => void;
}
```

* **Manajemen state:** TanStack Query untuk data guru (daftar, hasil, leaderboard). State game memakai `useReducer` per engine, dengan progres disimpan di `sessionStorage` (`bw:att:<attempt_id>`) beserta antrean submit yang tertunda. State global hanya sesi Auth dan token peserta. Animasi game memakai ref + `requestAnimationFrame`/CSS transform, bukan *re-render* React per frame (`KPI-05`).
* **Data fetching:** semua pemanggilan lewat `rpc()`: mem-*parse* envelope dengan Zod, memetakan `error_code` ke microcopy, dan mengulang otomatis **hanya** RPC idempoten (backoff 1/2/4 detik, 3 kali, `idempotency_key` sama). `join_session` tidak diulang otomatis.

### 6.2 Pemetaan DESIGN.md ke Kode

| Elemen di DESIGN.md | Diwujudkan sebagai | Lokasi |
| --- | --- | --- |
| Warna, tipografi, spacing, radius, shadow, z-index, motion | CSS Custom Properties | `src/styles/tokens.css` (DESIGN §2.9A) |
| Utilitas semantik | `tailwind.config.ts` memetakan nama kelas ke variabel token; shadcn/ui di-*restyle* lewat token, bukan nilai bawaan | `tailwind.config.ts`, `src/components/ui/*` |
| Font Nunito dan Inter | `@fontsource-variable/nunito` dan `@fontsource-variable/inter` dimuat di `main.tsx`; hanya dua font (**Δ** menggantikan `next/font`) | `src/main.tsx` |
| Komponen dasar (20 komponen, 8 state interaktif) | Komponen reusable | `src/components/ui/*` |
| Komponen gameplay | `QuestionCard`, `AnswerOptionButton`, `TimerChip`, `FeedbackBanner`, `OfflineRecoveryBanner`, `ResultSummary` | `src/components/gameplay/*` |
| Navigasi (Header, BottomNav < 600 px, 4 menu) | Komponen layout; disembunyikan di `/play` | `src/components/layout/*` |
| Guardrail AI coding (DESIGN §11) | Dijadikan berkas instruksi di root repo (mis. `AGENTS.md`) + pemeriksaan CI | `AGENTS.md`, `scripts/check-no-hardcoded-styles.mjs` |

DESIGN hanya merinci UI Kuis (§7.3). Layar Matching, Group Sort, Whack-a-Mole, halaman gabung, kontrol sesi, dan modal impor CSV belum punya spesifikasi visual (`OQ-13`).

### 6.3 Lima Kondisi Layar

PRD §13 mendefinisikan lima kondisi baku (kosong, loading, parsial/degradasi, aktif, error); isi tiap kondisi mengikuti PRD §13 dan tidak disalin. Implementasi: komponen pembungkus `ScreenState` menerima status dari TanStack Query atau hasil RPC lalu merender `EmptyState`, `Skeleton`, banner parsial, atau `ErrorState`. Centang saat selesai:

| Layar | Kosong | Loading | Parsial | Aktif | Error |
| --- | --- | --- | --- | --- | --- |
| Dashboard Aktivitas Guru | [ ] | [ ] | [ ] | [ ] | [ ] |
| Modal Impor CSV | [ ] | [ ] | [ ] | [ ] | [ ] |
| Halaman Gabung (`/join`) | [ ] | [ ] | [ ] | [ ] | [ ] |
| Arena: Kuis | [ ] | [ ] | [ ] | [ ] | [ ] |
| Arena: Matching Pairs | [ ] | [ ] | [ ] | [ ] | [ ] |
| Arena: Group Sort | [ ] | [ ] | [ ] | [ ] | [ ] |
| Arena: Whack-a-Mole | [ ] | [ ] | [ ] | [ ] | [ ] |
| Hasil & Leaderboard | [ ] | [ ] | [ ] | [ ] | [ ] |

Creator Studio, login, dan profil mengikuti pola `ScreenState` yang sama.

### 6.4 Strategi Mock

Frontend bekerja dengan mock yang **bentuknya persis sama dengan kontrak di Bagian 4** sampai RPC asli siap.

* **Sumber kebenaran bentuk data:** `src/lib/rpc/contract.ts` berisi skema Zod dan tipe TypeScript untuk setiap RPC dan payload game (cermin Bagian 4). Tipe hasil `supabase gen types` hanya mencakup tabel; respons RPC berupa `jsonb`, sehingga Zod yang menjaga bentuknya.
* **Cara mock:** MSW mencegat `POST /rest/v1/rpc/:nama` dan mengembalikan *fixture* yang divalidasi skema yang sama.
* **Beralih ke RPC asli:** satu variabel environment, `VITE_USE_MOCK=false`.
* **Cegah divergensi:** *contract test* di CI menjalankan skema Zod terhadap respons nyata dari database lokal (`supabase start` + seed). Bila fungsi berubah tanpa pembaruan skema, CI gagal.

### 6.5 Aksesibilitas

* Target WCAG 2.2 Level AA (DESIGN §9), dengan pengecualian tertulis PRD `NFR-06` untuk SC 2.2.1 pada game berbasis refleks dan batas waktu (Whack-a-Mole dan Kuis berwaktu). Lihat `OQ-07` untuk penyeragaman angka versi WCAG.
* Kartu Matching dan item Group Sort dibuat dari elemen `<button>` supaya *tap-to-select, tap-to-place* otomatis bisa dijangkau keyboard; Kuis mendukung tombol `1–6`/`A–F` dan `Enter` (DESIGN §7.3).
* Target sentuh ≥ 44 × 44 px (56 px untuk opsi jawaban), *focus ring* terlihat, `prefers-reduced-motion` dihormati (confetti dibatalkan, kedip timer statis), status tidak hanya bergantung pada warna.
* Pengujian: axe-core di Playwright untuk setiap layar utama + pemeriksaan keyboard manual sebelum rilis.

### 6.6 Impor & Ekspor CSV (Teknis)

* **Impor (`FR-IMP-01` s/d `06`):** Papa Parse dengan deteksi pemisah dari kandidat `;`, `,`, tab; hapus BOM; normalisasi Unicode NFC; *trim* sel; sel kosong pada kolom opsi diabaikan. Batas: 100 baris data dan ukuran berkas 256 KB, diperiksa **sebelum** parsing penuh. Teks tempel dan berkas melewati parser yang sama (`FR-IMP-02`). Hasil berupa tabel pratinjau dengan error (merah) dan peringatan (kuning) per nomor baris; tidak ada penulisan ke database sebelum guru menekan simpan (`FR-IMP-05`).
* **Ekspor (`FR-SCO-05`):** dibuat di klien dari hasil RPC-03. Berkas diawali BOM UTF-8, pemisah `;`, akhir baris CRLF, semua kolom teks diberi tanda kutip. **Angka memakai koma desimal** (mis. `80,00`) supaya terbaca sebagai angka oleh Excel berlokal Indonesia yang memakai `;` sebagai pemisah; waktu diformat WIB (`dd/MM/yyyy HH:mm`).
* **Sanitasi formula:** sel teks yang diawali `=`, `+`, `-`, `@`, tab, atau CR diberi awalan `'` (`FR-SEC-03`, `FR-SCO-05`). PRD hanya menyebut `=` dan `@`; spec ini memperluasnya ke `+`, `-`, tab, CR. Kolom numerik tidak diberi awalan.
* **Kolom ekspor:** `no`, `nama_asli`, `nickname`, `skor_mentah`, `max_score`, `score_percent`, `accuracy_percent`, `durasi_detik`, `verifikasi`, `bobot_integritas`, `status`, `waktu_selesai`.

---

## 7. Keamanan

### 7.1 Autentikasi & Otorisasi

* **Mekanisme:** Supabase Auth (JWT dengan refresh token; sesi dikelola `supabase-js`) untuk guru dan siswa akun. Siswa tamu memakai Custom Participant Token (Bagian 4.1). Peran `guru` ditetapkan saat pendaftaran lewat trigger `handle_new_user` (hanya `guru` atau `siswa`) dan tidak bisa diubah klien (Bagian 3.6).
* **Password:** dikelola Supabase Auth; tidak ada kolom password di tabel aplikasi. Panjang minimum 8 (`FR-AUTH-05`). Pesan gagal login tidak membocorkan apakah email terdaftar (`FR-AUTH-01`); perilaku pendaftaran dengan email yang sudah ada bergantung konfigurasi konfirmasi email (`OQ-09`).
* **Token peserta:** 256-bit acak, hanya hash SHA-256 yang disimpan; akses sebenarnya dikendalikan oleh status sesi, bukan masa berlaku token. Risiko utama: token di `sessionStorage` dapat dicuri lewat XSS; mitigasinya CSP dan larangan `dangerouslySetInnerHTML` (7.2). Dampaknya terbatas pada attempt dan leaderboard peserta itu sendiri.

Matriks hak akses:

| Aksi / Data | Publik (`anon`) | Siswa tamu (token) | Siswa akun | Guru pemilik | Guru lain |
| --- | --- | --- | --- | --- | --- |
| Melihat info publik sesi dari kode | Ya | Ya | Ya | Ya | Ya |
| Bergabung dan bermain (join, start, submit) | Ya (menjadi tamu) | Ya | Ya | Tidak | Tidak |
| Melihat leaderboard (hanya `nickname`) | Tidak | Ya, sesi sendiri | Ya, sesi sendiri | Ya (lewat hasil) | Tidak |
| Melihat `nama_asli` | Tidak | Tidak | Tidak | Ya | Tidak |
| Mengoreksi nama/nickname peserta | Tidak | Tidak | Tidak | Ya (tercatat `audit_logs`) | Tidak |
| Membuat, mengubah, menghapus (soft) aktivitas | Tidak | Tidak | Tidak | Ya, milik sendiri | Tidak |
| Membuka sesi dan mengubah statusnya | Tidak | Tidak | Tidak | Ya | Tidak |
| Melihat hasil, rincian integritas, ekspor CSV | Tidak | Tidak | Tidak | Ya | Tidak |
| Menghapus permanen data sesi | Tidak | Tidak | Tidak | Ya | Tidak |
| Melihat riwayat bermain sendiri | Tidak | Tidak | Ya | Tidak | Tidak |
| Mengubah `role` | Tidak | Tidak | Tidak | Tidak | Tidak (hanya admin lewat dashboard Supabase) |

### 7.2 Perlindungan Data & Aplikasi

* [ ] RLS aktif di semua tabel `public`; `anon` tanpa akses tabel; diuji pgTAP (`FR-SEC-01`)
* [ ] Semua fungsi `SECURITY DEFINER` memakai `SET search_path = ''`; `EXECUTE` hanya untuk role di Bagian 4.2; diuji
* [ ] Input divalidasi di server (panjang, enum, skema JSONB), bukan hanya di klien
* [ ] Fungsi tidak membangun SQL dinamis dari input pengguna (tanpa `EXECUTE format` pada input)
* [ ] Output aman dari XSS: React *escaping*, tanpa `dangerouslySetInnerHTML` (aturan ESLint `react/no-danger`), CSP di `vercel.json` (`FR-SEC-03`)
* [ ] Sanitasi formula CSV untuk `=`, `+`, `-`, `@`, tab, CR (Bagian 6.6)
* [ ] CORS: **N/A** — API Supabase hosted tidak dikonfigurasi per domain; keamanan bertumpu pada RLS, RPC, dan token, bukan pembatasan origin
* [ ] HTTPS di staging dan production (bawaan Vercel dan Supabase)
* [ ] Data sensitif tidak muncul di respons publik atau log: `nama_asli` hanya untuk guru pemilik, tidak masuk `analytics_events`, tidak ada `RAISE NOTICE` berisi data peserta
* [ ] Tidak ada rahasia di repositori: secret scanning + push protection; CI memindai `dist/` untuk `service_role` (`FR-SEC-02`)
* [ ] Dependensi diaudit: `pnpm audit` di CI + Dependabot
* [ ] Rate limiting berbasis token/sesi diuji, termasuk 40 siswa satu IP (`FR-SEC-04`)
* [ ] Pendaftaran: trigger hanya mengizinkan `guru`/`siswa`; Anonymous sign-ins OFF; password minimum 8
* [ ] Storage: MIME, 200 KB, 20 gambar, prefix `<uid>/`, tanpa SVG (`FR-SEC-05`)
* [ ] Header keamanan terpasang dan diverifikasi di staging (di bawah)
* [ ] Dump database tidak pernah masuk repositori (`.gitignore` untuk `*.dump` dan `backups/`)

Header di `vercel.json` (ganti `<project-ref>` dengan referensi project Supabase masing-masing environment; `style-src 'unsafe-inline'` diperlukan karena gaya inline React/Motion):

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }],
  "headers": [{
    "source": "/(.*)",
    "headers": [
      { "key": "Content-Security-Policy", "value": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://<project-ref>.supabase.co; connect-src 'self' https://<project-ref>.supabase.co; font-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'" },
      { "key": "X-Content-Type-Options", "value": "nosniff" },
      { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
      { "key": "Permissions-Policy", "value": "camera=(), microphone=(), geolocation=(), display-capture=()" }
    ]
  }]
}
```

### 7.3 Privasi & Kepatuhan UU PDP

Kedudukan hukum (sekolah/guru sebagai Pengendali Data, tim sebagai Pemroses) dan dasar Pasal 25 untuk data anak ada di PRD §12.1. Di sini hanya kendali **teknis**. Dokumen ini bukan nasihat hukum; konfirmasikan dengan pihak sekolah.

| Data | Disimpan di | Dapat dilihat oleh | Retensi |
| --- | --- | --- | --- |
| `nama_asli` atau inisial | `participant_identities` | Guru pemilik sesi | 90 hari sejak `sessions.opened_at`, atau hapus manual (`OD-04`) |
| `nickname` | `participants` | Peserta sesi yang sama (leaderboard) dan guru | Sama |
| Skor, jawaban, flag integritas | `attempts`, `attempt_answers`, `integrity_events` | Guru pemilik; skor + nickname ke peserta | Sama |
| Koreksi nama (memuat nama lama dan baru) | `audit_logs` | Guru pelaku | Sama (terhapus lewat `session_id`) |
| Telemetri tanpa nama | `analytics_events` | Tim (query SQL) | Sama (cascade) |
| `device_id` acak | `localStorage`/`sessionStorage` klien; di server hanya dalam kunci `rate_limits` (≤ 10 menit) dan hash terpotong di metadata telemetri | Tidak ditampilkan | Sama dengan telemetri |
| Email akun | Supabase Auth | Pemilik akun | Sampai akun dihapus |
| Gambar soal | Storage | Siapa pun yang memegang URL (nama berkas UUID); bukan data pribadi | Sampai aktivitas dihapus |

* **Minimisasi (`FR-SEC-07`):** hanya dua kolom isian siswa; tidak ada telepon, alamat, tanggal lahir, lokasi, kamera, mikrofon. Opsi inisial lewat `pengaturan.wajib_nama_asli` (`OD-05`).
* **Pemberitahuan dan persetujuan (`FR-SEC-08`):** ringkasan privasi tampil sebelum form; `consent_accepted_at` dicatat; `join_session` menolak bila `p_consent` bukan `true`.
* **Retensi (`FR-SEC-06`):** job `purge_retention` harian + RPC-15 untuk hapus manual. Karena `audit_logs.session_id` bersifat cascade (**Δ**), nama di jejak audit ikut terhapus; tanpa kolom itu, nama siswa akan bertahan melewati 90 hari.
* **Backup berisi data pribadi:** `pg_dump` bawaan **mengecualikan data** tabel `participants`, `participant_identities`, `attempts`, `attempt_answers`, `integrity_events`, `audit_logs` (opsi `--exclude-table-data` pada `pg_dump`, atau `--exclude` pada `supabase db dump`; cek `--help` sesuai versi CLI). Dump penuh hanya bila benar-benar perlu: dienkripsi, disimpan di luar repositori (repositori publik), dan dihapus paling lambat 90 hari setelah sesi terkait.
* **Lokasi data:** Supabase region Singapura (tentatif). UU PDP mengatur transfer data pribadi ke luar wilayah Indonesia; konfirmasi dengan sekolah (`OQ-10`).
* **Hak subjek data:** permintaan penghapusan ditangani guru (Pengendali) lewat RPC-15; tim menyediakan mekanisme dan tidak memutuskan atas nama sekolah.
* **Lembar persetujuan pilot:** draf di Lampiran C.

---

## 8. Observability & Analytics

### 8.1 Log & Error Tracking

* **Log server:** log bawaan Supabase (Postgres dan API). Fungsi tidak menulis data peserta ke log. Retensi log bawaan terbatas; verifikasi di dashboard dan ekspor log saat pilot.
* **Error klien:** tanpa layanan pihak ketiga (privasi dan kuota). Kegagalan RPC dicatat sebagai event `rpc_error` `{ rpc, error_code, attempt }` lewat `log_event` (maksimal 20 per menit per perangkat), tanpa pesan mentah dan tanpa nama (`NFR-09`).
* **Error tracking terpisah:** tidak dipakai di MVP.

### 8.2 Pengukuran Metrik Sukses PRD

Event dari klien melewati `log_event` (allowlist: `student_landing`, `web_vital_lcp`, `teacher_flow_completed`, `rpc_error`; metadata ≤ 1 KB; `session_id` ditentukan server dari kode). Event lain dicatat server di dalam RPC. Query KPI ada di `supabase/analytics/kpi.sql` (dijalankan manual). Ringkasan agregat diekspor ke `QA_PILOT_REPORT.md` **sebelum** purge 90 hari menghapus datanya.

| Metrik di PRD | Event | Properti | Dipicu di | Perhitungan |
| --- | --- | --- | --- | --- |
| `KPI-02` | `student_landing`, `attempt_started` | `dev` (hash terpotong dari `device_id` + `session_id`) | Klien (`/join`); server (RPC-06) | Median selisih `ts_server` pasangan dengan `dev` sama. **Δ** `dev` ditambahkan karena `student_landing` terjadi sebelum ada `participant_id` |
| `KPI-03` | `teacher_flow_completed` | `elapsed_ms`, `via_import`, `item_count` | Klien, setelah RPC-01 sukses | Median `elapsed_ms`, dipisah manual vs impor. **Δ** pengganti event `activity_create_started`: klik "Buat Aktivitas" hanya diketahui klien, jadi stopwatch klien dimulai saat klik dan dikirim saat sesi terbuka |
| `KPI-04` | `web_vital_lcp` | `value_ms` | Klien (`PerformanceObserver` di `/join`) | P75 `value_ms` |
| `KPI-05` | `frame_sample` | `p95_ms`, `frames` | Klien, dikirim di `p_payload` RPC-09 (Whack-a-Mole); server mencatat event | P95 lintas attempt di perangkat acuan |
| `KPI-06` | Bukan telemetri | – | Skrip beban 40 klien | Jumlah error 429/5xx dan P95 latensi dari keluaran skrip |
| `KPI-07` | Bukan telemetri | – | Halaman usage Supabase dan Vercel | Tangkapan layar sebelum dan sesudah pilot |
| `KPI-09` | Baris `integrity_events` (`tab_tersembunyi`, `fokus_hilang_singkat`) | `jenis`, `bobot` | Server | Protokol uji manual di Chrome Android dan Safari iOS (pindah tab > 3 detik dan < 3 detik) dicocokkan dengan isi tabel |
| `KPI-12` | `student_joined`, `attempt_finished` | `session_id` | Server (RPC-05, 08, 09) | `attempt_finished / student_joined` per sesi |
| `KPI-01`, `08`, `10`, `11` | Bukan telemetri | – | – | Manual: laporan QA, daftar bug, checklist dokumen, formulir kepuasan guru |

Event server tambahan di luar PRD §4.2: `session_opened` (RPC-01), `rpc_error` dan `teacher_flow_completed` (klien).

---

## 9. Strategi Pengujian & Pemetaan AC ke Tes

### 9.1 Strategi

| Jenis | Cakupan | Alat | Dijalankan |
| --- | --- | --- | --- |
| Unit | Parser/ekspor CSV, sanitasi formula, detektor integritas (*fake timers*), reducer game, skema Zod, deteksi IAB | Vitest | Setiap PR (CI) |
| Database | RLS (`anon` dan `authenticated`), alur RPC, error, idempotensi, state machine dan *grace*, rumus skor 4 game, retensi, kode sesi | pgTAP (`supabase test db`) | Setiap PR (CI) |
| Kontrak | Respons RPC nyata dibandingkan skema Zod | Vitest + Supabase lokal | Setiap PR (CI) |
| E2E | Alur P0 (guru buat → buka sesi → siswa main → hasil/ekspor), lima kondisi layar, *resume* setelah refresh, gerbang privasi | Playwright (Chromium emulasi Android 360 × 800; WebKit emulasi iPhone) | Smoke tiap PR; suite penuh sebelum rilis |
| Beban | 40 peserta dari 1 IP: join dan submit; ukur P95 dan error | Skrip beban (k6 atau Node) terhadap staging | Minggu 2 dan Minggu 5 |
| Perangkat fisik | Android RAM ≤ 4 GB, iPhone Safari, WhatsApp IAB, `frame_sample`, visibility/fullscreen | Checklist manual (emulasi tidak menggantikan, PRD §14) | Minggu 3 dan Minggu 5 |
| Keamanan dasar | Uji `anon` ke tabel, pindai secret dan bundle, `pnpm audit`, header keamanan | pgTAP, CI, Playwright | Setiap PR; ditinjau Minggu 5 |
| Aksesibilitas | Kontras, keyboard, label | axe-core di Playwright + manual | Minggu 4 dan 5 |
| Performa | LCP halaman gabung, ukuran bundle | Lighthouse CI, pemeriksaan bundle | Bundle: tiap PR; Lighthouse dan fisik: Minggu 5 |

### 9.2 Pemetaan Acceptance Criteria ke Tes

Setiap AC **Must** di PRD punya satu baris. Pemilik tes = pemilik area terkait (Bagian 10.2). Should dan Could dipetakan saat tiketnya dibuat. Lokasi pgTAP berada di `supabase/tests/`.

| FR | Jenis tes | Nama/lokasi tes | Status |
| --- | --- | --- | --- |
| `FR-AUTH-01` | E2E | `e2e/auth.spec.ts` | Belum |
| `FR-AUTH-02` | pgTAP | `rls_profiles.sql` | Belum |
| `FR-AUTH-03` | pgTAP | `rls_ownership.sql` | Belum |
| `FR-AUTH-04` | pgTAP + beban | `rpc_join.sql`; `scripts/load/join40` | Belum |
| `FR-ACT-01` | E2E + pgTAP | `e2e/creator.spec.ts`; `settings.sql` | Belum |
| `FR-ACT-02` | pgTAP | `snapshot.sql` | Belum |
| `FR-ACT-03` | pgTAP + E2E | `rpc_session.sql`; `e2e/creator.spec.ts` | Belum |
| `FR-ACT-05` | pgTAP | `rpc_session.sql` | Belum |
| `FR-IMP-01` | Unit + manual | `src/lib/csv/template.test.ts`; uji manual Excel Windows lokal Indonesia | Belum |
| `FR-IMP-02` | Unit | `src/features/import/parser.test.ts` | Belum |
| `FR-IMP-03` | Unit | `src/features/import/parser.test.ts` (pemisah, BOM, aksen) | Belum |
| `FR-IMP-04` | Unit + E2E | `parser.test.ts`; `e2e/import.spec.ts` | Belum |
| `FR-IMP-05` | E2E | `e2e/import.spec.ts` | Belum |
| `FR-IMP-06` | Unit | `parser.test.ts` | Belum |
| `FR-GAME-00` | E2E | `e2e/game-common.spec.ts` (Back, rotasi layar) | Belum |
| `FR-GAME-01` | pgTAP + E2E | `score_quiz.sql`; `e2e/game-quiz.spec.ts` (respons jaringan tanpa `is_correct`) | Belum |
| `FR-GAME-02` | pgTAP + E2E | `score_matching.sql`; `e2e/game-matching.spec.ts` | Belum |
| `FR-GAME-03` | pgTAP + E2E | `score_groupsort.sql`; `e2e/game-groupsort.spec.ts` | Belum |
| `FR-GAME-04` | pgTAP + E2E | `score_whackamole.sql`; `e2e/game-whack.spec.ts` | Belum |
| `FR-GAME-05` | pgTAP | `settings.sql` | Belum |
| `FR-GAME-08` | E2E | `e2e/game-common.spec.ts` (refresh) | Belum |
| `FR-SES-01` | pgTAP | `snapshot.sql` | Belum |
| `FR-SES-02` | pgTAP | `rpc_session.sql` (1.000 kode) | Belum |
| `FR-SES-03` | pgTAP + E2E | `rpc_join.sql`; `e2e/join.spec.ts` | Belum |
| `FR-SES-04` | pgTAP | `state_machine.sql` | Belum |
| `FR-SES-06` | pgTAP | `state_machine.sql` (`expires_at` + *grace*) | Belum |
| `FR-SES-07` | pgTAP | `rpc_session.sql` (isolasi sesi paralel) | Belum |
| `FR-SES-08` | Unit + E2E + fisik | `src/lib/integrity/iab.test.ts`; `e2e/join.spec.ts` (User-Agent); uji WhatsApp fisik | Belum |
| `FR-ID-01` | pgTAP | `rpc_join.sql` (termasuk join serentak) | Belum |
| `FR-ID-02` | pgTAP | `rls_ownership.sql` | Belum |
| `FR-ID-03` | pgTAP + Unit | `rpc_join.sql`; daftar kata kasar di `src/lib` | Belum |
| `FR-ID-05` | pgTAP | `audit.sql` | Belum |
| `FR-ID-06` | pgTAP | `rpc_attempt.sql` | Belum |
| `FR-SCO-01` | pgTAP | `idempotency.sql` (3 kali retry) | Belum |
| `FR-SCO-02` | pgTAP | `score_quiz.sql` | Belum |
| `FR-SCO-03` | pgTAP | `leaderboard.sql` (urutan; tanpa `nama_asli`) | Belum |
| `FR-SCO-04` | E2E | `e2e/results.spec.ts` | Belum |
| `FR-SCO-05` | Unit + manual | `src/lib/csv/export.test.ts`; uji manual Excel | Belum |
| `FR-SCO-08` | E2E | `e2e/results.spec.ts` | Belum |
| `FR-INT-01` | E2E | `e2e/integrity.spec.ts` | Belum |
| `FR-INT-02` | Unit + E2E | `src/lib/integrity/detector.test.ts`; `e2e/integrity.spec.ts` | Belum |
| `FR-INT-04` | E2E + fisik | `e2e/integrity.spec.ts` (WebKit tanpa Fullscreen API); iPhone fisik | Belum |
| `FR-INT-05` | E2E | `e2e/results.spec.ts` | Belum |
| `FR-INT-06` | E2E | `e2e/integrity.spec.ts` | Belum |
| `FR-INT-07` | E2E | `e2e/security.spec.ts` (stub `getUserMedia`/`getDisplayMedia`; header Permissions-Policy) | Belum |
| `FR-SEC-01` | pgTAP | `rls_ownership.sql` | Belum |
| `FR-SEC-02` | CI | `scripts/check-no-service-role.mjs` pada `dist/` + secret scanning | Belum |
| `FR-SEC-03` | Unit + E2E | `src/lib/csv/export.test.ts`; `e2e/security.spec.ts` (payload XSS) | Belum |
| `FR-SEC-04` | pgTAP + beban | `rate_limit.sql`; `scripts/load/join40` | Belum |
| `FR-SEC-05` | pgTAP + E2E | `storage.sql`; `e2e/security.spec.ts` | Belum |
| `FR-SEC-06` | pgTAP | `retention.sql` | Belum |
| `FR-SEC-07` | E2E | `e2e/privacy.spec.ts` (hanya 2 kolom isian) | Belum |
| `FR-SEC-08` | E2E + pgTAP | `e2e/privacy.spec.ts`; `rpc_join.sql` (`consent_accepted_at`) | Belum |
| `FR-SEC-09` | pgTAP | `state_machine.sql` | Belum |

---

## 10. Pembagian Kerja & Ownership (Tim 3 Orang)

### 10.1 Peran

| Anggota | Peran teknis | Peran non-teknis (PRD §17) | Tanggung jawab utama |
| --- | --- | --- | --- |
| [Nama A] | Full-stack (integrator) | Pemilik `PRD.md` dan `SUMMARY.md` | Kontrak RPC (Bagian 4), integrasi FE-BE, CI/CD dan workflow, `src/lib/rpc`, `src/lib/csv`, `src/lib/integrity`, review lintas sisi |
| [Nama B] | Frontend + UI/UX | Pemilik `DESIGN.md` | Komponen UI, token, halaman, engine game, aksesibilitas |
| [Nama C] | Backend | Pemilik bersama `TECH_SPEC.md`; Database Migration Owner | DDL, RLS, internal RPC, migrasi, pgTAP, seed, backup dan restore |

`QA_PILOT_REPORT.md` dimiliki seluruh tim. Beban Frontend paling berat (UI, desain, 4 game); karena itu diusulkan Nama A mengambil `src/games/whackamole` dan `src/lib/integrity` (`TR-05`).

### 10.2 Area Kepemilikan

Inilah satu-satunya tempat kepemilikan ditulis (Bagian lain merujuk ke sini).

| Area (folder/modul) | Pemilik | Aturan perubahan oleh orang lain |
| --- | --- | --- |
| `src/components/*`, `src/styles/*`, `tailwind.config.ts`, `docs/DESIGN.md` | [Nama B] | Lewat PR, wajib disetujui pemilik |
| `src/features/*`, `src/routes/*`, `src/games/*` (kecuali `whackamole`) | [Nama B] | Lewat PR, wajib disetujui pemilik |
| `src/games/whackamole/*`, `src/lib/{rpc,csv,integrity,supabase}/*`, `e2e/`, `scripts/` | [Nama A] | Lewat PR, wajib disetujui pemilik |
| `supabase/{migrations,rollback,tests,analytics}/*`, `supabase/seed.sql` | [Nama C] | Wajib disetujui [Nama C]; migrasi juga disetujui [Nama A]; hanya [Nama C] menjalankan `db push` ke production |
| Kontrak RPC (Bagian 4 dan `src/lib/rpc/contract.ts`), `vercel.json`, `.github/workflows/*`, konfigurasi bersama | [Nama A] | Hanya lewat Change Request (10.6); disetujui [Nama A] dan [Nama C] |
| `docs/`, `.agent/` | Pemilik dokumen masing-masing (PRD: A; DESIGN: B; TECH_SPEC: A dan C) | Boleh diedit semua, ditinjau satu orang |

### 10.3 Strategi Branch & PR

* **Branch utama:** `main` (terlindungi: tanpa push langsung, PR wajib, CI hijau, minimal satu persetujuan).
* **Penamaan:** `feat/<area>-<deskripsi>`, `fix/<deskripsi>`, `docs/<deskripsi>`; area: `fe`, `be`, `db`, `rpc`, `ci`, `docs`.
* **Ukuran PR:** kecil dan fokus pada satu tiket (target ≤ ±400 baris diff, kecuali migrasi dan berkas hasil *generate*); hindari PR yang menyentuh area dua pemilik sekaligus.
* **Aturan review (satu aturan, menggantikan dua aturan yang bertentangan di template):**
  1. Reviewer adalah pemilik area yang diubah, **bukan penulis PR**.
  2. Bila penulis adalah pemilik areanya sendiri, reviewer-nya [Nama A]. Bila penulisnya [Nama A] di areanya sendiri, reviewer-nya pemilik sisi terdekat: [Nama C] untuk `db`/`rpc`/`ci`, [Nama B] untuk `fe`.
  3. PR lintas area butuh persetujuan pemilik setiap area yang terdampak.
  4. Migrasi SQL dan perubahan kontrak RPC wajib disetujui [Nama C] **dan** [Nama A].
  5. Bila reviewer tidak merespons dalam 24 jam, anggota ketiga boleh menyetujui, **kecuali** migrasi dan kontrak.
* **Deploy:** staging otomatis per PR (Vercel Preview terhubung ke Supabase staging); production otomatis dari `main`. Migrasi production dijalankan [Nama C] **sebelum** merge frontend yang membutuhkannya (Bagian 11).

### 10.4 Urutan Kerja & Titik Merge

```mermaid
flowchart TD
  K1["Spec Approved dan kontrak gelombang 1 Locked"] --> FE1["FE: layar guru dan alur join dengan mock"]
  K1 --> BE1["BE: DDL, RLS, RPC gelombang 1"]
  FE1 --> M1{"Titik merge 1: fondasi database dan RPC asli"}
  BE1 --> M1
  M1 --> K2["Kontrak gelombang 2 Locked"]
  K2 --> M2{"Titik merge 2: vertical slice Kuis di staging"}
  M2 --> G["3 game lain, integritas, impor dan ekspor CSV"]
  G --> M3{"Titik merge 3: fitur Must 100 persen"}
  M3 --> M4{"Titik merge 4: Release QA"}
```

| Titik merge | Syarat lolos | Target (usulan) | Penanggung jawab |
| --- | --- | --- | --- |
| Spec Approved + kontrak Gelombang 1 Locked | Frontend dan Backend menyetujui Bagian 4 (RPC-01 s/d 12); `OQ` penghambat dijawab atau default disetujui | 2026-10-23 | [Nama A] |
| Fondasi database | Migrasi 1–5 di staging; pgTAP `anon` lulus (`FR-SEC-01`); guru bisa login; siswa tamu join tanpa Anonymous Auth (PRD §18.2 Minggu 1) | 2026-10-26 | [Nama C] |
| Kontrak Gelombang 2 Locked | RPC-13 s/d 16 dan payload 3 game selain Kuis disetujui; `OQ-03` dan `OQ-11` terjawab | 2026-10-30 | [Nama A] |
| Vertical slice Kuis | Guru buat kuis → buka sesi → 40 siswa simulasi → skor server → leaderboard dan hasil guru di staging; beban 40 peserta tanpa 429/5xx | 2026-11-02 | [Nama A] |
| Empat game lulus | Uji perangkat fisik Android dan iPhone; `KPI-05` terpenuhi | 2026-11-09 | [Nama B] |
| Fitur lengkap | Must 100%, Should ≥ 80% terintegrasi di staging; migrasi production dibekukan kecuali hotfix | 2026-11-16 | [Nama A] |
| Release QA | 0 bug kritis (`KPI-08`); pilot selesai; laporan di `QA_PILOT_REPORT.md` (PRD §18.2 Minggu 5) | 2026-11-23 | Semua |

### 10.5 Ritme Sinkronisasi

* **Sinkron singkat** 10 menit setiap hari kerja: kemarin selesai apa, hari ini mengerjakan apa, apa yang menghambat.
* **Aturan blokir:** terhambat lebih dari 2 jam karena pihak lain → langsung kabari, jangan menunggu sinkron berikutnya.
* **Demo internal** tiap akhir minggu: tunjukkan hasil yang berjalan di staging, bukan di mesin lokal.

### 10.6 Perubahan Kontrak/Spec (Change Request)

1. Ajukan di kanal tim dengan menyebut RPC atau bagian yang berubah dan alasannya.
2. Nilai dampak: siapa terpengaruh (frontend, `contract.ts`, pgTAP, migrasi), berapa hari tambahan.
3. **Perbarui `TECH_SPEC.md` lebih dulu** (dan PRD/DESIGN bila perlu), catat di Riwayat Perubahan (14.2).
4. Perbarui `src/lib/rpc/contract.ts` dan tes kontrak, lalu tiket/`tasks.json` (bila sudah ada), baru ubah kode. Perubahan *breaking* dibuat sebagai fungsi `_v2` (Bagian 4.1).

---

## 11. Rencana Rilis, Rollout & Kesiapan Demo

* **Migrasi database production:** dijalankan [Nama C] dengan urutan: (1) staging lulus pgTAP dan smoke test; (2) `supabase db dump --linked -f backups/schema-<tanggal>.sql` sebagai titik pulih, disimpan di luar repositori; (3) `supabase link --project-ref <ref-production>` lalu `supabase db push`; (4) verifikasi `health_ping` dan satu alur join di production; (5) baru merge frontend yang membutuhkannya. Pola *expand → deploy → contract*.
* **Feature flag / rilis bertahap:** tidak memakai layanan flag. Fitur Should/Could memakai flag *build-time* `VITE_FF_*` (mis. unggah gambar, akun siswa) dan dimatikan sampai lulus uji. Tidak ada flag runtime.
* **Rollback:**
  * Frontend: *revert* commit di `main` atau *redeploy* deployment Vercel sebelumnya.
  * Database: `supabase/rollback/<prefix>_*.down.sql` dijalankan manual. Lebih dipilih perbaikan maju (*forward-fix*) karena rollback yang menghapus kolom atau tabel merusak data.
  * Pemicu: bug Blocker/Critical (`KPI-08`) atau indikasi kebocoran RLS.
  * Tombol darurat tanpa deploy: `REVOKE EXECUTE` pada `join_session` untuk `anon` dan `authenticated` menghentikan peserta baru; `set_session_status('ended')` menutup sesi berjalan.
  * Waktu target: ≤ 15 menit.
* **Keep-alive:** `.github/workflows/keepalive.yml` berjalan dengan cron `0 3 */3 * *` (UTC), memanggil `POST $SUPABASE_URL/rest/v1/rpc/health_ping` dengan header `apikey`; gagal → workflow merah dan GitHub mengirim email. Catatan: GitHub menonaktifkan workflow terjadwal pada repositori publik yang tidak aktif selama 60 hari; relevan bila repositori dibiarkan sepi setelah proyek selesai.
* **Pemulihan project ter-pause:** *restore* dari dashboard, verifikasi dengan `health_ping` (target < 5 menit, `NFR-05`). Bila project sampai terhapus: buat project baru, jalankan semua migrasi, pulihkan dari dump terenkripsi; gambar di Storage harus diunggah ulang.
* **Backup dan restore (`NFR-10`):**

```bash
supabase db dump --linked -f backups/schema-$(date +%F).sql          # skema
supabase db dump --linked --data-only -f backups/data-$(date +%F).sql # hanya bila perlu; berisi data pribadi
supabase db reset && psql "$LOCAL_DB_URL" -f backups/data-YYYY-MM-DD.sql  # uji restore sekali di lokal
```

  Jadwal: sebelum pilot dan sesudah pilot (bila perlu); uji restore sekali sebelum Minggu 5. Folder `backups/` ada di `.gitignore`. Periksa `supabase db dump --help` untuk opsi pengecualian tabel sesuai versi CLI.

**Checklist kesiapan demo/rilis:**

* [ ] Alur utama P0 berjalan di production
* [ ] Akun demo guru dan siswa akun, serta kode sesi demo per game, tersedia
* [ ] Semua layar punya lima kondisi (Bagian 6.3)
* [ ] README/Setup lokal mutakhir (Lampiran B)
* [ ] Cadangan: video demo, dump skema, dan salinan seed
* [ ] Latihan demo penuh minimal sekali di production dengan simulasi 40 peserta, plus Android dan iPhone fisik
* [ ] H-1: project Supabase aktif (tidak ter-pause); pemakaian kuota < 70%
* [ ] Variabel environment production benar (tidak menunjuk staging)
* [ ] Lembar persetujuan pilot sudah ditandatangani sebelum uji di kelas nyata (Lampiran C)
* [ ] Tanggal demo/sidang terkonfirmasi (`OD-03`)

---

## 12. Risiko & Mitigasi

Risiko produk `R1` s/d `R11` ada di PRD §16 dan tidak diulang. Tabel ini memuat risiko **teknis** tambahan.

| Risiko | Dampak | Kemungkinan | Mitigasi | Pemilik |
| --- | --- | --- | --- | --- |
| `TR-01` Project Supabase ter-pause atau terhapus | Tinggi | Sedang | Keep-alive GitHub Actions (utama) + job internal; cek H-1; dump terenkripsi di luar repositori; runbook pemulihan | [Nama C] |
| `TR-02` Kebocoran `nama_asli` lewat celah RLS/RPC | Blocker | Sedang | *Deny by default*; `anon` tanpa akses tabel; pgTAP `anon` di CI; `search_path` terkunci; migrasi disetujui dua orang; tes memastikan respons leaderboard tanpa nama | [Nama C] |
| `TR-03` Latensi atau batas koneksi saat 40 siswa serentak di Free tier | Tinggi | Sedang | Fungsi O(1) berindeks; uji beban Minggu 2 dan 5; polling dibatasi; tanpa lock panjang (hanya advisory lock singkat saat join) | [Nama C] |
| `TR-04` Kontrak FE-BE melenceng | Sedang | Tinggi | Zod `contract.ts` + MSW + contract test di CI; kunci bertahap; Change Request | [Nama A] |
| `TR-05` Beban Frontend terlalu berat (UI, desain, 4 game) | Tinggi | Tinggi | [Nama A] mengambil Whack-a-Mole dan integritas; vertical slice lebih dulu; Should/Could dipotong lebih awal bila Minggu 3 terlambat | [Nama A] |
| `TR-06` Whack-a-Mole tidak mencapai 50 fps di RAM ≤ 4 GB | Tinggi | Sedang | Hanya `transform`/`opacity`; tanpa *re-render* React per frame; ukur `frame_sample` sejak prototipe; kurangi mole serentak bila perlu | [Nama A] |
| `TR-07` Skor Kuis berwaktu terasa tidak adil (jaringan, jeda) | Sedang | Sedang | Waktu otoritatif server dengan toleransi 500 ms; jawaban terlambat tetap diterima; `accuracy_percent` (`OQ-02`) | [Nama A] |
| `TR-08` Retry berlebihan menggandakan skor atau membebani server | Tinggi | Sedang | `idempotency_key`; rate limit per token; backoff 1/2/4 detik maksimal 3 kali | [Nama C] |
| `TR-09` Job retensi tidak berjalan (project ter-pause, cron gagal) sehingga data pribadi melewati 90 hari | Tinggi | Rendah | `purge_retention` idempoten; cek mingguan `cron.job_run_details`; RPC-15 manual; cek saat memulihkan project | [Nama C] |
| `TR-10` Siswa bergabung ulang (tab/perangkat baru) untuk mengakali batas satu attempt | Sedang | Sedang | Peserta baru memang dibuat; guru melihat `nama_asli` ganda dan dapat mengarsipkan (RPC-17); roster (Could) di kemudian hari | [Nama A] |
| `TR-11` Kuota Free habis (egress, database) saat pilot | Tinggi | Sedang | Anggaran di 2.6; gambar ≤ 80 KB; polling terbatas; pantau usage di Minggu 4 dan saat pilot (ambang 70%) | [Nama C] |
| `TR-12` Inkonsistensi PRD/DESIGN memicu pekerjaan ulang | Sedang | Tinggi | Daftar `OQ` berikut default dan batas waktu; selesaikan sebelum Gelombang 1 dikunci | [Nama A] |
| `TR-13` Perilaku berbeda di IAB dan iOS (`sessionStorage`, visibility, fullscreen) | Tinggi | Tinggi | Flag kapabilitas; uji perangkat fisik Minggu 3 dan 5; interstisial IAB | [Nama B] |
| `TR-14` Email Auth (konfirmasi, reset) terbatas laju sehingga guru tak bisa mendaftar saat demo | Sedang | Sedang | Akun demo dibuat sebelumnya; SMTP khusus bila perlu (`OQ-09`) | [Nama C] |
| `TR-15` Dump berisi data pribadi bocor lewat repositori publik | Blocker | Rendah | `.gitignore`; secret scanning; dump bawaan tanpa data pribadi; dump penuh dienkripsi dan di luar repositori | [Nama C] |

---

## 13. Pertanyaan Terbuka

Setiap pertanyaan punya **default** supaya pekerjaan tidak berhenti; default dipakai bila belum ada jawaban pada batas waktu.

| # | Pertanyaan | Pemilik | Batas waktu | Status |
| --- | --- | --- | --- | --- |
| `OQ-01` | Framework frontend: PRD menetapkan Vite SPA, sedangkan DESIGN §2.3 dan §10 menulis Next.js (App Router, `next/font`). **Default:** Vite SPA (`KEP-02`); DESIGN direvisi. | [Nama B] | 2026-10-22 | Terbuka |
| `OQ-02` | Skor Kuis berwaktu: karena `max_score = N × 150`, siswa yang menjawab semua benar tetapi lambat hanya mendapat sekitar 66,7%, padahal `score_percent` dipakai sebagai nilai rapor. **Default:** pertahankan rumus PRD dan tambah `accuracy_percent` (benar/total × 100) di hasil dan ekspor. Konfirmasi dengan guru mitra (`OD-02`). | [Nama A] | 2026-10-23 | Terbuka |
| `OQ-03` | Whack-a-Mole: PRD tidak mendefinisikan `max_score`; dan game non-Kuis tidak punya skor parsial di server, sehingga `auto_submitted` akibat sesi diakhiri guru berskor 0. **Default:** `max_score = N_soal × 100`; `auto_submitted` non-Kuis = 0 kecuali sudah ada submit. | [Nama A] | 2026-10-30 | Terbuka |
| `OQ-04` | `/templates` di DESIGN (katalog dengan thumbnail dan kategori mapel) tidak punya padanan di PRD (galeri publik = Won't). **Default:** halaman katalog 4 jenis game + unduh template CSV; palet aksen mapel tidak dipakai di MVP. | [Nama B] | 2026-10-23 | Terbuka |
| `OQ-05` | DESIGN §7.4 memakai `/results/[activityId]` dan ambang ketuntasan 75%; PRD memisahkan hasil per sesi (`FR-SES-07`) dan tidak mendefinisikan KKM. **Default:** `/results/:sessionId`; ambang 75% sebagai konstanta konfigurasi frontend. | [Nama B] | 2026-10-23 | Terbuka |
| `OQ-06` | Batas isi: DESIGN §7.2 (minimal 1 soal; gambar maksimal 2 MB) vs PRD (`qa` ≥ 2, `pairs` ≥ 3, `groups` ≥ 4 item; gambar mentah dikompres ≤ 80 KB); ambang ronde Matching 600 px (DESIGN) vs 640 px (PRD). **Default:** angka PRD; ambang 600 px. | [Nama B] | 2026-10-23 | Terbuka |
| `OQ-07` | PRD `NFR-06` menyebut WCAG 2.1 AA, DESIGN §9 menyebut 2.2 AA. **Default:** 2.2 AA (mencakup 2.1) + pengecualian SC 2.2.1 yang sudah tertulis di PRD; PRD diseragamkan. | [Nama A] | 2026-10-26 | Terbuka |
| `OQ-08` | Sesi yang ditutup manual: apakah otomatis `ended` setelah 10 menit? PRD §7.5.1 dan `FR-SES-04` ("buka kembali") tidak sepenuhnya selaras. **Default:** tidak; *grace* 10 menit hanya untuk submit attempt yang sedang berjalan; `ended` lewat tombol atau kedaluwarsa. | [Nama A] | 2026-10-23 | Terbuka |
| `OQ-09` | Konfigurasi email Supabase Auth: konfirmasi email dan SMTP (layanan email bawaan dibatasi lajunya; verifikasi batasnya di dashboard). **Default sementara:** konfirmasi OFF di staging; production memakai SMTP paket gratis bila tersedia, atau akun guru dibuat lebih dulu. | [Nama C] | 2026-10-26 | Terbuka |
| `OQ-10` | Region Supabase dan transfer data lintas negara (UU PDP). **Default:** Singapura; konfirmasi dengan sekolah lewat lembar persetujuan (Lampiran C). Region harus dipilih saat project dibuat. | [Nama A] | 2026-10-22 | Terbuka |
| `OQ-11` | Group Sort: definisi `N_salah` (kejadian penempatan salah, termasuk yang dikoreksi) dan perilaku `cek_instan` (kunci terlihat klien) belum eksplisit di PRD. **Default:** seperti Bagian 4.4. | [Nama A] | 2026-10-30 | Terbuka |
| `OQ-12` | PRD §9.2 disebut "siap migrasi" tetapi tidak memuat DDL tabel dasar. **Default:** Bagian 3.2 dokumen ini menjadi DDL otoritatif; PRD §9.2 diberi catatan rujukan. | [Nama A] | 2026-10-26 | Terbuka |
| `OQ-13` | DESIGN belum merinci layar Matching, Group Sort, Whack-a-Mole, halaman gabung, kontrol sesi, dan modal impor CSV. Perlu spesifikasi visual (memakai token dan pola yang ada) sebelum tiket UI dibuat. | [Nama B] | 2026-10-30 | Terbuka |
| `OQ-14` | Dari PRD §19.2: `OD-02` (bobot penilaian) dan `OD-03` (tanggal demo/sidang) menunggu guru mitra. **Default:** mengikuti PRD (matriks MoSCoW; target selesai 2026-11-23). | [Nama A] | `OD-03`: Minggu 1; `OD-02`: Minggu 2 | Terbuka |

---

## 14. Catatan Keputusan & Riwayat Perubahan

### 14.1 Catatan Keputusan

| ID | Keputusan | Konteks dan opsi | Konsekuensi | Status |
| --- | --- | --- | --- | --- |
| `KEP-01` | Semua logika server = PostgreSQL RPC `SECURITY DEFINER` + RLS; tanpa Edge Function atau backend Go | PRD `OD-07`; Edge Function dan Go ditolak (cold start, kuota) | Logika bisnis ada di SQL: butuh pgTAP yang kuat dan disiplin migrasi | Final (PRD) |
| `KEP-02` | Frontend memakai Vite SPA, bukan Next.js | PRD §10.2 vs DESIGN §10; SSR tidak dibutuhkan | DESIGN direvisi (font, struktur folder, sintaks rute); menunggu `OQ-01` | Diusulkan |
| `KEP-03` | Envelope `{ ok, data \| error }` dengan HTTP 200 untuk RPC | Opsi: `RAISE EXCEPTION` + pemetaan SQLSTATE; envelope lebih mudah dipetakan ke microcopy dan tidak membocorkan pesan SQL | Klien wajib mem-parse envelope (Zod); error transport ditangani terpisah | Diusulkan |
| `KEP-04` | Token peserta 256-bit, hash SHA-256 di database; `device_id` acak (bukan fingerprinting) untuk rate limit | Fingerprinting ditolak karena melanggar minimisasi data | Rate limit per perangkat bisa dilewati dengan `device_id` baru; plafon per kode menutup penyalahgunaan ekstrem | Diusulkan |
| `KEP-05` | Waktu otoritatif di server; waktu klien hanya relatif dan dipakai sanity check | Durasi dari klien ditolak karena mudah dipalsukan | Jawaban terlambat diterima dengan bonus 0 | Diusulkan |
| `KEP-06` | Guru membaca hasil lewat RPC, bukan `SELECT` langsung ke tabel peserta/attempt | Kebijakan RLS lintas tabel lebih rumit dan rawan bocor | Lebih banyak fungsi, tetapi permukaan akses kecil dan mudah diuji | Diusulkan |
| `KEP-07` | Skema `public` untuk RPC, `app_internal` untuk helper; semua fungsi `search_path = ''` | Praktik pengerasan `SECURITY DEFINER` | Nama objek harus berskema lengkap | Diusulkan |
| `KEP-08` | Region Supabase Singapura | Region AS/Eropa menambah latensi | Transfer lintas negara (`OQ-10`) | Tentatif |
| `KEP-09` | Rate limit lewat tabel `UNLOGGED` berjendela per menit | Redis dihapus (`OD-07`) | Tulis kecil per request; dibersihkan tiap 10 menit | Diusulkan |
| `KEP-10` | Keep-alive utama dari GitHub Actions; `pg_cron` hanya pelengkap | Pause dihitung dari permintaan API; `pg_cron` ikut berhenti saat project di-pause | Bergantung pada workflow terjadwal di repositori publik | Diusulkan |
| `KEP-11` | Font di-*self-host*; QR dan aset tanpa pihak ketiga | LCP ≤ 3,0 detik dan privasi siswa | Dua paket font masuk ke bundle (subset latin) | Diusulkan |
| `KEP-12` | Migrasi lewat Supabase CLI + `rollback/` manual; hanya Backend yang `db push` ke production | PRD §15; CLI tidak punya *down* bawaan | Rollback tidak otomatis; mengutamakan *forward-fix* | Final (PRD) + usulan rollback |
| `KEP-13` | Node.js 24 LTS dan pnpm | Node 20 EOL sejak 2026-04-30 (contoh di template lama) | Semua anggota memakai versi sama (`.nvmrc`) | Diusulkan |
| `KEP-14` | Pengujian: pgTAP + Vitest + Playwright + skrip beban | Rumus skor dan RLS paling andal diuji di database | Perlu Docker di mesin developer dan CI | Diusulkan |
| `KEP-15` | Penyimpangan DDL dari PRD §9.2: `idempotency_keys` PK komposit; indeks unik `lower(nickname)` dan token; `attempt_answers` unik per item; `audit_logs.session_id` cascade; `attempts` + `attempt_no`, `state`, `accuracy_percent`, `archived_at`; `UPDATE participant_identities` lewat RPC | Alasan di Bagian 3 | PRD §9.2 perlu direvisi (`OQ-12`) | Diusulkan |
| `KEP-16` | Tailwind 3.4 (bukan 4) | DESIGN §2.9 menulis `tailwind.config.ts` | Upgrade ke Tailwind 4 ditunda sampai setelah MVP | Diusulkan |
| `KEP-17` | Whack-a-Mole mengirim penanda benar ke klien; Group Sort `cek_instan` juga | Umpan balik lokal 50 fps | Skor `verified_partial`, dinilai ulang di server | Diusulkan (`OQ-03`, `OQ-11`) |

### 14.2 Riwayat Perubahan

| Versi | Tanggal | Perubahan | Oleh |
| --- | --- | --- | --- |
| v0.1 | 2026-10-21 | Draf awal dari template, berdasarkan PRD v2.0 dan DESIGN v3.0.0. Template disesuaikan: "Kontrak API" menjadi "Kontrak RPC"; envelope error memuat `details.fields`; satu aturan review PR; kolom kepemilikan hanya di 10.2; lima kondisi layar (PRD §13) menggantikan empat; rujukan "Fase" diganti rujukan ke gerbang dan minggu PRD; Node 20 diganti Node 24 LTS; item CORS ditandai N/A | [Nama] |

---

## Lampiran A: Checklist Gerbang Tech Spec

Prasyarat Gate 5 PRD (§18.1): pembuatan `tasks.json` dimulai setelah dokumen ini disetujui.

* [ ] Diagram arsitektur, standar toolchain lokal, dan keputusan tech stack tertulis beserta alasan (Bagian 2.1 s/d 2.5)
* [ ] ERD dan DDL pelengkap ditinjau dan disetujui [Nama C] dan [Nama A] (Bagian 3)
* [ ] **Kontrak RPC Gelombang 1 Locked** (konvensi, envelope, kode error, payload Kuis) dan disetujui Frontend serta Backend (Bagian 4)
* [ ] Rencana keamanan, kebijakan RLS, privasi UU PDP, beban, observability, dan pengujian terisi (Bagian 2.6, 3.6, 7, 8, 9)
* [ ] Setiap metrik sukses PRD punya rencana pengukuran (Bagian 8.2)
* [ ] Setiap AC Must terpetakan ke tes (Bagian 9.2)
* [ ] Ownership, aturan branch/PR, dan titik merge disepakati ketiga anggota (Bagian 10)
* [ ] Pertanyaan terbuka yang menghambat Gelombang 1 (`OQ-01`, `02`, `04`, `05`, `06`, `08`, `10`) dijawab atau default-nya disetujui
* [ ] Setelah semua di atas: buat `tasks.json`

---

## Lampiran B: Setup Lokal (Ringkas)

Prasyarat: Node.js 24 LTS, Corepack (pnpm), Docker (untuk Supabase lokal). Supabase CLI dan `tsx` terpasang sebagai `devDependencies`.

```bash
git clone <url-repositori> && cd brainwall
corepack enable && pnpm install
cp .env.example .env.local                  # isi URL dan anon key dari keluaran `supabase status`
pnpm exec supabase start                    # Postgres + Auth + Storage lokal
pnpm exec supabase db reset                 # menjalankan migrasi + seed.sql
pnpm exec tsx scripts/seed-demo-users.ts    # akun demo lokal
pnpm dev                                    # http://localhost:5173
```

```bash
pnpm test                                   # Vitest
pnpm exec supabase test db                  # pgTAP
pnpm e2e                                    # Playwright (Supabase lokal harus berjalan)
```

Catatan: `VITE_USE_MOCK=true` untuk mengerjakan UI tanpa Supabase. Jangan pernah meng-commit `.env.local`, dump database, atau kunci apa pun.

---

## Lampiran C: Draf Lembar Persetujuan Pemrosesan Data Uji Coba

> **DRAF**, untuk ditinjau guru dan pihak sekolah; bukan nasihat hukum. Isi bagian dalam kurung siku sebelum dicetak. Panjang target: 1 halaman (PRD §12.1).

**Lembar Persetujuan Pemrosesan Data Uji Coba Brainwall**

Sekolah: [nama sekolah] · Kelas: [kelas] · Guru pembimbing: [nama] · Tanggal uji coba: [tanggal]

1. **Tujuan.** Uji coba aplikasi Brainwall (game edukasi interaktif) di kelas untuk latihan/penilaian formatif ringan dan evaluasi aplikasi oleh tim pengembang.
2. **Data yang diproses.** Nama lengkap atau inisial (dan nomor absen) siswa; nama panggilan (*nickname*); skor, jawaban, dan catatan aktivitas permainan (misalnya berpindah tab). **Tidak** diminta: nomor telepon, alamat, tanggal lahir, lokasi, kamera, mikrofon.
3. **Siapa yang dapat melihat.** Nama asli hanya dapat dilihat guru pemilik sesi. Teman sekelas hanya melihat nama panggilan dan skor di papan peringkat.
4. **Peran.** Sekolah/guru bertindak sebagai Pengendali Data Pribadi; tim pengembang Brainwall bertindak sebagai Pemroses yang menjalankan instruksi guru.
5. **Penyimpanan dan lokasi.** Data disimpan di [penyedia dan lokasi server, mis. Supabase Singapura; isi sesuai `OQ-10`]. Data dihapus otomatis 90 hari setelah sesi dibuka, atau lebih cepat atas permintaan guru.
6. **Hak.** Sekolah atau wali siswa dapat meminta akses, koreksi, atau penghapusan data melalui guru pembimbing atau kontak tim: [kontak tim].
7. **Opsi inisial.** Bila sekolah belum mengizinkan pengumpulan nama lengkap, siswa mengisi inisial dan nomor absen (contoh: `DP - 12`).

**Persetujuan.** Saya, [nama], [jabatan: Guru Pembimbing / Kepala Sekolah], atas nama wali siswa kelas tersebut, menyetujui pemrosesan data sesuai lembar ini.

Tanda tangan: ____________________ Tanggal: ______________
