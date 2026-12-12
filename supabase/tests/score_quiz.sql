-- ============================================================================
-- Tes pgTAP: public.submit_answer (RPC-08, TASK-45 & TASK-46)
-- Menguji hak akses, guard (token, kepemilikan, ITEM_OUT_OF_ORDER, opsi palsu,
-- atomisitas integrity_events), rumus 125 poin / terlambat 100 / salah 0,
-- idempotensi (3x retry = 1 skor), rate limit 60/mnt terisolasi, grace 10 mnt,
-- dan finalisasi otomatis soal ke-10 (80.00% + attempt_finished).
-- ============================================================================

BEGIN;

SELECT plan(22);

-- Fixture guru, aktivitas Kuis 10 soal, 2 sesi (timer 20s & tanpa timer) ------
INSERT INTO auth.users (id, raw_user_meta_data)
VALUES ('c0000000-0000-0000-0000-000000000001', '{"role":"guru","nama":"Guru Kuis"}'::jsonb);

INSERT INTO public.activities (id, teacher_id, judul, jenis_konten, konten, pengaturan, status)
VALUES (
  'c1000000-0000-0000-0000-000000000001',
  'c0000000-0000-0000-0000-000000000001',
  'Kuis 10 Soal Skor',
  'qa',
  (
    SELECT jsonb_agg(
      jsonb_build_object(
        'item_id', 'q' || g,
        'pertanyaan', 'Soal nomor ' || g,
        'opsi', jsonb_build_array(
          jsonb_build_object('choice_id', 'c1', 'teks', 'Benar ' || g, 'is_correct', true),
          jsonb_build_object('choice_id', 'c2', 'teks', 'Salah ' || g, 'is_correct', false)
        )
      )
      ORDER BY g
    )
    FROM generate_series(1, 10) AS g
  ),
  '{}'::jsonb,
  'siap'
);

-- Buka sesi ber-timer (s_timer), sesi tanpa timer (s_notimer), & sesi grace (s_grace)
DO $$
DECLARE
  v_s_timer jsonb;
  v_s_notimer jsonb;
  v_s_grace jsonb;
  v_p1 jsonb;
  v_p2 jsonb;
  v_p3 jsonb;
  v_p4 jsonb;
  v_a1 jsonb;
  v_a2 jsonb;
  v_a3 jsonb;
  v_a4 jsonb;
BEGIN
  PERFORM set_config('request.jwt.claim.sub', 'c0000000-0000-0000-0000-000000000001', true);
  PERFORM set_config('request.jwt.claims', '{"sub":"c0000000-0000-0000-0000-000000000001","role":"authenticated"}', true);
  SET LOCAL ROLE authenticated;

  v_s_timer   := public.create_session('c1000000-0000-0000-0000-000000000001', 'quiz', '{"timer_detik":20,"acak_soal":false,"acak_opsi":false}'::jsonb, 'ketat');
  v_s_notimer := public.create_session('c1000000-0000-0000-0000-000000000001', 'quiz', '{"timer_detik":null,"acak_soal":false,"acak_opsi":false}'::jsonb, 'standar');
  v_s_grace   := public.create_session('c1000000-0000-0000-0000-000000000001', 'quiz', '{"timer_detik":20,"acak_soal":false,"acak_opsi":false}'::jsonb, 'standar');
  RESET ROLE;
  PERFORM set_config('request.jwt.claim.sub', '', true);
  PERFORM set_config('request.jwt.claims', '{}', true);

  SET LOCAL ROLE anon;
  v_p1 := public.join_session(v_s_timer->'data'->>'kode', 'Siswa Timer 1', 'Timer1', 'c5000000-0000-0000-0000-000000000001', true);
  v_p2 := public.join_session(v_s_timer->'data'->>'kode', 'Siswa Timer 2', 'Timer2', 'c5000000-0000-0000-0000-000000000002', true);
  v_p3 := public.join_session(v_s_notimer->'data'->>'kode', 'Siswa Penuh', 'Penuh', 'c5000000-0000-0000-0000-000000000003', true);
  v_p4 := public.join_session(v_s_grace->'data'->>'kode', 'Siswa Grace', 'Grace', 'c5000000-0000-0000-0000-000000000004', true);

  v_a1 := public.start_attempt(v_p1->'data'->>'participant_token');
  v_a2 := public.start_attempt(v_p2->'data'->>'participant_token');
  v_a3 := public.start_attempt(v_p3->'data'->>'participant_token');
  v_a4 := public.start_attempt(v_p4->'data'->>'participant_token');
  RESET ROLE;

  PERFORM set_config('test.sq_s_grace_id', v_s_grace->'data'->>'session_id', true);
  PERFORM set_config('test.sq_p1_tok', v_p1->'data'->>'participant_token', true);
  PERFORM set_config('test.sq_p2_tok', v_p2->'data'->>'participant_token', true);
  PERFORM set_config('test.sq_p3_id',  v_p3->'data'->>'participant_id', true);
  PERFORM set_config('test.sq_p3_tok', v_p3->'data'->>'participant_token', true);
  PERFORM set_config('test.sq_p4_tok', v_p4->'data'->>'participant_token', true);
  PERFORM set_config('test.sq_a1_id',  v_a1->'data'->>'attempt_id', true);
  PERFORM set_config('test.sq_a2_id',  v_a2->'data'->>'attempt_id', true);
  PERFORM set_config('test.sq_a3_id',  v_a3->'data'->>'attempt_id', true);
  PERFORM set_config('test.sq_a4_id',  v_a4->'data'->>'attempt_id', true);
