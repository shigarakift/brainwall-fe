-- ============================================================================
-- Tes pgTAP: public.start_attempt (RPC-06, TASK-43) &
--            public.get_attempt_state (RPC-07, TASK-44)
-- Menguji hak akses, token guard, mulai/resume idempoten Kuis, max_score,
-- nol kebocoran is_correct, seed pengacakan soal/opsi, pemulihan di soal ke-5
-- tanpa mengubah server_started_at, sesi closed/ended, & izinkan_main_ulang.
-- ============================================================================

BEGIN;

SELECT plan(38);

-- Fixture guru, aktivitas Kuis 10 soal, 2 sesi via create_session, & peserta --
INSERT INTO auth.users (id, raw_user_meta_data)
VALUES ('b0000000-0000-0000-0000-000000000001', '{"role":"guru","nama":"Guru Attempt"}'::jsonb);

INSERT INTO public.activities (id, teacher_id, judul, jenis_konten, konten, pengaturan, status)
VALUES (
  'b1000000-0000-0000-0000-000000000001',
  'b0000000-0000-0000-0000-000000000001',
  'Kuis 10 Soal Attempt',
  'qa',
  (
    SELECT jsonb_agg(
      jsonb_build_object(
        'item_id', 'q' || g,
        'pertanyaan', 'Pertanyaan nomor ' || g,
        'gambar_url', CASE WHEN g = 1 THEN 'https://example.com/q1.webp' ELSE NULL END,
        'opsi', jsonb_build_array(
          jsonb_build_object('choice_id', 'c1', 'teks', 'Opsi Benar ' || g, 'is_correct', true),
          jsonb_build_object('choice_id', 'c2', 'teks', 'Opsi Salah A ' || g, 'is_correct', false),
          jsonb_build_object('choice_id', 'c3', 'teks', 'Opsi Salah B ' || g, 'is_correct', false)
        )
      )
      ORDER BY g
    )
    FROM generate_series(1, 10) AS g
  ),
  '{}'::jsonb,
  'siap'
);

-- Buka 2 sesi Kuis lewat create_session + daftarkan 3 peserta lewat join_session
DO $$
DECLARE
  v_s1 jsonb;
  v_s2 jsonb;
  v_p1 jsonb;
  v_p2 jsonb;
  v_p3 jsonb;
BEGIN
  PERFORM set_config('request.jwt.claim.sub', 'b0000000-0000-0000-0000-000000000001', true);
  PERFORM set_config('request.jwt.claims', '{"sub":"b0000000-0000-0000-0000-000000000001","role":"authenticated"}', true);
  SET LOCAL ROLE authenticated;

  v_s1 := public.create_session(
    'b1000000-0000-0000-0000-000000000001',
    'quiz',
    '{"timer_detik":20,"izinkan_main_ulang":false,"acak_soal":false,"acak_opsi":false}'::jsonb
  );
  v_s2 := public.create_session(
    'b1000000-0000-0000-0000-000000000001',
    'quiz',
    '{"timer_detik":null,"izinkan_main_ulang":true,"acak_soal":true,"acak_opsi":true}'::jsonb
  );
  RESET ROLE;
  PERFORM set_config('request.jwt.claim.sub', '', true);
  PERFORM set_config('request.jwt.claims', '{}', true);

  SET LOCAL ROLE anon;
  v_p1 := public.join_session(v_s1->'data'->>'kode', 'Siswa Satu', 'Satu', 'b5000000-0000-0000-0000-000000000001', true);
  v_p2 := public.join_session(v_s1->'data'->>'kode', 'Siswa Dua', 'Dua', 'b5000000-0000-0000-0000-000000000002', true);
  v_p3 := public.join_session(v_s2->'data'->>'kode', 'Siswa Tiga', 'Tiga', 'b5000000-0000-0000-0000-000000000003', true);
  RESET ROLE;

  PERFORM set_config('test.at_s1_id', v_s1->'data'->>'session_id', true);
  PERFORM set_config('test.at_s2_id', v_s2->'data'->>'session_id', true);
  PERFORM set_config('test.at_p1_id', v_p1->'data'->>'participant_id', true);
  PERFORM set_config('test.at_p1_tok', v_p1->'data'->>'participant_token', true);
  PERFORM set_config('test.at_p2_tok', v_p2->'data'->>'participant_token', true);
  PERFORM set_config('test.at_p3_id', v_p3->'data'->>'participant_id', true);
  PERFORM set_config('test.at_p3_tok', v_p3->'data'->>'participant_token', true);
