-- ============================================================================
-- Tes pgTAP: public.get_session_public (RPC-04, TASK-37)
-- Menguji akses role anon, normalisasi kode, status open/closed/ended,
-- effective_status (grace & expired), reuse kode, dan nol kebocoran data.
-- ============================================================================

BEGIN;

SELECT plan(30);

-- Fixture guru, aktivitas, 7 skenario sesi, dan 1 peserta privat --------------
INSERT INTO auth.users (id, raw_user_meta_data)
VALUES ('70000000-0000-0000-0000-000000000001', '{"role":"guru","nama":"Guru Join"}'::jsonb);

INSERT INTO public.activities (id, teacher_id, judul, jenis_konten, konten, status)
VALUES (
  '71000000-0000-0000-0000-000000000001',
  '70000000-0000-0000-0000-000000000001',
  'Aktivitas Join Tes',
  'qa',
  '[
    {"item_id":"q1","pertanyaan":"RAHASIA_PERTANYAAN_UJI","opsi":[{"choice_id":"c1","teks":"Benar","is_correct":true},{"choice_id":"c2","teks":"Salah","is_correct":false}]},
    {"item_id":"q2","pertanyaan":"Soal 2","opsi":[{"choice_id":"c1","teks":"Ya","is_correct":true},{"choice_id":"c2","teks":"Tidak","is_correct":false}]}
  ]'::jsonb,
  'siap'
);

INSERT INTO public.sessions (
  id, activity_id, teacher_id, kode, game_type, status, integrity_level,
  pengaturan, content_snapshot, opened_at, closed_at, ended_at, expires_at
)
VALUES
  (
    '72000000-0000-0000-0000-000000000001',
    '71000000-0000-0000-0000-000000000001',
    '70000000-0000-0000-0000-000000000001',
    'OPEN23',
    'quiz',
    'open',
    'standar',
    '{"timer_detik":20,"izinkan_main_ulang":true,"wajib_nama_asli":false}'::jsonb,
    '{"jenis_konten":"qa","konten":[{"item_id":"q1","pertanyaan":"RAHASIA_PERTANYAAN_UJI","opsi":[{"choice_id":"c1","teks":"Benar","is_correct":true}]}]}'::jsonb,
    clock_timestamp() - interval '5 minutes',
    NULL, NULL, NULL
  ),
  (
    '72000000-0000-0000-0000-000000000002',
    '71000000-0000-0000-0000-000000000001',
    '70000000-0000-0000-0000-000000000001',
    'CLSD23',
    'matching',
    'closed',
    'off',
    '{}'::jsonb,
    '{"jenis_konten":"pairs","konten":[]}'::jsonb,
    clock_timestamp() - interval '10 minutes',
    clock_timestamp() - interval '1 minute',
    NULL, NULL
  ),
  (
    '72000000-0000-0000-0000-000000000003',
    '71000000-0000-0000-0000-000000000001',
    '70000000-0000-0000-0000-000000000001',
    'ENDD23',
    'groupsort',
    'ended',
    'ketat',
    '{"wajib_nama_asli":true}'::jsonb,
    '{"jenis_konten":"groups","konten":[]}'::jsonb,
    clock_timestamp() - interval '20 minutes',
    NULL,
    clock_timestamp() - interval '2 minutes',
    NULL
  ),
  (
    '72000000-0000-0000-0000-000000000004',
    '71000000-0000-0000-0000-000000000001',
    '70000000-0000-0000-0000-000000000001',
    'EXPGR2',
    'quiz',
    'open',
    'standar',
    '{}'::jsonb,
    '{}'::jsonb,
    clock_timestamp() - interval '30 minutes',
    NULL, NULL,
    clock_timestamp() - interval '2 minutes'
  ),
  (
    '72000000-0000-0000-0000-000000000005',
    '71000000-0000-0000-0000-000000000001',
    '70000000-0000-0000-0000-000000000001',
    'EXPPD2',
    'quiz',
    'open',
    'standar',
    '{}'::jsonb,
    '{}'::jsonb,
    clock_timestamp() - interval '40 minutes',
    NULL, NULL,
    clock_timestamp() - interval '15 minutes'
  ),
  (
    '72000000-0000-0000-0000-000000000006',
    '71000000-0000-0000-0000-000000000001',
    '70000000-0000-0000-0000-000000000001',
    'REUS23',
    'quiz',
    'ended',
    'off',
    '{}'::jsonb,
    '{}'::jsonb,
    clock_timestamp() - interval '2 days',
    NULL,
    clock_timestamp() - interval '1 day',
    NULL
  ),
  (
    '72000000-0000-0000-0000-000000000007',
    '71000000-0000-0000-0000-000000000001',
    '70000000-0000-0000-0000-000000000001',
    'REUS23',
    'whackamole',
    'open',
    'ketat',
    '{}'::jsonb,
    '{}'::jsonb,
    clock_timestamp() - interval '1 hour',
    NULL, NULL, NULL
  );