END;
$$;

-- 1. Hak akses EXECUTE (2 cek) ------------------------------------------------
SELECT ok(has_function_privilege('anon', 'public.submit_answer(text,uuid,text,text,uuid,jsonb)', 'EXECUTE'), 'anon memiliki EXECUTE pada submit_answer');
SELECT ok(has_function_privilege('authenticated', 'public.submit_answer(text,uuid,text,text,uuid,jsonb)', 'EXECUTE'), 'authenticated memiliki EXECUTE pada submit_answer');

-- 2. Guard: token, kepemilikan, urutan, opsi palsu, & atomisitas integritas (5 cek)
DO $$
DECLARE
  v_a1 uuid := current_setting('test.sq_a1_id')::uuid;
  v_p1 text := current_setting('test.sq_p1_tok');
  v_p2 text := current_setting('test.sq_p2_tok');
  v_bad_tok jsonb;
  v_other jsonb;
  v_ooo jsonb;
  v_bad_opt jsonb;
  v_bad_int jsonb;
BEGIN
  SET LOCAL ROLE anon;
  v_bad_tok := public.submit_answer('token-palsu', v_a1, 'q1', 'c1', gen_random_uuid());
  v_other   := public.submit_answer(v_p2, v_a1, 'q1', 'c1', gen_random_uuid());
  v_ooo     := public.submit_answer(v_p1, v_a1, 'q2', 'c1', gen_random_uuid());
  v_bad_opt := public.submit_answer(v_p1, v_a1, 'q1', 'c99', gen_random_uuid());
  -- Event integritas server-only dari klien harus gagal atomik tanpa memajukan q1
  v_bad_int := public.submit_answer(v_p1, v_a1, 'q1', 'c1', gen_random_uuid(), '[{"jenis":"reaksi_tak_wajar"}]'::jsonb);
  RESET ROLE;

  PERFORM set_config('test.sq_bad_tok', v_bad_tok::text, true);
  PERFORM set_config('test.sq_other', v_other::text, true);
  PERFORM set_config('test.sq_ooo', v_ooo::text, true);
  PERFORM set_config('test.sq_bad_opt', v_bad_opt::text, true);
  PERFORM set_config('test.sq_bad_int', v_bad_int::text, true);
END;
$$;

SELECT is(current_setting('test.sq_bad_tok')::jsonb->>'error_code', 'INVALID_PARTICIPANT_TOKEN'::text, 'token salah -> INVALID_PARTICIPANT_TOKEN');
SELECT is(current_setting('test.sq_other')::jsonb->>'error_code', 'ATTEMPT_NOT_FOUND'::text, 'attempt milik peserta lain -> ATTEMPT_NOT_FOUND');
SELECT is(current_setting('test.sq_ooo')::jsonb->>'error_code', 'ITEM_OUT_OF_ORDER'::text, 'menjawab q2 saat q1 aktif -> ITEM_OUT_OF_ORDER');
SELECT is(current_setting('test.sq_bad_opt')::jsonb->>'error_code', 'VALIDATION_ERROR'::text, 'choice_id tidak ada di opsi -> VALIDATION_ERROR');
SELECT ok(
  current_setting('test.sq_bad_int')::jsonb->>'error_code' = 'VALIDATION_ERROR'
  AND (
    SELECT server_answered_at IS NULL
    FROM public.attempt_answers
    WHERE attempt_id = current_setting('test.sq_a1_id')::uuid AND item_ref = 'q1'
  ),
  'event integritas invalid ditolak VALIDATION_ERROR secara atomik tanpa menandai q1 terjawab'
);

-- 3. Penilaian Kuis via RPC: 125 poin, terlambat 100, salah 0, no leak (5 cek)
-- Set server_started_at q1 mundur 10.4 detik -> (10400 - 500 = 9900ms) -> sisa 10.1/20s -> 100 + floor(25.25) = 125
UPDATE public.attempt_answers
SET server_started_at = clock_timestamp() - interval '10400 milliseconds'
WHERE attempt_id = current_setting('test.sq_a1_id')::uuid AND item_ref = 'q1';

