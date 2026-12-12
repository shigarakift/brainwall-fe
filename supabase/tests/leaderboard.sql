-- ============================================================================
-- Tes pgTAP: public.get_leaderboard (RPC-10, TASK-48)
-- Menguji hak EXECUTE, token sesi lain ditolak, tie-breaker (800/38s vs 800/45s),
-- best_score saat izinkan_main_ulang, pengecualian attempt arsip,
-- Top 50 + pemain di luar 50, panggilan setelah ended, & nol nama_asli.
-- ============================================================================

BEGIN;

SELECT plan(13);

-- Fixture guru, aktivitas, 2 sesi (s_main & s_lain), dan 55 peserta -----------
INSERT INTO auth.users (id, raw_user_meta_data)
VALUES ('d0000000-0000-0000-0000-000000000001', '{"role":"guru","nama":"Guru Leaderboard"}'::jsonb);

INSERT INTO public.activities (id, teacher_id, judul, jenis_konten, konten, status)
VALUES (
  'd1000000-0000-0000-0000-000000000001',
  'd0000000-0000-0000-0000-000000000001',
  'Aktivitas Peringkat',
  'qa',
  '[
    {"item_id":"q1","pertanyaan":"1+1?","opsi":[{"choice_id":"a","teks":"2","is_correct":true},{"choice_id":"b","teks":"3","is_correct":false}]},
    {"item_id":"q2","pertanyaan":"2+2?","opsi":[{"choice_id":"a","teks":"4","is_correct":true},{"choice_id":"b","teks":"5","is_correct":false}]}
  ]'::jsonb,
  'siap'
);

INSERT INTO public.sessions (id, activity_id, teacher_id, kode, game_type, status, pengaturan, content_snapshot)
VALUES
  (
    'd2000000-0000-0000-0000-000000000001',
    'd1000000-0000-0000-0000-000000000001',
    'd0000000-0000-0000-0000-000000000001',
    'KBRD23',
    'quiz',
    'open',
    '{"izinkan_main_ulang":true}'::jsonb,
    '{}'::jsonb
  ),
  (
    'd2000000-0000-0000-0000-000000000002',
    'd1000000-0000-0000-0000-000000000001',
    'd0000000-0000-0000-0000-000000000001',
    'KBRX23',
    'quiz',
    'open',
    '{}'::jsonb,
    '{}'::jsonb
  );

-- Buat 55 peserta di sesi utama + 1 peserta di sesi lain
INSERT INTO public.participants (id, session_id, nickname, participant_token_hash)
SELECT
  ('d3000000-0000-0000-0000-' || lpad(g::text, 12, '0'))::uuid,
  'd2000000-0000-0000-0000-000000000001',
  CASE
    WHEN g = 1 THEN 'SiswaA'
    WHEN g = 2 THEN 'SiswaB'
    WHEN g = 3 THEN 'SiswaReplay'
    WHEN g = 4 THEN 'SiswaArsip'
    ELSE 'Pemain' || g
  END,
  app_internal.hash_token('tok-lb-' || g)
FROM generate_series(1, 55) AS g;

INSERT INTO public.participant_identities (participant_id, session_id, nama_asli)
SELECT
  ('d3000000-0000-0000-0000-' || lpad(g::text, 12, '0'))::uuid,
  'd2000000-0000-0000-0000-000000000001',
  'RAHASIA_NAMA_ASLI_' || g
FROM generate_series(1, 55) AS g;

INSERT INTO public.participants (id, session_id, nickname, participant_token_hash)
VALUES (
  'd3999999-0000-0000-0000-000000000001',
  'd2000000-0000-0000-0000-000000000002',
  'SesiLain',
  app_internal.hash_token('tok-lb-other-session')
);