INSERT INTO public.participants (id, session_id, nickname, participant_token_hash)
VALUES (
  '73000000-0000-0000-0000-000000000001',
  '72000000-0000-0000-0000-000000000001',
  'Budi Rahasia',
  app_internal.hash_token('tok-join-test')
);

INSERT INTO public.participant_identities (participant_id, session_id, nama_asli, consent_accepted_at)
VALUES (
  '73000000-0000-0000-0000-000000000001',
  '72000000-0000-0000-0000-000000000001',
  'Budi Santoso Rahasia',
  clock_timestamp()
);

-- 1. Hak akses EXECUTE (2 cek) ------------------------------------------------
SELECT ok(
  has_function_privilege('anon', 'public.get_session_public(text)', 'EXECUTE'),
  'anon memiliki hak EXECUTE pada public.get_session_public'
);

SELECT ok(
  has_function_privilege('authenticated', 'public.get_session_public(text)', 'EXECUTE'),
  'authenticated memiliki hak EXECUTE pada public.get_session_public'
);

-- Jalankan seluruh skenario pemanggilan sebagai role anon ---------------------
DO $$
DECLARE
  v_open jsonb;
  v_norm jsonb;
  v_nope jsonb;
  v_empty jsonb;
  v_null jsonb;
  v_short jsonb;
  v_long jsonb;
  v_closed jsonb;
  v_ended jsonb;
  v_exp_grace jsonb;
  v_exp_past jsonb;
  v_reuse jsonb;
BEGIN
  SET LOCAL ROLE anon;
  v_open      := public.get_session_public('OPEN23');
  v_norm      := public.get_session_public('  open23  ');
  v_nope      := public.get_session_public('NOPE99');
  v_empty     := public.get_session_public('   ');
  v_null      := public.get_session_public(NULL);
  v_short     := public.get_session_public('ABC');
  v_long      := public.get_session_public('OPEN2399');
  v_closed    := public.get_session_public('CLSD23');
  v_ended     := public.get_session_public('ENDD23');
  v_exp_grace := public.get_session_public('EXPGR2');
  v_exp_past  := public.get_session_public('EXPPD2');
  v_reuse     := public.get_session_public('reus23');
  RESET ROLE;

  PERFORM set_config('test.gsp_open', v_open::text, true);
  PERFORM set_config('test.gsp_norm', v_norm::text, true);
  PERFORM set_config('test.gsp_nope', v_nope::text, true);
  PERFORM set_config('test.gsp_empty', v_empty::text, true);
  PERFORM set_config('test.gsp_null', v_null::text, true);
  PERFORM set_config('test.gsp_short', v_short::text, true);
  PERFORM set_config('test.gsp_long', v_long::text, true);
  PERFORM set_config('test.gsp_closed', v_closed::text, true);
  PERFORM set_config('test.gsp_ended', v_ended::text, true);
  PERFORM set_config('test.gsp_exp_grace', v_exp_grace::text, true);
  PERFORM set_config('test.gsp_exp_past', v_exp_past::text, true);
  PERFORM set_config('test.gsp_reuse', v_reuse::text, true);
END;
$$;

-- 2. Kode valid & normalisasi huruf kecil/spasi (8 cek) -----------------------
SELECT is(
  (current_setting('test.gsp_open')::jsonb->>'ok')::boolean,
  true,
  'get_session_public kode valid mengembalikan ok = true'
);

SELECT is(
  current_setting('test.gsp_open')::jsonb->'data'->>'status',
  'open'::text,
  'get_session_public mengembalikan status open'
);

SELECT is(
  current_setting('test.gsp_open')::jsonb->'data'->>'game_type',
  'quiz'::text,
  'get_session_public mengembalikan game_type quiz'
);

SELECT is(
  current_setting('test.gsp_open')::jsonb->'data'->>'integrity_level',
  'standar'::text,
  'get_session_public mengembalikan integrity_level standar'
);

SELECT is(
  (current_setting('test.gsp_open')::jsonb->'data'->>'wajib_nama_asli')::boolean,
  false,
  'get_session_public mengembalikan wajib_nama_asli = false sesuai pengaturan'
);

SELECT is(
  (current_setting('test.gsp_open')::jsonb->'data'->'pengaturan_publik'->>'timer_detik')::int,
  20,
  'get_session_public mengembalikan pengaturan_publik.timer_detik = 20'
);

SELECT is(
  (current_setting('test.gsp_open')::jsonb->'data'->'pengaturan_publik'->>'izinkan_main_ulang')::boolean,
  true,
  'get_session_public mengembalikan pengaturan_publik.izinkan_main_ulang = true'
);

SELECT is(
  current_setting('test.gsp_norm')::jsonb->'data',
  current_setting('test.gsp_open')::jsonb->'data',
  'normalisasi lowercase dan spasi menghasilkan payload publik identik'
);

-- 3. Kode tak terdaftar, kosong, NULL, panjang != 6 (6 cek) -----------------
SELECT is(
  (current_setting('test.gsp_nope')::jsonb->>'ok')::boolean,
  false,
  'kode tidak terdaftar mengembalikan ok = false'
);