DO $$
DECLARE
  v_a1 uuid := current_setting('test.sq_a1_id')::uuid;
  v_p1 text := current_setting('test.sq_p1_tok');
  v_k1 uuid := 'c8000000-0000-0000-0000-000000000001';
  v_r1 jsonb;
  v_r1_retry2 jsonb;
  v_r1_retry3 jsonb;
  v_r2 jsonb;
  v_r3 jsonb;
BEGIN
  SET LOCAL ROLE anon;
  v_r1        := public.submit_answer(v_p1, v_a1, 'q1', 'c1', v_k1, '[{"jenis":"tab_tersembunyi"}]'::jsonb);
  -- Retry 2x lagi dengan idempotency_key sama
  v_r1_retry2 := public.submit_answer(v_p1, v_a1, 'q1', 'c1', v_k1);
  v_r1_retry3 := public.submit_answer(v_p1, v_a1, 'q1', 'c1', v_k1);
  RESET ROLE;

  -- q2 terlambat (25 detik dari timer 20 detik) -> bonus 0 = 100 poin
  UPDATE public.attempt_answers
  SET server_started_at = clock_timestamp() - interval '25 seconds'
  WHERE attempt_id = v_a1 AND item_ref = 'q2';

  SET LOCAL ROLE anon;
  v_r2 := public.submit_answer(v_p1, v_a1, 'q2', 'c1', gen_random_uuid());
  -- q3 dijawab salah -> 0 poin
  v_r3 := public.submit_answer(v_p1, v_a1, 'q3', 'c2', gen_random_uuid());
  RESET ROLE;

  PERFORM set_config('test.sq_r1', v_r1::text, true);
  PERFORM set_config('test.sq_r1_retry2', v_r1_retry2::text, true);
  PERFORM set_config('test.sq_r1_retry3', v_r1_retry3::text, true);
  PERFORM set_config('test.sq_r2', v_r2::text, true);
  PERFORM set_config('test.sq_r3', v_r3::text, true);
END;
$$;

SELECT ok(
  (current_setting('test.sq_r1')::jsonb->>'ok')::boolean IS TRUE
  AND (current_setting('test.sq_r1')::jsonb->'data'->>'is_correct')::boolean IS TRUE
  AND (current_setting('test.sq_r1')::jsonb->'data'->>'poin')::int = 125,
  'jawaban benar sisa ~10 dari 20 detik memberi tepat 125 poin'
);

SELECT is(
  current_setting('test.sq_r1')::jsonb->'data'->>'correct_choice_id',
  'c1'::text,
  'correct_choice_id dikembalikan setelah soal dijawab'
);

SELECT ok(
  current_setting('test.sq_r1')::jsonb->'data'->'next'->>'item_id' = 'q2'
  AND position('is_correct' IN (current_setting('test.sq_r1')::jsonb->'data'->'next')::text) = 0,
  'soal berikutnya (next) tidak memuat kunci is_correct'
);

SELECT is(
  (current_setting('test.sq_r2')::jsonb->'data'->>'poin')::int,
  100,
  'jawaban benar yang terlambat lewat 20 detik tetap diterima dengan bonus 0 (= 100 poin)'
);

SELECT ok(
  (current_setting('test.sq_r3')::jsonb->'data'->>'is_correct')::boolean IS FALSE
  AND (current_setting('test.sq_r3')::jsonb->'data'->>'poin')::int = 0,
  'jawaban salah memberi is_correct = false dan poin = 0'
);

-- 4. Idempotensi (3x retry = 1 skor), rate limit 60/mnt, & grace 10 mnt (5 cek)
SELECT ok(
  current_setting('test.sq_r1_retry2')::jsonb = current_setting('test.sq_r1')::jsonb
  AND current_setting('test.sq_r1_retry3')::jsonb = current_setting('test.sq_r1')::jsonb,
  '3x pemanggilan dengan idempotency_key sama mengembalikan respons identik'
);

SELECT is(
  (SELECT penalty_weight_total FROM public.attempts WHERE id = current_setting('test.sq_a1_id')::uuid),
  1,
  'event integritas tab_tersembunyi pada retry idempoten hanya diproses 1x (bobot = 1)'
);

-- Uji rate limit 60/mnt untuk p2 (token spam) & isolasi p1 tetap lolos
DO $$
DECLARE
  i int;
  v_a2 uuid := current_setting('test.sq_a2_id')::uuid;
  v_p2 text := current_setting('test.sq_p2_tok');
  v_p1 text := current_setting('test.sq_p1_tok');
  v_a1 uuid := current_setting('test.sq_a1_id')::uuid;
  v_61 jsonb;
  v_p1_ok jsonb;
  v_grace_late jsonb;