END;
$$;

-- 1. Hak akses EXECUTE (4 cek) ------------------------------------------------
SELECT ok(has_function_privilege('anon', 'public.start_attempt(text)', 'EXECUTE'), 'anon memiliki EXECUTE pada start_attempt');
SELECT ok(has_function_privilege('authenticated', 'public.start_attempt(text)', 'EXECUTE'), 'authenticated memiliki EXECUTE pada start_attempt');
SELECT ok(has_function_privilege('anon', 'public.get_attempt_state(text,uuid)', 'EXECUTE'), 'anon memiliki EXECUTE pada get_attempt_state');
SELECT ok(has_function_privilege('authenticated', 'public.get_attempt_state(text,uuid)', 'EXECUTE'), 'authenticated memiliki EXECUTE pada get_attempt_state');

-- 2. start_attempt: token guard, mulai Kuis, nol is_correct, resume, seed (10 cek)
DO $$
DECLARE
  v_null_tok jsonb;
  v_bad_tok jsonb;
  v_start1 jsonb;
  v_resume1 jsonb;
  v_start3 jsonb;
BEGIN
  SET LOCAL ROLE anon;
  v_null_tok := public.start_attempt(NULL);
  v_bad_tok  := public.start_attempt('token-tidak-valid-sama-sekali');
  v_start1   := public.start_attempt(current_setting('test.at_p1_tok'));
  v_resume1  := public.start_attempt(current_setting('test.at_p1_tok'));
  v_start3   := public.start_attempt(current_setting('test.at_p3_tok'));
  RESET ROLE;

  PERFORM set_config('test.at_null_tok', v_null_tok::text, true);
  PERFORM set_config('test.at_bad_tok', v_bad_tok::text, true);
  PERFORM set_config('test.at_start1', v_start1::text, true);
  PERFORM set_config('test.at_resume1', v_resume1::text, true);
  PERFORM set_config('test.at_start3', v_start3::text, true);
END;
$$;

SELECT is(current_setting('test.at_null_tok')::jsonb->>'error_code', 'INVALID_PARTICIPANT_TOKEN'::text, 'start_attempt(NULL) -> INVALID_PARTICIPANT_TOKEN');
SELECT is(current_setting('test.at_bad_tok')::jsonb->>'error_code', 'INVALID_PARTICIPANT_TOKEN'::text, 'start_attempt token salah -> INVALID_PARTICIPANT_TOKEN');

SELECT ok(
  (current_setting('test.at_start1')::jsonb->>'ok')::boolean IS TRUE
  AND current_setting('test.at_start1')::jsonb->'data'->>'game_type' = 'quiz',
  'start_attempt Kuis valid mengembalikan ok = true dan game_type = quiz'
);

SELECT ok(
  (current_setting('test.at_start1')::jsonb->'data'->>'total_items')::int = 10
  AND (current_setting('test.at_start1')::jsonb->'data'->>'max_score')::int = 1500,
  'Kuis 10 soal dengan timer_detik=20 memiliki total_items=10 dan max_score=1500'
);

SELECT ok(
  current_setting('test.at_start1')::jsonb->'data'->'current'->>'item_id' = 'q1'
  AND current_setting('test.at_start1')::jsonb->'data'->'current'->>'gambar_url' = 'https://example.com/q1.webp'
  AND (current_setting('test.at_start1')::jsonb->'data'->'current'->>'timer_detik')::int = 20,
  'soal pertama menyertakan item_id, gambar_url, dan timer_detik'
);

SELECT ok(
  position('is_correct' IN current_setting('test.at_start1')) = 0
  AND NOT EXISTS (
    SELECT 1
    FROM jsonb_array_elements(current_setting('test.at_start1')::jsonb->'data'->'current'->'opsi') AS o
    WHERE (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(o) AS k) <> ARRAY['choice_id', 'teks']::text[]
  ),
  'payload opsi Kuis strict hanya berisi {choice_id, teks} tanpa bocor is_correct'
);

