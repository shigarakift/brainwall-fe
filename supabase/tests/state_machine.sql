-- ============================================================================
-- Tes pgTAP: public.set_session_status & finalize_attempt konten[] (TASK-40)
-- Menguji hak akses, matriks error, semua transisi legal/ilegal,
-- grace period 10 menit pada sesi closed, dan auto_submitted quiz + non-quiz.
-- ============================================================================

BEGIN;

SELECT plan(30);

-- Fixture 2 guru, 1 siswa, aktivitas qa (4 soal) & pairs (3 pasang) ---------
INSERT INTO auth.users (id, raw_user_meta_data)
VALUES
  ('a0000000-0000-0000-0000-000000000001', '{"role":"guru","nama":"Guru State 1"}'::jsonb),
  ('a0000000-0000-0000-0000-000000000002', '{"role":"guru","nama":"Guru State 2"}'::jsonb),
  ('a0000000-0000-0000-0000-000000000003', '{"role":"siswa","nama":"Siswa State"}'::jsonb);

INSERT INTO public.activities (id, teacher_id, judul, jenis_konten, konten, status)
VALUES
  (
    'a1000000-0000-0000-0000-000000000001',
    'a0000000-0000-0000-0000-000000000001',
    'Kuis 4 Soal State',
    'qa',
    '[
      {"item_id":"q1","pertanyaan":"S1","opsi":[{"choice_id":"a","teks":"A","is_correct":true},{"choice_id":"b","teks":"B","is_correct":false}]},
      {"item_id":"q2","pertanyaan":"S2","opsi":[{"choice_id":"a","teks":"A","is_correct":true},{"choice_id":"b","teks":"B","is_correct":false}]},
      {"item_id":"q3","pertanyaan":"S3","opsi":[{"choice_id":"a","teks":"A","is_correct":true},{"choice_id":"b","teks":"B","is_correct":false}]},
      {"item_id":"q4","pertanyaan":"S4","opsi":[{"choice_id":"a","teks":"A","is_correct":true},{"choice_id":"b","teks":"B","is_correct":false}]}
    ]'::jsonb,
    'siap'
  ),
  (
    'a1000000-0000-0000-0000-000000000002',
    'a0000000-0000-0000-0000-000000000001',
    'Pairs 3 State',
    'pairs',
    '[
      {"pair_id":"p1","kiri_teks":"1","kanan_teks":"Satu"},
      {"pair_id":"p2","kiri_teks":"2","kanan_teks":"Dua"},
      {"pair_id":"p3","kiri_teks":"3","kanan_teks":"Tiga"}
    ]'::jsonb,
    'siap'
  );

-- Buat 2 sesi via create_session (agar memakai format snapshot {jenis_konten, konten})
-- ditambah 1 sesi closed->ended dan 1 sesi expired lewat grace.
DO $$
DECLARE
  v_quiz jsonb;
  v_match jsonb;
BEGIN
  PERFORM set_config('request.jwt.claim.sub', 'a0000000-0000-0000-0000-000000000001', true);
  PERFORM set_config('request.jwt.claims', '{"sub":"a0000000-0000-0000-0000-000000000001","role":"authenticated"}', true);
  SET LOCAL ROLE authenticated;
  v_quiz  := public.create_session('a1000000-0000-0000-0000-000000000001', 'quiz');
  v_match := public.create_session('a1000000-0000-0000-0000-000000000002', 'matching');
  RESET ROLE;
  PERFORM set_config('request.jwt.claim.sub', '', true);
  PERFORM set_config('request.jwt.claims', '{}', true);

  PERFORM set_config('test.sm_quiz_id', v_quiz->'data'->>'session_id', true);
  PERFORM set_config('test.sm_match_id', v_match->'data'->>'session_id', true);
END;
$$;

