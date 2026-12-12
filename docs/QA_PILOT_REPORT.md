# QA & Pilot Report — Brainwall

> **Status dokumen:** Kerangka awal (*living document*). Diisi bersama oleh seluruh tim seiring pengujian unit, pgTAP, E2E Playwright, uji beban, dan pilot kelas nyata berjalan.
> **Sumber data metrik & uji:**
> - Query KPI pilot: `supabase/analytics/kpi.sql` *(status: belum dibuat — `TASK-67`)*
> - Skrip uji beban 40 peserta: `scripts/load/join40.mjs` *(status: belum dibuat — `TASK-163`)*

---

## 1. Pemetaan Acceptance Criteria (FR Must) ke Tes (`TECH_SPEC §9.2`)

| FR | Jenis Tes | Nama / Lokasi Tes | Status Saat Ini |
| :--- | :--- | :--- | :--- |
| `FR-AUTH-01` | E2E | `e2e/auth.spec.ts` | Belum |
| `FR-AUTH-02` | pgTAP | `supabase/tests/rls_profiles.sql` | Belum |
| `FR-AUTH-03` | pgTAP | `supabase/tests/rls_ownership.sql` | Belum |
| `FR-AUTH-04` | pgTAP + beban | `rpc_join.sql`; `scripts/load/join40.mjs` | Belum |
| `FR-ACT-01` | E2E + pgTAP | `e2e/creator.spec.ts`; `settings.sql` | Belum |
| `FR-ACT-02` | pgTAP | `supabase/tests/snapshot.sql` | Belum |
| `FR-ACT-03` | pgTAP + E2E | `rpc_session.sql`; `e2e/creator.spec.ts` | Belum |
| `FR-ACT-05` | pgTAP | `rpc_session.sql` | Belum |
| `FR-IMP-01` | Unit + manual | `src/lib/csv/template.test.ts`; uji manual Excel Windows lokal Indonesia | Lulus (Unit) / Manual Belum |
| `FR-IMP-02` | Unit | `src/features/import/parser.test.ts` | Lulus (Unit) |
| `FR-IMP-03` | Unit | `src/features/import/parser.test.ts` (pemisah, BOM, aksen) | Lulus (Unit) |
| `FR-IMP-04` | Unit + E2E | `src/features/import/parser.test.ts`; `e2e/import.spec.ts` | Lulus (Unit) / E2E Belum |
| `FR-IMP-05` | E2E | `e2e/import.spec.ts` | Belum |
| `FR-IMP-06` | Unit | `src/features/import/parser.test.ts` | Lulus (Unit) |
| `FR-GAME-00` | E2E + Unit | `src/features/play/useLeaveGuard.test.tsx`; `e2e/game-common.spec.ts` | Lulus (Unit) / E2E Belum |
| `FR-GAME-01` | pgTAP + E2E | `score_quiz.sql`; `e2e/game-quiz.spec.ts` | Belum |
| `FR-GAME-02` | pgTAP + E2E | `score_matching.sql`; `e2e/game-matching.spec.ts` | Belum |
| `FR-GAME-03` | pgTAP + E2E | `score_groupsort.sql`; `e2e/game-groupsort.spec.ts` | Belum |
| `FR-GAME-04` | pgTAP + E2E + Unit | `src/games/whackamole/WhackEngine.test.tsx`; `score_whackamole.sql`; `e2e/game-whack.spec.ts` | Lulus (Unit) / E2E & pgTAP Belum |
| `FR-GAME-05` | pgTAP | `supabase/tests/settings.sql` | Belum |
| `FR-GAME-08` | E2E | `e2e/game-common.spec.ts` (refresh) | Belum |
| `FR-SES-01` | pgTAP | `supabase/tests/snapshot.sql` | Belum |
| `FR-SES-02` | pgTAP | `rpc_session.sql` (1.000 kode) | Belum |
| `FR-SES-03` | pgTAP + E2E | `rpc_join.sql`; `e2e/join.spec.ts` | Belum |
| `FR-SES-04` | pgTAP | `supabase/tests/state_machine.sql` | Belum |
| `FR-SES-06` | pgTAP | `supabase/tests/state_machine.sql` (`expires_at` + *grace*) | Belum |
| `FR-SES-07` | pgTAP | `rpc_session.sql` (isolasi sesi paralel) | Belum |
| `FR-SES-08` | Unit + E2E + fisik | `src/lib/integrity/iab.test.ts`; `e2e/join.spec.ts`; uji WhatsApp fisik | Lulus (Unit) / E2E & Fisik Belum |
| `FR-ID-01` | pgTAP | `rpc_join.sql` | Belum |
| `FR-ID-02` | pgTAP | `supabase/tests/rls_ownership.sql` | Belum |
| `FR-ID-03` | pgTAP + Unit | `rpc_join.sql`; `profanity` | Belum |
| `FR-ID-05` | pgTAP | `supabase/tests/audit.sql` | Belum |
| `FR-ID-06` | pgTAP | `supabase/tests/rpc_attempt.sql` | Belum |
| `FR-SCO-01` | pgTAP | `supabase/tests/idempotency.sql` | Belum |
| `FR-SCO-02` | pgTAP | `score_quiz.sql` | Belum |
| `FR-SCO-03` | pgTAP | `leaderboard.sql` (tanpa `nama_asli`) | Belum |
| `FR-SCO-04` | E2E | `e2e/results.spec.ts` | Belum |
| `FR-SCO-05` | Unit + manual | `src/lib/csv/export.test.ts`; `src/components/results/ExportCsvButton.test.tsx`; uji Excel | Lulus (Unit) / Manual Belum |
| `FR-SCO-08` | E2E | `e2e/results.spec.ts` | Belum |
| `FR-INT-01` | E2E + Unit | `src/features/sessions/CreateSessionModal.test.tsx`; `e2e/integrity.spec.ts` | Lulus (Unit) / E2E Belum |
| `FR-INT-02` | Unit + E2E | `src/lib/integrity/detector.test.ts`; `src/features/play/integrityMode.test.tsx`; `e2e/integrity.spec.ts` | Lulus (Unit) / E2E Belum |
| `FR-INT-04` | E2E + fisik | `e2e/integrity.spec.ts` (WebKit tanpa Fullscreen API); iPhone fisik | Belum |
| `FR-INT-05` | E2E | `e2e/results.spec.ts` | Belum |
| `FR-INT-06` | E2E | `e2e/integrity.spec.ts` | Belum |
| `FR-INT-07` | Unit + E2E | `src/features/play/IntegrityNotice.test.tsx`; `e2e/security.spec.ts` | Lulus (Unit) / E2E Belum |
| `FR-SEC-01` | pgTAP | `supabase/tests/rls_ownership.sql` | Belum |
| `FR-SEC-02` | CI | `scripts/check-no-service-role.mjs` pada `dist/` + secret scanning | Belum |
| `FR-SEC-03` | Unit + E2E | `src/lib/csv/export.test.ts`; `e2e/security.spec.ts` | Lulus (Unit) / E2E Belum |
| `FR-SEC-04` | pgTAP + beban | `rate_limit.sql`; `scripts/load/join40.mjs` | Belum |
| `FR-SEC-05` | pgTAP + E2E + Unit | `src/components/creator/ImageUploader.test.tsx`; `storage.sql`; `e2e/security.spec.ts` | Lulus (Unit) / E2E & pgTAP Belum |
| `FR-SEC-06` | pgTAP + Unit | `src/components/results/DeleteSessionModal.test.tsx`; `retention.sql` | Lulus (Unit) / E2E & pgTAP Belum |
| `FR-SEC-07` | E2E | `e2e/privacy.spec.ts` | Belum |
| `FR-SEC-08` | E2E + pgTAP | `e2e/privacy.spec.ts`; `rpc_join.sql` | Belum |
| `FR-SEC-09` | pgTAP | `supabase/tests/state_machine.sql` | Belum |