SELECT ok(
  (
    SELECT count(*) = 1
       AND bool_and(server_started_at IS NOT NULL AND server_answered_at IS NULL)
    FROM public.attempt_answers
    WHERE attempt_id = (current_setting('test.at_start1')::jsonb->'data'->>'attempt_id')::uuid
      AND item_ref = 'q1'
  ),
  'start_attempt membuat baris attempt_answers soal ke-1 dengan server_started_at'
);

SELECT is(
  (
    SELECT count(*)::int
    FROM public.analytics_events
    WHERE event_name = 'attempt_started'
      AND participant_id = current_setting('test.at_p1_id')::uuid
  ),
  1,
  'start_attempt mencatat tepat 1 event attempt_started (tidak dobel saat resume)'
);

SELECT ok(
  (current_setting('test.at_resume1')::jsonb->'data'->>'attempt_id') = (current_setting('test.at_start1')::jsonb->'data'->>'attempt_id')
  AND (SELECT count(*) FROM public.attempts WHERE participant_id = current_setting('test.at_p1_id')::uuid) = 1,
  'panggilan start_attempt kedua bersifat idempoten (resume attempt yang sama)'
);

SELECT ok(
  (current_setting('test.at_start3')::jsonb->'data'->>'max_score')::int = 1000
  AND jsonb_typeof(current_setting('test.at_start3')::jsonb->'data'->'current'->'timer_detik') = 'null'
  AND (
    SELECT length(state->>'seed') = 16
       AND jsonb_array_length(state->'item_order') = 10
       AND jsonb_typeof(state->'option_orders') = 'object'
    FROM public.attempts
    WHERE id = (current_setting('test.at_start3')::jsonb->'data'->>'attempt_id')::uuid
  ),
  'Kuis tanpa timer & acak_soal/acak_opsi menyimpan seed, item_order (10), dan option_orders dengan max_score=1000'
);

-- 3. get_attempt_state: pemulihan di soal ke-5 dari 10 (8 cek) ----------------
-- Simulasikan p1 sudah menjawab q1..q4 dan kini berada di soal ke-5 (q5, index 4)
UPDATE public.attempt_answers
SET is_correct = true, poin = 120, server_answered_at = clock_timestamp() - interval '40 seconds'
WHERE attempt_id = (current_setting('test.at_start1')::jsonb->'data'->>'attempt_id')::uuid
  AND item_ref = 'q1';

DO $$
DECLARE
  v_att_id uuid := (current_setting('test.at_start1')::jsonb->'data'->>'attempt_id')::uuid;
  v_q5_started timestamptz := date_trunc('second', clock_timestamp() - interval '2 minutes');
  v_old_act timestamptz := date_trunc('second', clock_timestamp() - interval '5 minutes');
BEGIN
  INSERT INTO public.attempt_answers (attempt_id, item_ref, is_correct, poin, server_started_at, server_answered_at)
  VALUES
    (v_att_id, 'q2', true, 120, clock_timestamp() - interval '39 seconds', clock_timestamp() - interval '30 seconds'),
    (v_att_id, 'q3', false, 0,  clock_timestamp() - interval '29 seconds', clock_timestamp() - interval '20 seconds'),
    (v_att_id, 'q4', true, 110, clock_timestamp() - interval '19 seconds', clock_timestamp() - interval '10 seconds'),
    (v_att_id, 'q5', NULL, 0,   v_q5_started, NULL);

  UPDATE public.attempts
  SET state = state || jsonb_build_object(
    'current_index', 4,
    'last_activity_at', v_old_act
  )
  WHERE id = v_att_id;

  PERFORM set_config('test.q5_started', v_q5_started::text, true);
  PERFORM set_config('test.old_act', v_old_act::text, true);
END;
$$;

DO $$
DECLARE
  v_att_id uuid := (current_setting('test.at_start1')::jsonb->'data'->>'attempt_id')::uuid;
  v_bad_tok jsonb;
  v_other_tok jsonb;
  v_st1 jsonb;
  v_st2 jsonb;