INSERT INTO public.sessions (id, activity_id, teacher_id, kode, game_type, status, content_snapshot, closed_at, expires_at)
VALUES
  (
    'a2000000-0000-0000-0000-000000000003',
    'a1000000-0000-0000-0000-000000000001',
    'a0000000-0000-0000-0000-000000000001',
    'SMCT23',
    'quiz',
    'closed',
    '{}'::jsonb,
    clock_timestamp() - interval '2 minutes',
    NULL
  ),
  (
    'a2000000-0000-0000-0000-000000000004',
    'a1000000-0000-0000-0000-000000000001',
    'a0000000-0000-0000-0000-000000000001',
    'SMEX23',
    'quiz',
    'open',
    '{}'::jsonb,
    NULL,
    clock_timestamp() - interval '15 minutes'
  );

-- Peserta dan attempts untuk uji auto_submitted saat ended
INSERT INTO public.participants (id, session_id, nickname, participant_token_hash)
VALUES
  ('a3000000-0000-0000-0000-000000000001', current_setting('test.sm_quiz_id')::uuid, 'Siswa Q1', app_internal.hash_token('tok-sm-q1')),
  ('a3000000-0000-0000-0000-000000000002', current_setting('test.sm_quiz_id')::uuid, 'Siswa Q2', app_internal.hash_token('tok-sm-q2')),
  ('a3000000-0000-0000-0000-000000000003', current_setting('test.sm_match_id')::uuid, 'Siswa M1', app_internal.hash_token('tok-sm-m1'));

INSERT INTO public.attempts (id, participant_id, session_id, attempt_no, status, skor_mentah, max_score, score_percent, accuracy_percent, verification_level, started_at, finished_at)
VALUES
  (
    'a4000000-0000-0000-0000-000000000001',
    'a3000000-0000-0000-0000-000000000001',
    current_setting('test.sm_quiz_id')::uuid,
    1, 'in_progress', 0, 400, 0, NULL, 'verified_full',
    clock_timestamp() - interval '30 seconds', NULL
  ),
  (
    'a4000000-0000-0000-0000-000000000002',
    'a3000000-0000-0000-0000-000000000002',
    current_setting('test.sm_quiz_id')::uuid,
    1, 'submitted', 300, 400, 75.00, 75.00, 'verified_full',
    clock_timestamp() - interval '40 seconds', clock_timestamp() - interval '10 seconds'
  ),
  (
    'a4000000-0000-0000-0000-000000000003',
    'a3000000-0000-0000-0000-000000000003',
    current_setting('test.sm_match_id')::uuid,
    1, 'in_progress', 0, 300, 0, NULL, 'verified_partial',
    clock_timestamp() - interval '20 seconds', NULL
  );

-- Attempt quiz in_progress menjawab 2 dari 4 soal (1 benar = 100, 1 salah = 0)
INSERT INTO public.attempt_answers (attempt_id, item_ref, is_correct, poin)
VALUES
  ('a4000000-0000-0000-0000-000000000001', 'q1', true, 100),
  ('a4000000-0000-0000-0000-000000000001', 'q2', false, 0);

-- 1. Hak akses EXECUTE (2 cek) ------------------------------------------------
SELECT ok(
  NOT has_function_privilege('anon', 'public.set_session_status(uuid,text)', 'EXECUTE'),
  'anon tidak memiliki hak EXECUTE pada public.set_session_status'
);

SELECT ok(
  has_function_privilege('authenticated', 'public.set_session_status(uuid,text)', 'EXECUTE'),
  'authenticated memiliki hak EXECUTE pada public.set_session_status'
);

-- 2. Matriks error otorisasi, input, dan kepemilikan (6 cek) -----------------
DO $$
DECLARE
  v_sid uuid := current_setting('test.sm_quiz_id')::uuid;
  v_unauth jsonb;
  v_siswa jsonb;
  v_forbid jsonb;
  v_missing jsonb;
  v_bad_st jsonb;
  v_null_st jsonb;