---

## 2. Checklist Uji Perangkat Fisik

| Perangkat / Lingkungan | Fokus Pengujian | Target | Hasil Observasi | Status |
| :--- | :--- | :--- | :--- | :--- |
| **Android RAM <= 4 GB (Chrome)** | Whack-a-Mole `frame_sample` P95, fullscreen, `visibilitychange`, orientasi layar | P95 <= 22 ms (~50+ fps), tidak ada lag/reset state | *Belum diukur* | Belum |
| **iPhone (Safari iOS)** | Fallback `no_fullscreen`, badge *Ketat terbatas (iOS)*, sentuhan & scroll | Tidak terjadi false positive keluar fullscreen | *Belum diukur* | Belum |
| **WhatsApp In-App Browser (Android/iOS)** | Deteksi `lingkungan_terbatas`, interstisial *Buka di Chrome/Safari*, penyimpanan token | Banner IAB muncul jelas, alur join lancar | *Belum diukur* | Belum |

---

## 3. Hasil Uji Beban 40 Peserta (`scripts/load/join40.mjs`)

- **Target Skenario:** 40 peserta serentak dari satu IP melakukan `join_session`, `start_attempt`, dan `submit_attempt` terhadap environment staging.
- **Ambang Kelulusan (`NFR-03` / `KPI-06`):** P95 latensi <= 800 ms, 0 error 429/5xx.
- **Ringkasan Eksekusi:** *Menunggu `scripts/load/join40.mjs` dan RPC peserta live.*