BEGIN
  SET LOCAL ROLE anon;
  v_bad_tok   := public.get_attempt_state('token-salah', v_att_id);
  v_other_tok := public.get_attempt_state(current_setting('test.at_p2_tok'), v_att_id);
  v_st1       := public.get_attempt_state(current_setting('test.at_p1_tok'), v_att_id);
  v_st2       := public.get_attempt_state(current_setting('test.at_p1_tok'), v_att_id);
  RESET ROLE;

  PERFORM set_config('test.gas_bad_tok', v_bad_tok::text, true);
  PERFORM set_config('test.gas_other_tok', v_other_tok::text, true);
  PERFORM set_config('test.gas_st1', v_st1::text, true);
  PERFORM set_config('test.gas_st2', v_st2::text, true);
END;
$$;

SELECT is(current_setting('test.gas_bad_tok')::jsonb->>'error_code', 'INVALID_PARTICIPANT_TOKEN'::text, 'get_attempt_state token salah -> INVALID_PARTICIPANT_TOKEN');
SELECT is(current_setting('test.gas_other_tok')::jsonb->>'error_code', 'ATTEMPT_NOT_FOUND'::text, 'get_attempt_state menolak attempt milik peserta lain -> ATTEMPT_NOT_FOUND');

SELECT ok(
  (current_setting('test.gas_st1')::jsonb->>'ok')::boolean IS TRUE
  AND current_setting('test.gas_st1')::jsonb->'data'->>'game_type' = 'quiz'
  AND current_setting('test.gas_st1')::jsonb->'data'->>'status' = 'in_progress',
  'get_attempt_state mengembalikan ok=true, game_type=quiz, status=in_progress'
);

SELECT ok(
  (current_setting('test.gas_st1')::jsonb->'data'->>'answered_count')::int = 4
  AND (current_setting('test.gas_st1')::jsonb->'data'->>'total_items')::int = 10,
  'get_attempt_state melaporkan answered_count=4 dan total_items=10'
);

SELECT ok(
  current_setting('test.gas_st1')::jsonb->'data'->'current'->>'item_id' = 'q5'
  AND position('is_correct' IN current_setting('test.gas_st1')) = 0,
  'get_attempt_state memulihkan soal ke-5 (q5) tanpa membocorkan is_correct'
);

SELECT is(
  current_setting('test.gas_st2')::jsonb->'data'->'current'->>'item_id',
  'q5'::text,
  'pemanggilan get_attempt_state kedua tetap mengembalikan soal ke-5 yang sama'
);

SELECT is(
  (
    SELECT server_started_at
    FROM public.attempt_answers
    WHERE attempt_id = (current_setting('test.at_start1')::jsonb->'data'->>'attempt_id')::uuid
      AND item_ref = 'q5'
  ),
  current_setting('test.q5_started')::timestamptz,
  'get_attempt_state tidak mengubah server_started_at soal aktif'
);

SELECT ok(
  (
    SELECT (state->>'last_activity_at')::timestamptz > current_setting('test.old_act')::timestamptz
    FROM public.attempts
    WHERE id = (current_setting('test.at_start1')::jsonb->'data'->>'attempt_id')::uuid
  ),
  'get_attempt_state memperbarui state.last_activity_at'
);

-- 4. Sesi closed/ended & aturan izinkan_main_ulang (6 cek) --------------------
DO $$
DECLARE
  v_s1 uuid := current_setting('test.at_s1_id')::uuid;
  v_att1 uuid := (current_setting('test.at_start1')::jsonb->'data'->>'attempt_id')::uuid;
  v_att3 uuid := (current_setting('test.at_start3')::jsonb->'data'->>'attempt_id')::uuid;
  v_p1_closed jsonb;
  v_p2_closed jsonb;
  v_p1_max jsonb;
  v_p3_again jsonb;
  v_p2_ended jsonb;
  v_p1_gas_ended jsonb;