BEGIN
  PERFORM set_config('request.jwt.claim.sub', '', true);
  PERFORM set_config('request.jwt.claims', '{}', true);
  SET LOCAL ROLE authenticated;
  v_unauth := public.set_session_status(v_sid, 'closed');
  RESET ROLE;

  PERFORM set_config('request.jwt.claim.sub', 'a0000000-0000-0000-0000-000000000003', true);
  PERFORM set_config('request.jwt.claims', '{"sub":"a0000000-0000-0000-0000-000000000003","role":"authenticated"}', true);
  SET LOCAL ROLE authenticated;
  v_siswa := public.set_session_status(v_sid, 'closed');
  RESET ROLE;

  PERFORM set_config('request.jwt.claim.sub', 'a0000000-0000-0000-0000-000000000002', true);
  PERFORM set_config('request.jwt.claims', '{"sub":"a0000000-0000-0000-0000-000000000002","role":"authenticated"}', true);
  SET LOCAL ROLE authenticated;
  v_forbid := public.set_session_status(v_sid, 'closed');
  RESET ROLE;

  PERFORM set_config('request.jwt.claim.sub', 'a0000000-0000-0000-0000-000000000001', true);
  PERFORM set_config('request.jwt.claims', '{"sub":"a0000000-0000-0000-0000-000000000001","role":"authenticated"}', true);
  SET LOCAL ROLE authenticated;
  v_missing := public.set_session_status('a2999999-9999-9999-9999-999999999999', 'closed');
  v_bad_st  := public.set_session_status(v_sid, 'paused');
  v_null_st := public.set_session_status(v_sid, NULL);
  RESET ROLE;
  PERFORM set_config('request.jwt.claim.sub', '', true);
  PERFORM set_config('request.jwt.claims', '{}', true);

  PERFORM set_config('test.sm_unauth', v_unauth::text, true);
  PERFORM set_config('test.sm_siswa', v_siswa::text, true);
  PERFORM set_config('test.sm_forbid', v_forbid::text, true);
  PERFORM set_config('test.sm_missing', v_missing::text, true);
  PERFORM set_config('test.sm_bad_st', v_bad_st::text, true);
  PERFORM set_config('test.sm_null_st', v_null_st::text, true);
END;
$$;

SELECT is(current_setting('test.sm_unauth')::jsonb->>'error_code', 'UNAUTHORIZED'::text, 'tanpa auth.uid() -> UNAUTHORIZED');
SELECT is(current_setting('test.sm_siswa')::jsonb->>'error_code', 'UNAUTHORIZED'::text, 'role siswa -> UNAUTHORIZED');
SELECT is(current_setting('test.sm_forbid')::jsonb->>'error_code', 'FORBIDDEN'::text, 'guru lain -> FORBIDDEN');
SELECT is(current_setting('test.sm_missing')::jsonb->>'error_code', 'SESSION_NOT_FOUND'::text, 'sesi tak ada -> SESSION_NOT_FOUND');
SELECT is(current_setting('test.sm_bad_st')::jsonb->>'error_code', 'INVALID_TRANSITION'::text, 'status paused -> INVALID_TRANSITION');
SELECT is(current_setting('test.sm_null_st')::jsonb->>'error_code', 'INVALID_TRANSITION'::text, 'status NULL -> INVALID_TRANSITION');

-- 3. Transisi open <-> closed, grace 10 menit, dan -> ended (15 cek) ----------
DO $$
DECLARE
  v_sid uuid := current_setting('test.sm_quiz_id')::uuid;
  v_open_open jsonb;
  v_to_closed jsonb;
  v_closed_closed jsonb;
  v_closed_at timestamptz;
  v_reopen jsonb;
  v_to_ended jsonb;
  v_end_open jsonb;
  v_end_closed jsonb;
  v_end_ended jsonb;
  v_cl_ended jsonb;
  v_exp_open jsonb;