-- Attempt:
--   g=3 (SiswaReplay): attempt 1 skor 400, attempt 2 skor 900 (rank 1!)
--   g=2 (SiswaB): skor 800, durasi 38000 ms (rank 2!)
--   g=1 (SiswaA): skor 800, durasi 45000 ms (rank 3!)
--   g=4 (SiswaArsip): skor 999 tapi archived_at IS NOT NULL (harus dikecualikan!)
--   g=5..55: skor menurun 750 - g*10 (g=55 -> skor 200, rank 54 -> di luar Top 50!)
INSERT INTO public.attempts (participant_id, session_id, attempt_no, status, skor_mentah, max_score, score_percent, duration_ms, verification_level, finished_at, archived_at)
VALUES
  ('d3000000-0000-0000-0000-000000000003', 'd2000000-0000-0000-0000-000000000001', 1, 'submitted', 400, 1000, 40.00, 20000, 'verified_full', clock_timestamp(), NULL),
  ('d3000000-0000-0000-0000-000000000003', 'd2000000-0000-0000-0000-000000000001', 2, 'submitted', 900, 1000, 90.00, 40000, 'verified_full', clock_timestamp(), NULL),
  ('d3000000-0000-0000-0000-000000000002', 'd2000000-0000-0000-0000-000000000001', 1, 'submitted', 800, 1000, 80.00, 38000, 'verified_full', clock_timestamp(), NULL),
  ('d3000000-0000-0000-0000-000000000001', 'd2000000-0000-0000-0000-000000000001', 1, 'submitted', 800, 1000, 80.00, 45000, 'verified_full', clock_timestamp(), NULL),
  ('d3000000-0000-0000-0000-000000000004', 'd2000000-0000-0000-0000-000000000001', 1, 'submitted', 999, 1000, 99.90, 10000, 'verified_full', clock_timestamp(), clock_timestamp());

INSERT INTO public.attempts (participant_id, session_id, attempt_no, status, skor_mentah, max_score, score_percent, duration_ms, verification_level, finished_at)
SELECT
  ('d3000000-0000-0000-0000-' || lpad(g::text, 12, '0'))::uuid,
  'd2000000-0000-0000-0000-000000000001',
  1,
  'submitted',
  greatest(10, 750 - g * 10),
  1000,
  greatest(1.00, (750 - g * 10) / 10.0),
  30000 + g * 100,
  'verified_full',
  clock_timestamp()
FROM generate_series(5, 55) AS g;

-- 1. Hak akses EXECUTE (2 cek) ------------------------------------------------
SELECT ok(has_function_privilege('anon', 'public.get_leaderboard(uuid,text)', 'EXECUTE'), 'anon memiliki EXECUTE pada get_leaderboard');
SELECT ok(has_function_privilege('authenticated', 'public.get_leaderboard(uuid,text)', 'EXECUTE'), 'authenticated memiliki EXECUTE pada get_leaderboard');

-- 2. Eksekusi seluruh skenario sebagai anon -----------------------------------
DO $$
DECLARE
  v_sid uuid := 'd2000000-0000-0000-0000-000000000001';
  v_bad_tok jsonb;
  v_other_sess jsonb;
  v_lb_55 jsonb;
  v_lb_ended jsonb;
BEGIN
  SET LOCAL ROLE anon;
  v_bad_tok    := public.get_leaderboard(v_sid, 'token-palsu');
  v_other_sess := public.get_leaderboard(v_sid, 'tok-lb-other-session');
  v_lb_55      := public.get_leaderboard(v_sid, 'tok-lb-55');
  RESET ROLE;

  -- Akhiri sesi -> leaderboard tetap boleh dibaca
  UPDATE public.sessions SET status = 'ended', ended_at = clock_timestamp() WHERE id = v_sid;

  SET LOCAL ROLE anon;
  v_lb_ended := public.get_leaderboard(v_sid, 'tok-lb-1');
  RESET ROLE;

  PERFORM set_config('test.lb_bad_tok', v_bad_tok::text, true);
  PERFORM set_config('test.lb_other_sess', v_other_sess::text, true);
  PERFORM set_config('test.lb_55', v_lb_55::text, true);
  PERFORM set_config('test.lb_ended', v_lb_ended::text, true);