BEGIN
  -- Guru tutup sesi s1
  PERFORM set_config('request.jwt.claim.sub', 'b0000000-0000-0000-0000-000000000001', true);
  PERFORM set_config('request.jwt.claims', '{"sub":"b0000000-0000-0000-0000-000000000001","role":"authenticated"}', true);
  SET LOCAL ROLE authenticated;
  PERFORM public.set_session_status(v_s1, 'closed');
  RESET ROLE;

  -- Saat closed (dalam grace 10 mnt): p1 boleh resume, p2 (baru) ditolak SESSION_CLOSED
  SET LOCAL ROLE anon;
  v_p1_closed := public.start_attempt(current_setting('test.at_p1_tok'));
  v_p2_closed := public.start_attempt(current_setting('test.at_p2_tok'));
  RESET ROLE;

  -- Guru buka lagi s1, lalu finalisasi attempt p1 & p3
  SET LOCAL ROLE authenticated;
  PERFORM public.set_session_status(v_s1, 'open');
  RESET ROLE;

  PERFORM app_internal.finalize_attempt(v_att1, 'submitted');
  PERFORM app_internal.finalize_attempt(v_att3, 'submitted');

  -- p1 (izinkan_main_ulang=false) -> MAX_ATTEMPTS_REACHED; p3 (true) -> attempt_no=2
  SET LOCAL ROLE anon;
  v_p1_max   := public.start_attempt(current_setting('test.at_p1_tok'));
  v_p3_again := public.start_attempt(current_setting('test.at_p3_tok'));
  RESET ROLE;

  -- Guru akhiri s1 -> p2 ditolak SESSION_ENDED, p1 tetap bisa baca get_attempt_state (summary)
  SET LOCAL ROLE authenticated;
  PERFORM public.set_session_status(v_s1, 'ended');
  RESET ROLE;
  PERFORM set_config('request.jwt.claim.sub', '', true);
  PERFORM set_config('request.jwt.claims', '{}', true);

  SET LOCAL ROLE anon;
  v_p2_ended     := public.start_attempt(current_setting('test.at_p2_tok'));
  v_p1_gas_ended := public.get_attempt_state(current_setting('test.at_p1_tok'), v_att1);
  RESET ROLE;

  PERFORM set_config('test.at_p1_closed', v_p1_closed::text, true);
  PERFORM set_config('test.at_p2_closed', v_p2_closed::text, true);
  PERFORM set_config('test.at_p1_max', v_p1_max::text, true);
  PERFORM set_config('test.at_p3_again', v_p3_again::text, true);
  PERFORM set_config('test.at_p2_ended', v_p2_ended::text, true);
  PERFORM set_config('test.at_p1_gas_ended', v_p1_gas_ended::text, true);
END;
$$;

SELECT ok(
  (current_setting('test.at_p1_closed')::jsonb->>'ok')::boolean IS TRUE
  AND (current_setting('test.at_p1_closed')::jsonb->'data'->>'attempt_id') = (current_setting('test.at_start1')::jsonb->'data'->>'attempt_id'),
  'peserta yang sudah in_progress tetap boleh resume saat sesi closed dalam grace 10 menit'
);

SELECT is(
  current_setting('test.at_p2_closed')::jsonb->>'error_code',
  'SESSION_CLOSED'::text,
  'peserta tanpa attempt aktif ditolak SESSION_CLOSED saat sesi closed'
);

SELECT is(
  current_setting('test.at_p1_max')::jsonb->>'error_code',
  'MAX_ATTEMPTS_REACHED'::text,
  'izinkan_main_ulang=false menolak attempt baru setelah submitted -> MAX_ATTEMPTS_REACHED'
);

SELECT ok(
  (current_setting('test.at_p3_again')::jsonb->>'ok')::boolean IS TRUE
  AND (
    SELECT attempt_no = 2
    FROM public.attempts
    WHERE id = (current_setting('test.at_p3_again')::jsonb->'data'->>'attempt_id')::uuid
  ),
  'izinkan_main_ulang=true mengizinkan memulai attempt_no=2 setelah submitted'
);

SELECT is(
  current_setting('test.at_p2_ended')::jsonb->>'error_code',
  'SESSION_ENDED'::text,
  'start_attempt pada sesi ended ditolak SESSION_ENDED'
);

