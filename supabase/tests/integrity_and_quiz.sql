-- ============================================================================
-- Tes pgTAP: process_integrity_events, quiz_points, max_score_for, finalize_attempt
-- Mencakup TASK-29, TASK-30, TASK-31 (Tahap 4).
-- ============================================================================

BEGIN;

SELECT plan(30);

-- 1. app_internal.quiz_points & max_score_for (11 cek) ------------------------
SELECT is(
  app_internal.quiz_points(false, 20, 1000),
  0,
  'quiz_points jawaban salah = 0'
);

SELECT is(
  app_internal.quiz_points(NULL, NULL, 1000),
  0,
  'quiz_points p_benar NULL = 0 (tidak lolos memberi 100)'
);

SELECT is(
  app_internal.quiz_points(true, NULL, 1000),
  100,
  'quiz_points benar tanpa timer = 100'
);

SELECT is(
  app_internal.quiz_points(true, 0, 1000),
  100,
  'quiz_points timer 0 aman tanpa division by zero'
);

SELECT is(
  app_internal.quiz_points(true, 20, NULL),
  100,
  'quiz_points elapsed NULL pada timer memberi bonus 0 (=100)'
);

SELECT is(
  app_internal.quiz_points(true, 20, 10500),
  125,
  'quiz_points timer 20s pada 10.5s (toleransi 500ms) = 125'
);

SELECT is(
  app_internal.quiz_points(true, 20, 200),
  150,
  'quiz_points dalam toleransi 500ms mendapat bonus penuh 150'
);

SELECT is(
  app_internal.quiz_points(true, 20, 25000),
  100,
  'quiz_points jawaban terlambat tetap diterima dengan bonus 0 (=100)'
);

SELECT is(
  app_internal.max_score_for('quiz', 10, true),
  1500,
  'max_score_for quiz dengan timer 10 soal = 1500'
);

SELECT is(
  app_internal.max_score_for('quiz', 10, false),
  1000,
  'max_score_for quiz tanpa timer 10 soal = 1000'
);

SELECT is(
  app_internal.max_score_for('quiz', 0, false),
  NULL::int,
  'max_score_for menolak N <= 0 dengan mengembalikan NULL'
);

-- Fixture untuk integrity & finalize ------------------------------------------
INSERT INTO auth.users (id, raw_user_meta_data)
VALUES ('10000000-0000-0000-0000-000000000001', '{"role":"guru","nama":"Guru Tahap 4"}'::jsonb);

INSERT INTO public.activities (id, teacher_id, judul, jenis_konten, konten, status)
VALUES (
  '20000000-0000-0000-0000-000000000001',
  '10000000-0000-0000-0000-000000000001',
  'Kuis Tahap 4',
  'qa',
  '[]'::jsonb,
  'draft'
);

INSERT INTO public.sessions (id, activity_id, teacher_id, kode, game_type, content_snapshot)
VALUES (
  '30000000-0000-0000-0000-000000000001',
  '20000000-0000-0000-0000-000000000001',
  '10000000-0000-0000-0000-000000000001',
  'ABC234',
  'quiz',
  '[
    {"item_id":"q1"},{"item_id":"q2"},{"item_id":"q3"},{"item_id":"q4"},{"item_id":"q5"},
    {"item_id":"q6"},{"item_id":"q7"},{"item_id":"q8"},{"item_id":"q9"},{"item_id":"q10"}
  ]'::jsonb
);

INSERT INTO public.participants (id, session_id, nickname, participant_token_hash)
VALUES (
  '40000000-0000-0000-0000-000000000001',
  '30000000-0000-0000-0000-000000000001',
  'Siswa Tahap 4',
  app_internal.hash_token('token-tahap-4')
);

INSERT INTO public.attempts (id, participant_id, session_id, attempt_no, max_score, verification_level, started_at)
VALUES
  (
    '50000000-0000-0000-0000-000000000001',
    '40000000-0000-0000-0000-000000000001',
    '30000000-0000-0000-0000-000000000001',
    1, 1500, 'verified_full', '2026-11-01 10:00:00+00'::timestamptz
  ),
  (
    '50000000-0000-0000-0000-000000000002',
    '40000000-0000-0000-0000-000000000001',
    '30000000-0000-0000-0000-000000000001',
    2, 600, 'verified_partial', '2026-01-01 00:00:00+00'::timestamptz
  ),
  (
    '50000000-0000-0000-0000-000000000003',
    '40000000-0000-0000-0000-000000000001',
    '30000000-0000-0000-0000-000000000001',
    3, 500, 'verified_partial', '2026-11-01 10:00:00+00'::timestamptz
  );

-- 2. app_internal.process_integrity_events (9 cek) ----------------------------
SELECT is(
  app_internal.process_integrity_events(
    '50000000-0000-0000-0000-000000000001',
    'off',
    ARRAY[]::text[],
    '[{"jenis":"tab_tersembunyi"}]'::jsonb
  ),
  0,
  'process_integrity_events level off mengembalikan 0 tanpa mencatat'
);

SELECT throws_ok(
  $$
    SELECT app_internal.process_integrity_events(
      '50000000-0000-0000-0000-000000000001',
      'standar',
      ARRAY[]::text[],
      '{}'::jsonb
    )
  $$,
  'P0001',
  'VALIDATION_ERROR',
  'process_integrity_events menolak p_events non-array'
);

SELECT throws_ok(
  $$
    SELECT app_internal.process_integrity_events(
      '50000000-0000-0000-0000-000000000001',
      'ketat',
      ARRAY[]::text[],
      '[{"jenis":"reaksi_tak_wajar"}]'::jsonb,
      'klien'
    )
  $$,
  'P0001',
  'FORBIDDEN_EVENT',
  'process_integrity_events menolak event server-only dari klien'
);