END;
$$;

-- 3. Token guard (2 cek) ------------------------------------------------------
SELECT is(current_setting('test.lb_bad_tok')::jsonb->>'error_code', 'INVALID_PARTICIPANT_TOKEN'::text, 'token tidak valid -> INVALID_PARTICIPANT_TOKEN');
SELECT is(current_setting('test.lb_other_sess')::jsonb->>'error_code', 'INVALID_PARTICIPANT_TOKEN'::text, 'token milik sesi lain ditolak -> INVALID_PARTICIPANT_TOKEN');

-- 4. Urutan tie-breaker, best_score replay, & pengecualian arsip (4 cek) ------
SELECT ok(
  current_setting('test.lb_55')::jsonb->'data'->'entries'->0->>'nickname' = 'SiswaReplay'
  AND (current_setting('test.lb_55')::jsonb->'data'->'entries'->0->>'best_score')::int = 900,
  'best_score saat izinkan_main_ulang memilih attempt terbaik (900) pada rank 1'
);

SELECT ok(
  current_setting('test.lb_55')::jsonb->'data'->'entries'->1->>'nickname' = 'SiswaB'
  AND (current_setting('test.lb_55')::jsonb->'data'->'entries'->1->>'best_duration_ms')::int = 38000,
  'tie-breaker 800 poin: SiswaB (38.000 ms) berada di atas SiswaA (45.000 ms)'
);

SELECT ok(
  current_setting('test.lb_55')::jsonb->'data'->'entries'->2->>'nickname' = 'SiswaA'
  AND (current_setting('test.lb_55')::jsonb->'data'->'entries'->2->>'best_duration_ms')::int = 45000,
  'SiswaA (800 poin, 45.000 ms) menempati peringkat tepat di bawah SiswaB'
);

SELECT is(
  position('SiswaArsip' IN current_setting('test.lb_55')),
  0,
  'attempt yang diarsipkan (archived_at IS NOT NULL) tidak muncul di leaderboard'
);

-- 5. Top 50 + pemain saat ini di luar 50 (2 cek) ------------------------------
SELECT is(
  jsonb_array_length(current_setting('test.lb_55')::jsonb->'data'->'entries'),
  51,
  'saat pemain berada di luar Top 50, leaderboard mengembalikan 50 teratas + 1 baris pemain sendiri (= 51)'
);

SELECT ok(
  current_setting('test.lb_55')::jsonb->'data'->'entries'->50->>'nickname' = 'Pemain55'
  AND (current_setting('test.lb_55')::jsonb->'data'->'entries'->50->>'rank')::int = 54
  AND (current_setting('test.lb_55')::jsonb->'data'->'entries'->50->>'is_current_player')::boolean IS TRUE,
  'baris ke-51 adalah pemain saat ini (rank 54, is_current_player = true)'
);

-- 6. Privasi strict bebas nama_asli & akses setelah sesi ended (3 cek) --------
SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM jsonb_array_elements(current_setting('test.lb_55')::jsonb->'data'->'entries') AS e
    WHERE (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(e) AS k)
          <> ARRAY['best_duration_ms', 'best_score', 'is_current_player', 'nickname', 'rank']::text[]
  ),
  'setiap baris leaderboard strict hanya memuat 5 field resmi tanpa field ekstra'
);

SELECT is(
  position('RAHASIA_NAMA_ASLI' IN current_setting('test.lb_55')),
  0,
  'respons get_leaderboard tidak pernah memuat nama_asli dalam bentuk apa pun'
);

SELECT is(
  (current_setting('test.lb_ended')::jsonb->>'ok')::boolean,
  true,
  'get_leaderboard tetap dapat dipanggil setelah sesi berakhir (ended)'
);

SELECT * FROM finish();

ROLLBACK;