BEGIN
  SET LOCAL ROLE anon;
  -- Kirim 60 request dengan item out-of-order (menghabiskan kuota 60/mnt untuk p2)
  FOR i IN 1..60 LOOP
    PERFORM public.submit_answer(v_p2, v_a2, 'q9', 'c1', gen_random_uuid());
  END LOOP;
  v_61 := public.submit_answer(v_p2, v_a2, 'q1', 'c1', gen_random_uuid());
  -- Peserta lain (p1) di sesi sama tidak terganggu
  v_p1_ok := public.submit_answer(v_p1, v_a1, 'q4', 'c1', gen_random_uuid());
  RESET ROLE;

  -- Simulasikan sesi grace ditutup 11 menit lalu (lewat grace 10 menit -> SESSION_ENDED)
  UPDATE public.sessions
  SET status = 'closed', closed_at = clock_timestamp() - interval '11 minutes'
  WHERE id = current_setting('test.sq_s_grace_id')::uuid;

  SET LOCAL ROLE anon;
  v_grace_late := public.submit_answer(
    current_setting('test.sq_p4_tok'),
    current_setting('test.sq_a4_id')::uuid,
    'q1', 'c1', gen_random_uuid()
  );
  RESET ROLE;

  PERFORM set_config('test.sq_rl61', v_61::text, true);
  PERFORM set_config('test.sq_p1_ok', v_p1_ok::text, true);
  PERFORM set_config('test.sq_grace_late', v_grace_late::text, true);
END;
$$;

SELECT is(current_setting('test.sq_rl61')::jsonb->>'error_code', 'RATE_LIMIT_EXCEEDED'::text, 'submit ke-61 dalam 1 menit ditolak RATE_LIMIT_EXCEEDED');
SELECT is((current_setting('test.sq_p1_ok')::jsonb->>'ok')::boolean, true, 'rate limit terisolasi per token: peserta lain tetap lolos');
SELECT is(current_setting('test.sq_grace_late')::jsonb->>'error_code', 'SESSION_ENDED'::text, 'submit pada sesi closed lewat grace 10 menit ditolak SESSION_ENDED');

-- 5. Finalisasi 10 soal tanpa timer (8 benar, 2 salah -> 80.00%) (5 cek) ------
DO $$
DECLARE
  i int;
  v_a3 uuid := current_setting('test.sq_a3_id')::uuid;
  v_p3 text := current_setting('test.sq_p3_tok');
  v_last jsonb;
  v_after jsonb;
BEGIN
  SET LOCAL ROLE anon;
  FOR i IN 1..10 LOOP
    v_last := public.submit_answer(
      v_p3,
      v_a3,
      'q' || i,
      CASE WHEN i <= 8 THEN 'c1' ELSE 'c2' END,
      gen_random_uuid()
    );
  END LOOP;
  v_after := public.submit_answer(v_p3, v_a3, 'q10', 'c1', gen_random_uuid());
  RESET ROLE;

  PERFORM set_config('test.sq_last', v_last::text, true);
  PERFORM set_config('test.sq_after', v_after::text, true);
END;
$$;

SELECT ok(
  (current_setting('test.sq_last')::jsonb->'data'->>'finished')::boolean IS TRUE
  AND jsonb_typeof(current_setting('test.sq_last')::jsonb->'data'->'next') = 'null',
  'soal ke-10 mengembalikan finished = true dan next = null'
);

SELECT is(
  (current_setting('test.sq_last')::jsonb->'data'->'summary'->>'skor_mentah')::int,
  800,
  '8 benar dari 10 soal tanpa timer menghasilkan summary.skor_mentah = 800'
);

SELECT ok(
  (current_setting('test.sq_last')::jsonb->'data'->'summary'->>'score_percent')::numeric = 80.00
  AND (current_setting('test.sq_last')::jsonb->'data'->'summary'->>'accuracy_percent')::numeric = 80.00,
  'summary.score_percent dan summary.accuracy_percent bernilai 80.00'
);

SELECT is(
  (
    SELECT count(*)::int
    FROM public.analytics_events
    WHERE event_name = 'attempt_finished'
      AND participant_id = current_setting('test.sq_p3_id')::uuid
  ),
  1,
  'soal terakhir mencatat tepat 1 event attempt_finished di analytics_events'
);

SELECT is(
  current_setting('test.sq_after')::jsonb->>'error_code',
  'ATTEMPT_ALREADY_SUBMITTED'::text,
  'submit_answer dengan key baru setelah attempt selesai ditolak ATTEMPT_ALREADY_SUBMITTED'
);

SELECT * FROM finish();

ROLLBACK;
