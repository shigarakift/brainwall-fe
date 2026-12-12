# Changelog

Seluruh perubahan penting proyek **Brainwall** dicatat di dokumen ini menggunakan format ringkas [Keep a Changelog](https://keepachangelog.com/id-ID/1.1.0/).

## [Unreleased]

### Ditambahkan
- Fondasi skema database Supabase: migrasi tabel inti (`profiles`, `activities`, `assets`, `sessions`, `participants`, `participant_identities`, `attempts`, `attempt_answers`, `integrity_events`, `audit_logs`, `idempotency_keys`, `analytics_events`, `rate_limits`), kebijakan RLS, bucket Storage `activity-images`, fungsi internal skor & integritas, serta RPC Batch 1 (`health_ping`, `get_session_public`, `create_session`, `set_session_status`, `log_event`).
- Kontrak Zod RPC (`src/lib/rpc/contract.ts`), wrapper `rpc()` dengan retry backoff (`src/lib/rpc/index.ts`), `SubmitQueue` idempoten per attempt (`src/lib/rpc/queue.ts`), dan handler MSW dev (`src/mocks/`).
- Modul Auth guru (`AuthProvider`, `useAuth`), penyimpanan token/device ID aman IAB (`src/lib/storage/session.ts`), serta pustaka microcopy & pemetaan error Bahasa Indonesia (`src/lib/microcopy/`).
- Impor soal CSV (parser BOM/delimiter, template UTF-8 BOM + `;`, mapper dengan deteksi peringatan panjang teks mole) dan ekspor hasil CSV aman formula Excel (`src/lib/csv/export.ts`, `ExportCsvButton`).
- Sistem integritas & arena: detektor `visibilitychange`/`blur`/fullscreen, `IntegrityBuffer`, deteksi WhatsApp IAB & iOS `no_fullscreen`, guard multi-tab, `ModeIntegrityProvider` (Off/Standar/Ketat), `IntegrityNotice`, `useLeaveGuard`, kerangka `GameShell`, registri game `React.lazy`, dan `PlayPage` (`/play/:sessionId`).
- Game engine **Whack-a-Mole**: game loop `requestAnimationFrame` dengan `translate3d`, `FrameSampler` P95, state reducer, `WhackStage`, dan `WhackEngine`.
- Fitur guru: `CreateSessionModal`, `SessionControls`, `DeleteSessionModal`, `ImageUploader` (`VITE_FF_IMAGES`), dan modul telemetri (`student_landing`, `web_vital_lcp`, `teacher_flow_completed`).
- Dokumentasi proyek: pembaruan [README.md](README.md), panduan guru, panduan siswa, panduan impor CSV, kerangka [QA_PILOT_REPORT.md](docs/QA_PILOT_REPORT.md), dan [SKRIP_DEMO.md](docs/SKRIP_DEMO.md).