SELECT is(
  app_internal.process_integrity_events(
    '50000000-0000-0000-0000-000000000001',
    'ketat',
    ARRAY['no_fullscreen'],
    '[{"jenis":"keluar_fullscreen"},{"jenis":"tab_tersembunyi"}]'::jsonb
  ),
  1,
  'no_fullscreen hanya menolkan keluar_fullscreen; tab_tersembunyi tetap berbobot 1'
);

SELECT is(
  (SELECT penalty_weight_total FROM public.attempts WHERE id = '50000000-0000-0000-0000-000000000001'),
  1,
  'process_integrity_events memperbarui attempts.penalty_weight_total = 1'
);

SELECT is(
  app_internal.process_integrity_events(
    '50000000-0000-0000-0000-000000000001',
    'ketat',
    ARRAY['lingkungan_terbatas'],
    '[{"jenis":"keluar_fullscreen"},{"jenis":"tab_tersembunyi"}]'::jsonb
  ),
  0,
  'lingkungan_terbatas (IAB) menolkan keluar_fullscreen dan tab_tersembunyi'
);

SELECT is(
  app_internal.process_integrity_events(
    '50000000-0000-0000-0000-000000000001',
    'ketat',
    ARRAY[]::text[],
    '[{"jenis":"multi_tab"}]'::jsonb
  ),
  2,
  'multi_tab bernilai bobot 2'
);

SELECT is(
  (SELECT penalty_weight_total FROM public.attempts WHERE id = '50000000-0000-0000-0000-000000000001'),
  3,
  'attempts.penalty_weight_total terakumulasi menjadi 3'
);

SELECT is(
  app_internal.process_integrity_events(
    '50000000-0000-0000-0000-000000000001',
    'ketat',
    ARRAY[]::text[],
    '[{"jenis":"reaksi_tak_wajar"}]'::jsonb,
    'server'
  ),
  2,
  'sumber server diizinkan mencatat reaksi_tak_wajar (bobot 2)'
);

-- 3. app_internal.finalize_attempt (10 cek) -----------------------------------
INSERT INTO public.attempt_answers (attempt_id, item_ref, is_correct, poin)
SELECT
  '50000000-0000-0000-0000-000000000001',
  'q' || g,
  true,
  100
FROM generate_series(1, 10) AS g;

DO $$
DECLARE
  v_res jsonb;
BEGIN
  v_res := app_internal.finalize_attempt(
    '50000000-0000-0000-0000-000000000001',
    'submitted',
    NULL,
    '2026-11-01 10:00:45+00'::timestamptz
  );
  PERFORM set_config('test.fin1', v_res::text, true);
END;
$$;

SELECT is(
  (current_setting('test.fin1')::jsonb->>'skor_mentah')::int,
  1000,
  'finalize_attempt Kuis menghitung skor_mentah = 1000'
);

SELECT is(
  (current_setting('test.fin1')::jsonb->>'score_percent')::numeric,
  66.67::numeric,
  'finalize_attempt Kuis ber-timer 1000/1500 menghasilkan score_percent = 66.67'
);

SELECT is(
  (current_setting('test.fin1')::jsonb->>'accuracy_percent')::numeric,
  100.00::numeric,
  'finalize_attempt Kuis 10/10 benar menghasilkan accuracy_percent = 100.00 (terpisah dari score_percent)'
);

SELECT is(
  (current_setting('test.fin1')::jsonb->>'duration_ms')::int,
  45000,
  'finalize_attempt menghitung duration_ms dari server (45000 ms)'
);

SELECT throws_ok(
  $$
    SELECT app_internal.finalize_attempt(
      '50000000-0000-0000-0000-000000000001',
      'submitted'
    )
  $$,
  'P0001',
  'ALREADY_FINAL',
  'finalize_attempt menolak finalisasi ganda'
);

SELECT throws_ok(
  $$
    SELECT app_internal.finalize_attempt(
      '50000000-0000-0000-0000-000000000002',
      NULL
    )
  $$,
  'P0001',
  'BAD_STATUS',
  'finalize_attempt menolak p_status NULL'
);

DO $$
DECLARE
  v_res jsonb;
BEGIN
  v_res := app_internal.finalize_attempt(
    '50000000-0000-0000-0000-000000000002',
    'submitted',
    570,
    '2026-03-01 00:00:00+00'::timestamptz,
    100.00
  );
  PERFORM set_config('test.fin2', v_res::text, true);
END;
$$;

SELECT is(
  (current_setting('test.fin2')::jsonb->>'score_percent')::numeric,
  95.00::numeric,
  'finalize_attempt game non-Kuis 570/600 = 95.00%'
);

SELECT is(
  (current_setting('test.fin2')::jsonb->>'accuracy_percent')::numeric,
  100.00::numeric,
  'finalize_attempt game non-Kuis menerima p_accuracy eksplisit = 100.00'
);

SELECT is(
  (current_setting('test.fin2')::jsonb->>'duration_ms')::int,
  2147483647,
  'finalize_attempt melakukan clamp duration_ms > 24.8 hari agar tidak overflow int32'
);

SELECT is(
  (app_internal.finalize_attempt(
    '50000000-0000-0000-0000-000000000003',
    'auto_submitted',
    -50,
    '2026-11-01 10:01:00+00'::timestamptz
  )->>'skor_mentah')::int,
  0,
  'finalize_attempt melakukan clamp p_skor_luar negatif menjadi 0'
);

SELECT * FROM finish();

ROLLBACK;
