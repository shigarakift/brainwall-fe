-- ============================================================================
-- Tes pgTAP: public.get_session_public (RPC-04, TASK-37) &
--            public.join_session (RPC-05, TASK-41 & TASK-42)
-- Menguji akses role anon/authenticated, normalisasi kode, status sesi,
-- rate limit, validasi + details.fields, profanity, 40 nickname kembar (#N),
-- token 256-bit hash, identitas privat + consent, analitik tanpa PII, & RLS.
-- ============================================================================

BEGIN;

SELECT plan(58);

-- Fixture guru, siswa akun, aktivitas, skenario sesi, dan peserta awal --------
INSERT INTO auth.users (id, raw_user_meta_data)
VALUES
  ('70000000-0000-0000-0000-000000000001', '{"role":"guru","nama":"Guru Join"}'::jsonb),
  ('70000000-0000-0000-0000-000000000002', '{"role":"siswa","nama":"Siswa Akun"}'::jsonb);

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
    'APEN23',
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
    'CTUP23',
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
  ),
  (
    '72000000-0000-0000-0000-000000000008',
    '71000000-0000-0000-0000-000000000001',
    '70000000-0000-0000-0000-000000000001',
    'JNWB23',
    'quiz',
    'open',
    'standar',
    '{"timer_detik":30,"izinkan_main_ulang":false,"wajib_nama_asli":true}'::jsonb,
    '{"jenis_konten":"qa","konten":[]}'::jsonb,
    clock_timestamp() - interval '5 minutes',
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
  v_open      := public.get_session_public('APEN23');
  v_norm      := public.get_session_public('  apen23  ');
  v_nope      := public.get_session_public('NAPE99');
  v_empty     := public.get_session_public('   ');
  v_null      := public.get_session_public(NULL);
  v_short     := public.get_session_public('ABC');
  v_long      := public.get_session_public('APEN2399');
  v_closed    := public.get_session_public('CTUP23');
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

-- ============================================================================
-- BAGIAN B: public.join_session (RPC-05, TASK-41 & TASK-42 — 28 cek)
-- ============================================================================

-- 6. Hak akses EXECUTE & status sesi (6 cek) ----------------------------------
SELECT ok(
  has_function_privilege('anon', 'public.join_session(text,text,text,uuid,boolean,text[])', 'EXECUTE'),
  'anon memiliki hak EXECUTE pada public.join_session'
);

SELECT ok(
  has_function_privilege('authenticated', 'public.join_session(text,text,text,uuid,boolean,text[])', 'EXECUTE'),
  'authenticated memiliki hak EXECUTE pada public.join_session'
);

DO $$
DECLARE
  v_dev uuid := '75000000-0000-0000-0000-000000000001';
  v_notfound jsonb;
  v_closed jsonb;
  v_ended jsonb;
  v_exp_grace jsonb;
  v_req_nama jsonb;
  v_bad_multi jsonb;
  v_opt_nama jsonb;
  v_prof_nick jsonb;
  v_prof_nama jsonb;
  v_null_dev jsonb;
BEGIN
  SET LOCAL ROLE anon;
  v_notfound  := public.join_session('NAPE99', 'Dimas', 'Dimas', v_dev, true);
  v_closed    := public.join_session('CTUP23', 'Dimas', 'Dimas', v_dev, true);
  v_ended     := public.join_session('ENDD23', 'Dimas', 'Dimas', v_dev, true);
  v_exp_grace := public.join_session('EXPGR2', 'Dimas', 'Dimas', v_dev, true);

  v_req_nama  := public.join_session('JNWB23', '   ', 'Dimas', '75000000-0000-0000-0000-000000000002', true);
  v_bad_multi := public.join_session('JNWB23', 'Dimas', 'A', '75000000-0000-0000-0000-000000000003', false);
  v_opt_nama  := public.join_session('APEN23', '', 'Tanpa Nama', '75000000-0000-0000-0000-000000000004', true);
  v_prof_nick := public.join_session('JNWB23', 'Budi', 'g0bl0k', '75000000-0000-0000-0000-000000000005', true);
  v_prof_nama := public.join_session('JNWB23', 'a n j i n g', 'Budi Baik', '75000000-0000-0000-0000-000000000006', true);
  v_null_dev  := public.join_session('JNWB23', 'Budi', 'Budi', NULL, true);
  RESET ROLE;

  PERFORM set_config('test.js_notfound', v_notfound::text, true);
  PERFORM set_config('test.js_closed', v_closed::text, true);
  PERFORM set_config('test.js_ended', v_ended::text, true);
  PERFORM set_config('test.js_exp_grace', v_exp_grace::text, true);
  PERFORM set_config('test.js_req_nama', v_req_nama::text, true);
  PERFORM set_config('test.js_bad_multi', v_bad_multi::text, true);
  PERFORM set_config('test.js_opt_nama', v_opt_nama::text, true);
  PERFORM set_config('test.js_prof_nick', v_prof_nick::text, true);
  PERFORM set_config('test.js_prof_nama', v_prof_nama::text, true);
  PERFORM set_config('test.js_null_dev', v_null_dev::text, true);
END;
$$;

SELECT is(current_setting('test.js_notfound')::jsonb->>'error_code', 'SESSION_NOT_FOUND'::text, 'join kode tak terdaftar -> SESSION_NOT_FOUND');
SELECT is(current_setting('test.js_closed')::jsonb->>'error_code', 'SESSION_CLOSED'::text, 'join sesi closed -> SESSION_CLOSED');
SELECT is(current_setting('test.js_ended')::jsonb->>'error_code', 'SESSION_ENDED'::text, 'join sesi ended -> SESSION_ENDED');
SELECT is(current_setting('test.js_exp_grace')::jsonb->>'error_code', 'SESSION_CLOSED'::text, 'join sesi expired dalam masa grace -> SESSION_CLOSED');

-- 7. Validasi input + details.fields & anti-profanity (7 cek) -----------------
SELECT is(current_setting('test.js_req_nama')::jsonb->>'error_code', 'VALIDATION_ERROR'::text, 'nama_asli kosong saat wajib_nama_asli=true -> VALIDATION_ERROR');
SELECT is(current_setting('test.js_req_nama')::jsonb->'details'->'fields'->0->>'field', 'nama_asli'::text, 'details.fields menyebut field nama_asli');
SELECT ok(
  current_setting('test.js_bad_multi')::jsonb->>'error_code' = 'VALIDATION_ERROR'
  AND EXISTS (
    SELECT 1 FROM jsonb_array_elements(current_setting('test.js_bad_multi')::jsonb->'details'->'fields') f
    WHERE f->>'field' = 'nickname'
  )
  AND EXISTS (
    SELECT 1 FROM jsonb_array_elements(current_setting('test.js_bad_multi')::jsonb->'details'->'fields') f
    WHERE f->>'field' = 'consent'
  ),
  'nickname < 2 char & consent=false menghasilkan VALIDATION_ERROR untuk kedua field'
);
SELECT is((current_setting('test.js_opt_nama')::jsonb->>'ok')::boolean, true, 'nama_asli boleh kosong bila wajib_nama_asli=false');
SELECT is(current_setting('test.js_prof_nick')::jsonb->>'error_code', 'PROFANITY_DETECTED'::text, 'nickname mengandung kata kasar -> PROFANITY_DETECTED');
SELECT is(current_setting('test.js_prof_nama')::jsonb->>'error_code', 'PROFANITY_DETECTED'::text, 'nama_asli mengandung kata kasar -> PROFANITY_DETECTED');
SELECT is(current_setting('test.js_null_dev')::jsonb->'details'->'fields'->0->>'field', 'device_id'::text, 'p_device_id NULL ditolak dengan field device_id');

-- 8. Join sukses, kapabilitas, token hash, identitas privat, & user_id (9 cek)
DO $$
DECLARE
  v_ok1 jsonb;
  v_ok2 jsonb;
  v_auth jsonb;
BEGIN
  SET LOCAL ROLE anon;
  v_ok1 := public.join_session(
    '  jnwb23 ',
    '  Dimas   Pratama ',
    '  Dimas  ',
    '75000000-0000-0000-0000-000000000010',
    true,
    ARRAY['no_fullscreen', 'hack_flag', 'lingkungan_terbatas', 'no_fullscreen']
  );
  -- Nickname sama (case-insensitive) -> Dimas #2
  v_ok2 := public.join_session(
    'JNWB23',
    'Dimas Kedua',
    'dimas',
    '75000000-0000-0000-0000-000000000011',
    true
  );
  RESET ROLE;

  -- Siswa login (authenticated) -> mengisi participants.user_id
  PERFORM set_config('request.jwt.claim.sub', '70000000-0000-0000-0000-000000000002', true);
  PERFORM set_config('request.jwt.claims', '{"sub":"70000000-0000-0000-0000-000000000002","role":"authenticated"}', true);
  SET LOCAL ROLE authenticated;
  v_auth := public.join_session(
    'JNWB23',
    'Siswa Akun Asli',
    'AkunSatu',
    '75000000-0000-0000-0000-000000000012',
    true
  );
  RESET ROLE;
  PERFORM set_config('request.jwt.claim.sub', '', true);
  PERFORM set_config('request.jwt.claims', '{}', true);

  PERFORM set_config('test.js_ok1', v_ok1::text, true);
  PERFORM set_config('test.js_ok2', v_ok2::text, true);
  PERFORM set_config('test.js_auth', v_auth::text, true);
END;
$$;

SELECT is((current_setting('test.js_ok1')::jsonb->>'ok')::boolean, true, 'join_session valid sebagai anon berhasil');

SELECT ok(
  (current_setting('test.js_ok1')::jsonb->'data'->>'participant_token') ~ '^[A-Za-z0-9_-]{43}$',
  'join_session mengembalikan participant_token 43 karakter base64url'
);

SELECT is(
  (SELECT participant_token_hash FROM public.participants WHERE id = (current_setting('test.js_ok1')::jsonb->'data'->>'participant_id')::uuid),
  app_internal.hash_token(current_setting('test.js_ok1')::jsonb->'data'->>'participant_token'),
  'hanya hash SHA-256 token yang disimpan di public.participants'
);

SELECT is(
  (SELECT capability_flags FROM public.participants WHERE id = (current_setting('test.js_ok1')::jsonb->'data'->>'participant_id')::uuid),
  ARRAY['lingkungan_terbatas', 'no_fullscreen']::text[],
  'p_capabilities difilter ke subset resmi tanpa duplikat atau flag asing'
);

SELECT ok(
  (
    SELECT nama_asli = 'Dimas Pratama' AND consent_accepted_at IS NOT NULL
    FROM public.participant_identities
    WHERE participant_id = (current_setting('test.js_ok1')::jsonb->'data'->>'participant_id')::uuid
  ),
  'participant_identities menyimpan nama_asli ternormalisasi & consent_accepted_at'
);

SELECT ok(
  (current_setting('test.js_ok1')::jsonb->'data'->'session'->>'kode') = 'JNWB23'
  AND (current_setting('test.js_ok1')::jsonb->'data'->'session'->'pengaturan_publik'->>'timer_detik')::int = 30,
  'respons join_session memuat ringkasan session & pengaturan_publik sesuai kontrak'
);

SELECT ok(
  (
    SELECT count(*) = 1
       AND position('Dimas' IN string_agg(metadata::text, ',')) = 0
       AND position('Pratama' IN string_agg(metadata::text, ',')) = 0
    FROM public.analytics_events
    WHERE event_name = 'student_joined'
      AND participant_id = (current_setting('test.js_ok1')::jsonb->'data'->>'participant_id')::uuid
  ),
  'event student_joined tercatat di analytics_events tanpa PII nama_asli'
);

SELECT is(
  (SELECT user_id FROM public.participants WHERE id = (current_setting('test.js_auth')::jsonb->'data'->>'participant_id')::uuid),
  '70000000-0000-0000-0000-000000000002'::uuid,
  'pemanggil authenticated otomatis mengisi participants.user_id'
);

SELECT ok(
  NOT has_table_privilege('anon', 'public.participants', 'SELECT')
  AND NOT has_table_privilege('anon', 'public.participant_identities', 'SELECT'),
  'role anon tidak memiliki izin SELECT langsung ke participants maupun participant_identities'
);

-- 9. Nickname kembar #N, 40 join berurutan, & rate limit (6 cek) --------------
SELECT is(
  current_setting('test.js_ok2')::jsonb->'data'->>'nickname',
  'dimas #2'::text,
  'nickname kembar case-insensitive otomatis diberi sufiks #2'
);

-- 40 join berurutan dengan nickname panjang 20 karakter yang sama
CREATE TEMP TABLE _bulk40 (
  ok boolean,
  pid uuid,
  tok text,
  nick text
);

DO $$
DECLARE
  i int;
  v_res jsonb;
  v_dev uuid;
BEGIN
  FOR i IN 1..40 LOOP
    v_dev := ('76000000-0000-0000-0000-' || lpad(i::text, 12, '0'))::uuid;
    SET LOCAL ROLE anon;
    v_res := public.join_session(
      'JNWB23',
      'Siswa Ke ' || i,
      'NamaPanjangDuaPuluhX',
      v_dev,
      true
    );
    RESET ROLE;
    INSERT INTO _bulk40 (ok, pid, tok, nick)
    VALUES (
      (v_res->>'ok')::boolean,
      (v_res->'data'->>'participant_id')::uuid,
      (v_res->'data'->>'participant_token'),
      (v_res->'data'->>'nickname')
    );
  END LOOP;
END;
$$;

SELECT ok(
  (SELECT count(*) = 40 AND count(*) FILTER (WHERE ok IS TRUE) = 40 AND count(DISTINCT tok) = 40 FROM _bulk40),
  '40 join berurutan dengan nickname sama semuanya sukses dan mendapat 40 token unik'
);

SELECT ok(
  (SELECT count(DISTINCT lower(nick)) = 40 AND max(char_length(nick)) <= 24 FROM _bulk40),
  'seluruh 40 nickname unik (case-insensitive) dan panjang <= 24 karakter'
);

-- Uji rate limit 10/menit per (kode, device_id) & isolasi antar device_id
DO $$
DECLARE
  i int;
  v_10 jsonb;
  v_11 jsonb;
  v_other jsonb;
BEGIN
  SET LOCAL ROLE anon;
  FOR i IN 1..10 LOOP
    v_10 := public.join_session(
      'JNWB23',
      'Spam ' || i,
      'Spammer',
      '77000000-0000-0000-0000-000000000001',
      true
    );
  END LOOP;
  v_11 := public.join_session(
    'JNWB23',
    'Spam 11',
    'Spammer',
    '77000000-0000-0000-0000-000000000001',
    true
  );
  v_other := public.join_session(
    'JNWB23',
    'Perangkat Lain',
    'AmanNAT',
    '77000000-0000-0000-0000-000000000002',
    true
  );
  RESET ROLE;

  PERFORM set_config('test.js_rl10', v_10::text, true);
  PERFORM set_config('test.js_rl11', v_11::text, true);
  PERFORM set_config('test.js_rl_other', v_other::text, true);
END;
$$;

SELECT is((current_setting('test.js_rl10')::jsonb->>'ok')::boolean, true, 'join ke-10 dalam 1 menit dari device_id sama masih lolos');
SELECT is(current_setting('test.js_rl11')::jsonb->>'error_code', 'RATE_LIMIT_EXCEEDED'::text, 'join ke-11 dalam 1 menit dari device_id sama ditolak RATE_LIMIT_EXCEEDED');
SELECT is((current_setting('test.js_rl_other')::jsonb->>'ok')::boolean, true, 'device_id lain pada sesi sama tetap lolos (aman 1 IP Wi-Fi sekolah)');

SELECT * FROM finish();

ROLLBACK;