| Metrik | Target | Hasil Staging | Status |
| :--- | :--- | :--- | :--- |
| P50 Latensi Join | - | *Belum dijalankan* | Belum |
| P95 Latensi Join | <= 800 ms | *Belum dijalankan* | Belum |
| P95 Latensi Submit | <= 800 ms | *Belum dijalankan* | Belum |
| Error 429 / 5xx | 0% | *Belum dijalankan* | Belum |

---

## 4. Verifikasi Ekspor CSV di Microsoft Excel (Lokal Indonesia)

- **Lingkungan Uji:** Windows + Microsoft Excel setelan regional Indonesia.
- **Butir Uji:**
  - [ ] Kolom terpisah rapi menggunakan pemisah `;` tanpa dialog *Text to Columns* manual
  - [ ] Angka desimal (`score_percent`, `accuracy_percent`, `durasi_detik`) terbaca sebagai angka berkoma `,`
  - [ ] Karakter berpotensi formula (`=`, `+`, `-`, `@`) terawalan petik tunggal `'` dan tidak dieksekusi Excel
  - [ ] Kolom `waktu_selesai` terbaca dalam WIB (`dd/MM/yyyy HH:mm`)

---

## 5. Tabel KPI Pilot (`KPI-01` s.d. `KPI-12`)

> **Penting (Retensi 90 Hari):** Ringkasan agregat seluruh KPI dari `analytics_events` dan hasil pilot **wajib diekspor** terlebih dahulu sebelum job retensi otomatis menghapus data pribadi peserta dan log sesi yang melewati 90 hari (`FR-SEC-06` / `TR-09`).

Sumber query SQL: `supabase/analytics/kpi.sql`.

| Kode KPI | Nama Metrik | Target | Nilai Terukur | Sumber Query / Catatan |
| :--- | :--- | :--- | :--- | :--- |
| `KPI-01` | Tingkat keberhasilan alur join -> selesai | >= 85% | *Belum ada data pilot* | `kpi.sql` (`attempts` & `participants`) |
| `KPI-02` | Waktu siswa bergabung (`student_landing` -> `join_session`) | P75 <= 25 dtk | *Belum ada data pilot* | `kpi.sql` (`analytics_events`) |
| `KPI-03` | Waktu guru buat aktivitas s.d. buka sesi (`teacher_flow_completed`) | P75 <= 180 dtk | *Belum ada data pilot* | `kpi.sql` (`analytics_events`) |
| `KPI-04` | LCP halaman `/join` (`web_vital_lcp`) | P75 <= 3.000 ms | *Belum ada data pilot* | Lighthouse CI + `analytics_events` |
| `KPI-05` | Frame interval Whack-a-Mole (`frame_sample`) | P95 <= 22 ms | *Belum ada data pilot* | `attempts` + uji perangkat fisik |
| `KPI-06` | Kapasitas beban 40 peserta serentak dari 1 IP | 0 error 429/5xx | *Belum dijalankan* | `scripts/load/join40.mjs` |
| `KPI-07` | Pemakaian database & egress Supabase | < 70% kuota | *Dipantau saat pilot* | Dashboard Supabase |
| `KPI-08` | Bug Blocker / Critical terbuka saat rilis | 0 | *Dalam pemantauan* | Issue tracker tim |
| `KPI-09` | Cakupan tes unit & RLS/RPC pgTAP | 100% Must terpetakan | *Berjalan bertahap* | Vitest + pgTAP CI |
| `KPI-10` | Akurasi skor server vs klien (4 game) | 100% cocok | *Menunggu pgTAP Batch 2* | `score_*.sql` |
| `KPI-11` | Kepatuhan privasi (zero PII di leaderboard/log klien) | 0 kebocoran | *Dalam pemantauan* | `rls_ownership.sql` + `leaderboard.sql` |
| `KPI-12` | Kepuasan guru & siswa pilot (survei singkat) | >= 4,0 / 5,0 | *Belum pilot kelas* | Survei pasca-pilot |