BEGIN
  PERFORM set_config('request.jwt.claim.sub', 'a0000000-0000-0000-0000-000000000001', true);
  PERFORM set_config('request.jwt.claims', '{"sub":"a0000000-0000-0000-0000-000000000001","role":"authenticated"}', true);
  SET LOCAL ROLE authenticated;

  v_open_open     := public.set_session_status(v_sid, 'open');
  v_to_closed     := public.set_session_status(v_sid, 'closed');
  v_closed_closed := public.set_session_status(v_sid, 'closed');
  RESET ROLE;

  SELECT closed_at INTO v_closed_at FROM public.sessions WHERE id = v_sid;
  PERFORM set_config('test.sm_closed_at', v_closed_at::text, true);

  SET LOCAL ROLE authenticated;
  v_reopen     := public.set_session_status(v_sid, 'open');
  v_to_ended   := public.set_session_status(v_sid, 'ended');
  v_end_open   := public.set_session_status(v_sid, 'open');
  v_end_closed := public.set_session_status(v_sid, 'closed');
  v_end_ended  := public.set_session_status(v_sid, 'ended');
  v_cl_ended   := public.set_session_status('a2000000-0000-0000-0000-000000000003', 'ended');
  v_exp_open   := public.set_session_status('a2000000-0000-0000-0000-000000000004', 'open');
  RESET ROLE;

  PERFORM set_config('request.jwt.claim.sub', '', true);
  PERFORM set_config('request.jwt.claims', '{}', true);

  PERFORM set_config('test.sm_open_open', v_open_open::text, true);
  PERFORM set_config('test.sm_to_closed', v_to_closed::text, true);
  PERFORM set_config('test.sm_closed_closed', v_closed_closed::text, true);
  PERFORM set_config('test.sm_reopen', v_reopen::text, true);
  PERFORM set_config('test.sm_to_ended', v_to_ended::text, true);
  PERFORM set_config('test.sm_end_open', v_end_open::text, true);
  PERFORM set_config('test.sm_end_closed', v_end_closed::text, true);
  PERFORM set_config('test.sm_end_ended', v_end_ended::text, true);
  PERFORM set_config('test.sm_cl_ended', v_cl_ended::text, true);
  PERFORM set_config('test.sm_exp_open', v_exp_open::text, true);
END;
$$;

SELECT is(current_setting('test.sm_open_open')::jsonb->>'error_code', 'INVALID_TRANSITION'::text, 'open -> open ditolak INVALID_TRANSITION');
SELECT is(current_setting('test.sm_to_closed')::jsonb->'data'->>'status', 'closed'::text, 'open -> closed mengembalikan status closed');
SELECT ok(current_setting('test.sm_closed_at') IS NOT NULL AND current_setting('test.sm_closed_at') <> '', 'open -> closed mengisi closed_at');
SELECT is(current_setting('test.sm_closed_closed')::jsonb->>'error_code', 'INVALID_TRANSITION'::text, 'closed -> closed ditolak INVALID_TRANSITION');

-- Uji grace period 10 menit dari closed_at hasil open -> closed
SELECT is(
  (SELECT submit_allowed FROM app_internal.effective_status(
    'closed', NULL, current_setting('test.sm_closed_at')::timestamptz,
    current_setting('test.sm_closed_at')::timestamptz + interval '5 minutes'
  )),
  true,
  'sesi closed pada +5 menit masih mengizinkan submit (grace 10 menit)'
);

SELECT is(
  (SELECT submit_allowed FROM app_internal.effective_status(
    'closed', NULL, current_setting('test.sm_closed_at')::timestamptz,
    current_setting('test.sm_closed_at')::timestamptz + interval '10 minutes'
  )),
  true,
  'sesi closed tepat di batas +10 menit masih mengizinkan submit'
);

SELECT ok(
  (
    SELECT eff_status = 'closed' AND submit_allowed = false
    FROM app_internal.effective_status(
      'closed', NULL, current_setting('test.sm_closed_at')::timestamptz,
      current_setting('test.sm_closed_at')::timestamptz + interval '10 minutes 1 second'
    )
  ),
  'sesi closed pada +10 menit 1 detik menolak submit tetapi status tetap closed (OQ-08)'
);