SELECT ok(
  (current_setting('test.at_p1_gas_ended')::jsonb->>'ok')::boolean IS TRUE
  AND jsonb_typeof(current_setting('test.at_p1_gas_ended')::jsonb->'data'->'current') = 'null'
  AND current_setting('test.at_p1_gas_ended')::jsonb->'data'->'summary'->>'status' = 'submitted',
  'get_attempt_state tetap boleh dibaca setelah sesi ended dan mengembalikan summary skor'
);

-- ============================================================================
-- BAGIAN 5: public.submit_attempt (RPC-09, TASK-47 — 10 cek)
-- Menguji hak akses, durasi server & dugaan_spoofing (> 3 dtk),
-- validasi auto_integrity (ditolak vs diterima), & idempotensi.
-- ============================================================================

SELECT ok(has_function_privilege('anon', 'public.submit_attempt(text,uuid,jsonb,uuid,jsonb,text)', 'EXECUTE'), 'anon memiliki EXECUTE pada submit_attempt');
SELECT ok(has_function_privilege('authenticated', 'public.submit_attempt(text,uuid,jsonb,uuid,jsonb,text)', 'EXECUTE'), 'authenticated memiliki EXECUTE pada submit_attempt');

DO $$
DECLARE
  v_s_ketat jsonb;
  v_pa jsonb;
  v_pb jsonb;
  v_pc jsonb;
  v_aa jsonb;
  v_ab jsonb;
  v_ac jsonb;
  v_key_a uuid := 'b9000000-0000-0000-0000-000000000001';
  v_sub_a jsonb;
  v_sub_a_retry jsonb;
  v_sub_a_dup jsonb;
  v_sub_b jsonb;
  v_sub_c jsonb;
BEGIN
  -- Buka sesi Kuis mode ketat untuk uji spoofing & auto_integrity
  PERFORM set_config('request.jwt.claim.sub', 'b0000000-0000-0000-0000-000000000001', true);
  PERFORM set_config('request.jwt.claims', '{"sub":"b0000000-0000-0000-0000-000000000001","role":"authenticated"}', true);
  SET LOCAL ROLE authenticated;
  v_s_ketat := public.create_session(
    'b1000000-0000-0000-0000-000000000001',
    'quiz',
    '{"timer_detik":null,"izinkan_main_ulang":false}'::jsonb,
    'ketat'
  );
  RESET ROLE;
  PERFORM set_config('request.jwt.claim.sub', '', true);
  PERFORM set_config('request.jwt.claims', '{}', true);

  SET LOCAL ROLE anon;
  v_pa := public.join_session(v_s_ketat->'data'->>'kode', 'Siswa Spoof', 'SpoofA', 'b6000000-0000-0000-0000-000000000001', true);
  v_pb := public.join_session(v_s_ketat->'data'->>'kode', 'Siswa Auto Tolak', 'AutoTolak', 'b6000000-0000-0000-0000-000000000002', true);
  v_pc := public.join_session(v_s_ketat->'data'->>'kode', 'Siswa Auto Sah', 'AutoSah', 'b6000000-0000-0000-0000-000000000003', true);

  v_aa := public.start_attempt(v_pa->'data'->>'participant_token');
  v_ab := public.start_attempt(v_pb->'data'->>'participant_token');
  v_ac := public.start_attempt(v_pc->'data'->>'participant_token');
  RESET ROLE;

  -- Mundurkan started_at attempt A ke 20 detik lalu untuk menguji selisih client_duration_ms = 5000 ms (> 3 dtk)
  UPDATE public.attempts
  SET started_at = clock_timestamp() - interval '20 seconds'
  WHERE id = (v_aa->'data'->>'attempt_id')::uuid;

  SET LOCAL ROLE anon;
  -- A: normal dengan client_duration_ms 5000 (selisih ~15 detik -> dugaan_spoofing)
  v_sub_a := public.submit_attempt(
    v_pa->'data'->>'participant_token',
    (v_aa->'data'->>'attempt_id')::uuid,
    '{"client_duration_ms":5000}'::jsonb,
    v_key_a,
    '[]'::jsonb,
    'normal'
  );
  v_sub_a_retry := public.submit_attempt(
    v_pa->'data'->>'participant_token',
    (v_aa->'data'->>'attempt_id')::uuid,
    '{"client_duration_ms":5000}'::jsonb,
    v_key_a
  );
  v_sub_a_dup := public.submit_attempt(
    v_pa->'data'->>'participant_token',
    (v_aa->'data'->>'attempt_id')::uuid,
    '{}'::jsonb,
    gen_random_uuid()
  );

  -- B: auto_integrity tapi bobot keras baru 2 (multi_tab) tanpa grace_warning_shown -> dipaksa submitted
  v_sub_b := public.submit_attempt(
    v_pb->'data'->>'participant_token',
    (v_ab->'data'->>'attempt_id')::uuid,
    '{}'::jsonb,
    gen_random_uuid(),
    '[{"jenis":"multi_tab"}]'::jsonb,
    'auto_integrity'
  );

  -- C: auto_integrity dengan bobot keras = 5 (2x multi_tab + 1x tab_tersembunyi) + grace_warning_shown -> auto_submitted
  v_sub_c := public.submit_attempt(
    v_pc->'data'->>'participant_token',
    (v_ac->'data'->>'attempt_id')::uuid,
    '{}'::jsonb,
    gen_random_uuid(),
    '[
      {"jenis":"multi_tab"},
      {"jenis":"multi_tab"},
      {"jenis":"tab_tersembunyi"},
      {"jenis":"grace_warning_shown"}
    ]'::jsonb,
    'auto_integrity'
  );
  RESET ROLE;

  PERFORM set_config('test.sa_aa_id', v_aa->'data'->>'attempt_id', true);
  PERFORM set_config('test.sa_a', v_sub_a::text, true);
  PERFORM set_config('test.sa_a_retry', v_sub_a_retry::text, true);
  PERFORM set_config('test.sa_a_dup', v_sub_a_dup::text, true);
  PERFORM set_config('test.sa_b', v_sub_b::text, true);
  PERFORM set_config('test.sa_c', v_sub_c::text, true);