SELECT is(
  current_setting('test.gsp_nope')::jsonb->>'error_code',
  'SESSION_NOT_FOUND'::text,
  'kode tidak terdaftar mengembalikan SESSION_NOT_FOUND'
);

SELECT is(
  current_setting('test.gsp_empty')::jsonb->>'error_code',
  'SESSION_NOT_FOUND'::text,
  'kode spasi kosong mengembalikan SESSION_NOT_FOUND'
);

SELECT is(
  current_setting('test.gsp_null')::jsonb->>'error_code',
  'SESSION_NOT_FOUND'::text,
  'kode NULL mengembalikan SESSION_NOT_FOUND'
);

SELECT is(
  current_setting('test.gsp_short')::jsonb->>'error_code',
  'SESSION_NOT_FOUND'::text,
  'kode < 6 karakter mengembalikan SESSION_NOT_FOUND tanpa menyentuh tabel'
);

SELECT is(
  current_setting('test.gsp_long')::jsonb->>'error_code',
  'SESSION_NOT_FOUND'::text,
  'kode > 6 karakter mengembalikan SESSION_NOT_FOUND tanpa menyentuh tabel'
);

-- 4. Sesi closed, ended, expired grace, expired lewat, & reuse (11 cek) -------
SELECT is(
  (current_setting('test.gsp_closed')::jsonb->>'ok')::boolean,
  true,
  'sesi closed tetap mengembalikan ok = true untuk UI gabung'
);

SELECT is(
  current_setting('test.gsp_closed')::jsonb->'data'->>'status',
  'closed'::text,
  'sesi closed mengembalikan status = closed'
);

SELECT is(
  (current_setting('test.gsp_closed')::jsonb->'data'->>'wajib_nama_asli')::boolean,
  true,
  'default wajib_nama_asli = true bila tidak diset di pengaturan'
);

SELECT is(
  jsonb_typeof(current_setting('test.gsp_closed')::jsonb->'data'->'pengaturan_publik'->'timer_detik'),
  'null'::text,
  'default pengaturan_publik.timer_detik = null bila tidak diset'
);

SELECT is(
  (current_setting('test.gsp_closed')::jsonb->'data'->'pengaturan_publik'->>'izinkan_main_ulang')::boolean,
  false,
  'default pengaturan_publik.izinkan_main_ulang = false bila tidak diset'
);

SELECT is(
  (current_setting('test.gsp_ended')::jsonb->>'ok')::boolean,
  true,
  'sesi ended tetap mengembalikan ok = true'
);

SELECT is(
  current_setting('test.gsp_ended')::jsonb->'data'->>'status',
  'ended'::text,
  'sesi ended mengembalikan status = ended'
);

SELECT is(
  current_setting('test.gsp_exp_grace')::jsonb->'data'->>'status',
  'closed'::text,
  'sesi expired dalam masa grace 10 menit mengembalikan status efektif closed'
);

SELECT is(
  current_setting('test.gsp_exp_past')::jsonb->'data'->>'status',
  'ended'::text,
  'sesi expired melewati masa grace 10 menit mengembalikan status efektif ended'
);

SELECT is(
  current_setting('test.gsp_reuse')::jsonb->'data'->>'status',
  'open'::text,
  'kode yang dipakai ulang memprioritaskan sesi aktif terbaru (bukan ended)'
);

SELECT is(
  current_setting('test.gsp_reuse')::jsonb->'data'->>'game_type',
  'whackamole'::text,
  'kode reuse mengembalikan game_type sesi aktif terbaru (whackamole)'
);

-- 5. Nol kebocoran snapshot, kunci jawaban, & PII peserta (3 cek) -------------
SELECT is(
  (
    SELECT array_agg(k ORDER BY k)
    FROM jsonb_object_keys(current_setting('test.gsp_open')::jsonb->'data') AS k
  ),
  ARRAY['game_type', 'integrity_level', 'pengaturan_publik', 'status', 'wajib_nama_asli']::text[],
  'data respons hanya berisi tepat 5 field publik'
);

SELECT is(
  (
    SELECT array_agg(k ORDER BY k)
    FROM jsonb_object_keys(current_setting('test.gsp_open')::jsonb->'data'->'pengaturan_publik') AS k
  ),
  ARRAY['izinkan_main_ulang', 'timer_detik']::text[],
  'pengaturan_publik hanya berisi timer_detik dan izinkan_main_ulang'
);

SELECT ok(
  position('content_snapshot' IN current_setting('test.gsp_open')) = 0
  AND position('is_correct' IN current_setting('test.gsp_open')) = 0
  AND position('RAHASIA_PERTANYAAN_UJI' IN current_setting('test.gsp_open')) = 0
  AND position('Budi Santoso Rahasia' IN current_setting('test.gsp_open')) = 0
  AND position('Budi Rahasia' IN current_setting('test.gsp_open')) = 0,
  'respons get_session_public bebas dari snapshot, kunci jawaban, dan PII peserta'
);

SELECT * FROM finish();

ROLLBACK;