SELECT is(current_setting('test.sm_reopen')::jsonb->'data'->>'status', 'open'::text, 'closed -> open mengembalikan status open');
SELECT ok(current_setting('test.sm_reopen')::jsonb->'data'->>'closed_at' IS NULL, 'closed -> open mengosongkan closed_at pada respons');
SELECT ok((current_setting('test.sm_to_ended')::jsonb->'data'->>'ended_at') IS NOT NULL, 'open -> ended mengisi ended_at');
SELECT is(current_setting('test.sm_end_open')::jsonb->>'error_code', 'INVALID_TRANSITION'::text, 'ended -> open ditolak INVALID_TRANSITION');
SELECT is(current_setting('test.sm_end_closed')::jsonb->>'error_code', 'INVALID_TRANSITION'::text, 'ended -> closed ditolak INVALID_TRANSITION');
SELECT is(current_setting('test.sm_end_ended')::jsonb->>'error_code', 'INVALID_TRANSITION'::text, 'ended -> ended ditolak INVALID_TRANSITION');
SELECT is(current_setting('test.sm_cl_ended')::jsonb->'data'->>'status', 'ended'::text, 'closed -> ended berhasil');
SELECT is(current_setting('test.sm_exp_open')::jsonb->>'error_code', 'INVALID_TRANSITION'::text, 'sesi expired > 10 menit (efektif ended) menolak transisi ke open');

-- 4. Finalisasi attempt auto_submitted untuk quiz & non-quiz (7 cek) ------------
DO $$
DECLARE
  v_res_match jsonb;
BEGIN
  PERFORM set_config('request.jwt.claim.sub', 'a0000000-0000-0000-0000-000000000001', true);
  PERFORM set_config('request.jwt.claims', '{"sub":"a0000000-0000-0000-0000-000000000001","role":"authenticated"}', true);
  SET LOCAL ROLE authenticated;
  v_res_match := public.set_session_status(current_setting('test.sm_match_id')::uuid, 'ended');
  RESET ROLE;
  PERFORM set_config('request.jwt.claim.sub', '', true);
  PERFORM set_config('request.jwt.claims', '{}', true);

  PERFORM set_config('test.sm_match_end', v_res_match::text, true);
END;
$$;

SELECT is(
  (current_setting('test.sm_to_ended')::jsonb->'data'->>'finalized_attempts')::int,
  1,
  'quiz ended memfinalisasi tepat 1 attempt in_progress'
);

SELECT is(
  (SELECT status FROM public.attempts WHERE id = 'a4000000-0000-0000-0000-000000000001'),
  'auto_submitted'::text,
  'attempt quiz in_progress berubah menjadi auto_submitted saat sesi ended'
);

SELECT is(
  (SELECT skor_mentah FROM public.attempts WHERE id = 'a4000000-0000-0000-0000-000000000001'),
  100,
  'attempt quiz auto_submitted menyimpan poin yang sudah tercatat di server (100)'
);

SELECT is(
  (SELECT score_percent FROM public.attempts WHERE id = 'a4000000-0000-0000-0000-000000000001'),
  25.00::numeric,
  'attempt quiz auto_submitted menghitung score_percent = 100/400 = 25.00'
);

SELECT is(
  (SELECT accuracy_percent FROM public.attempts WHERE id = 'a4000000-0000-0000-0000-000000000001'),
  25.00::numeric,
  'finalize_attempt membaca content_snapshot->konten (4 soal) sehingga accuracy_percent = 1/4 = 25.00'
);

SELECT ok(
  (
    SELECT status = 'submitted' AND skor_mentah = 300
    FROM public.attempts
    WHERE id = 'a4000000-0000-0000-0000-000000000002'
  ),
  'attempt quiz yang sudah submitted tidak ikut diubah saat sesi ended'
);

SELECT ok(
  (current_setting('test.sm_match_end')::jsonb->'data'->>'finalized_attempts')::int = 1
  AND (
    SELECT status = 'auto_submitted' AND skor_mentah = 0 AND accuracy_percent = 0.00
    FROM public.attempts
    WHERE id = 'a4000000-0000-0000-0000-000000000003'
  ),
  'attempt non-quiz in_progress menjadi auto_submitted dengan skor 0 dan akurasi 0.00'
);

SELECT * FROM finish();

ROLLBACK;