END;
$$;

SELECT ok(
  (current_setting('test.sa_a')::jsonb->>'ok')::boolean IS TRUE
  AND (current_setting('test.sa_a')::jsonb->'data'->>'duration_ms')::int >= 18000,
  'submit_attempt memakai durasi otoritatif server (~20.000 ms), bukan client_duration_ms (5.000 ms)'
);

SELECT is(
  (
    SELECT count(*)::int
    FROM public.integrity_events
    WHERE attempt_id = current_setting('test.sa_aa_id')::uuid
      AND jenis = 'dugaan_spoofing'
  ),
  1,
  'selisih client_duration_ms dan durasi server > 3 detik mencatat event dugaan_spoofing'
);

SELECT is(
  current_setting('test.sa_b')::jsonb->'data'->>'status',
  'submitted'::text,
  'auto_integrity ditolak bila bobot keras < 5 atau tanpa grace_warning_shown (status tetap submitted)'
);

SELECT is(
  (current_setting('test.sa_b')::jsonb->>'ok')::boolean,
  true,
  'penolakan auto_integrity tetap memfinalisasi attempt sebagai normal (ok = true)'
);

SELECT is(
  current_setting('test.sa_c')::jsonb->'data'->>'status',
  'auto_submitted'::text,
  'auto_integrity diterima bila bobot keras >= 5 dan ada grace_warning_shown (status auto_submitted)'
);

SELECT is(
  (SELECT penalty_weight_total FROM public.attempts WHERE id = (current_setting('test.sa_c')::jsonb->'data'->>'attempt_id')::uuid),
  5,
  'penalty_weight_total terakumulasi tepat 5 dari batch integritas'
);

SELECT is(
  current_setting('test.sa_a_retry')::jsonb,
  current_setting('test.sa_a')::jsonb,
  'retry submit_attempt dengan idempotency_key sama mengembalikan respons identik'
);

SELECT is(
  current_setting('test.sa_a_dup')::jsonb->>'error_code',
  'ATTEMPT_ALREADY_SUBMITTED'::text,
  'submit_attempt dengan key baru pada attempt yang sudah final ditolak ATTEMPT_ALREADY_SUBMITTED'
);

SELECT * FROM finish();

ROLLBACK;
