-- ============================================================================
-- Tes pgTAP: public.create_session (RPC-01, TASK-38 & TASK-39)
-- Menguji hak EXECUTE, matriks error + details.fields, kompatibilitas game,
-- presedensi pengaturan tanpa mengubah aktivitas, event session_opened,
-- dan isolasi 2 sesi paralel dari 1 aktivitas.
-- ============================================================================

BEGIN;

SELECT plan(33);

-- Fixture 2 guru, 1 siswa, dan aktivitas untuk setiap jenis & status ----------
INSERT INTO auth.users (id, raw_user_meta_data)
VALUES
  ('80000000-0000-0000-0000-000000000001', '{"role":"guru","nama":"Guru Satu"}'::jsonb),
  ('80000000-0000-0000-0000-000000000002', '{"role":"guru","nama":"Guru Dua"}'::jsonb),
  ('80000000-0000-0000-0000-000000000003', '{"role":"siswa","nama":"Siswa Biasa"}'::jsonb);

INSERT INTO public.activities (id, teacher_id, judul, jenis_konten, konten, pengaturan, status, deleted_at)
VALUES
  (
    '81000000-0000-0000-0000-000000000001',
    '80000000-0000-0000-0000-000000000001',
    'QA Siap',
    'qa',
    '[
      {"item_id":"q1","pertanyaan":"1+1?","opsi":[{"choice_id":"a","teks":"2","is_correct":true},{"choice_id":"b","teks":"3","is_correct":false}]},
      {"item_id":"q2","pertanyaan":"2+2?","opsi":[{"choice_id":"a","teks":"4","is_correct":true},{"choice_id":"b","teks":"5","is_correct":false}]}
    ]'::jsonb,
    '{"jumlah_nyawa":3,"timer_detik":20}'::jsonb,
    'siap',
    NULL
  ),
  (
    '81000000-0000-0000-0000-000000000002',
    '80000000-0000-0000-0000-000000000001',
    'Pairs Siap',
    'pairs',
    '[
      {"pair_id":"p1","kiri_teks":"ID","kanan_teks":"Jakarta"},
      {"pair_id":"p2","kiri_teks":"JP","kanan_teks":"Tokyo"},
      {"pair_id":"p3","kiri_teks":"TH","kanan_teks":"Bangkok"}
    ]'::jsonb,
    '{}'::jsonb,
    'siap',
    NULL
  ),
  (
    '81000000-0000-0000-0000-000000000003',
    '80000000-0000-0000-0000-000000000001',
    'Groups Siap',
    'groups',
    '[
      {"group_id":"g1","nama_grup":"Buah","items":[{"item_id":"i1","teks":"Apel"},{"item_id":"i2","teks":"Mangga"}]},
      {"group_id":"g2","nama_grup":"Sayur","items":[{"item_id":"i3","teks":"Bayam"},{"item_id":"i4","teks":"Wortel"}]}
    ]'::jsonb,
    '{}'::jsonb,
    'siap',
    NULL
  ),
  (
    '81000000-0000-0000-0000-000000000004',
    '80000000-0000-0000-0000-000000000001',
    'QA Draft',
    'qa',
    '[]'::jsonb,
    '{}'::jsonb,
    'draft',
    NULL
  ),
  (
    '81000000-0000-0000-0000-000000000005',
    '80000000-0000-0000-0000-000000000001',
    'QA Dihapus',
    'qa',
    '[
      {"item_id":"q1","pertanyaan":"1+1?","opsi":[{"choice_id":"a","teks":"2","is_correct":true},{"choice_id":"b","teks":"3","is_correct":false}]},
      {"item_id":"q2","pertanyaan":"2+2?","opsi":[{"choice_id":"a","teks":"4","is_correct":true},{"choice_id":"b","teks":"5","is_correct":false}]}
    ]'::jsonb,
    '{}'::jsonb,
    'siap',
    clock_timestamp() - interval '1 hour'
  );

-- 1. Hak akses EXECUTE (2 cek) ------------------------------------------------
SELECT ok(
  NOT has_function_privilege('anon', 'public.create_session(uuid,text,jsonb,text,timestamptz)', 'EXECUTE'),
  'anon tidak memiliki hak EXECUTE pada public.create_session'
);

SELECT ok(
  has_function_privilege('authenticated', 'public.create_session(uuid,text,jsonb,text,timestamptz)', 'EXECUTE'),
  'authenticated memiliki hak EXECUTE pada public.create_session'
);

-- 2. Matriks error autentikasi, otorisasi, aktivitas & validasi (12 cek) ------
DO $$
DECLARE
  v_unauth jsonb;
  v_siswa jsonb;
  v_forbid jsonb;
  v_missing jsonb;
  v_deleted jsonb;
  v_draft jsonb;
  v_bad_int jsonb;
  v_bad_cfg_type jsonb;
  v_past_exp jsonb;
  v_bad_cfg_val jsonb;
  v_bad_cfg_key jsonb;
BEGIN
  -- Tanpa auth.uid()
  PERFORM set_config('request.jwt.claim.sub', '', true);
  PERFORM set_config('request.jwt.claims', '{}', true);
  SET LOCAL ROLE authenticated;
  v_unauth := public.create_session('81000000-0000-0000-0000-000000000001', 'quiz');
  RESET ROLE;

  -- Sebagai siswa
  PERFORM set_config('request.jwt.claim.sub', '80000000-0000-0000-0000-000000000003', true);
  PERFORM set_config('request.jwt.claims', '{"sub":"80000000-0000-0000-0000-000000000003","role":"authenticated"}', true);
  SET LOCAL ROLE authenticated;
  v_siswa := public.create_session('81000000-0000-0000-0000-000000000001', 'quiz');
  RESET ROLE;

  -- Guru Dua mengakses aktivitas Guru Satu
  PERFORM set_config('request.jwt.claim.sub', '80000000-0000-0000-0000-000000000002', true);
  PERFORM set_config('request.jwt.claims', '{"sub":"80000000-0000-0000-0000-000000000002","role":"authenticated"}', true);
  SET LOCAL ROLE authenticated;
  v_forbid := public.create_session('81000000-0000-0000-0000-000000000001', 'quiz');
  RESET ROLE;

  -- Guru Satu: aktivitas hilang, soft-delete, draft, dan input invalid
  PERFORM set_config('request.jwt.claim.sub', '80000000-0000-0000-0000-000000000001', true);
  PERFORM set_config('request.jwt.claims', '{"sub":"80000000-0000-0000-0000-000000000001","role":"authenticated"}', true);
  SET LOCAL ROLE authenticated;
  v_missing      := public.create_session('81999999-9999-9999-9999-999999999999', 'quiz');
  v_deleted      := public.create_session('81000000-0000-0000-0000-000000000005', 'quiz');
  v_draft        := public.create_session('81000000-0000-0000-0000-000000000004', 'quiz');
  v_bad_int      := public.create_session('81000000-0000-0000-0000-000000000001', 'quiz', '{}'::jsonb, 'super');
  v_bad_cfg_type := public.create_session('81000000-0000-0000-0000-000000000001', 'quiz', '[]'::jsonb);
  v_past_exp     := public.create_session('81000000-0000-0000-0000-000000000001', 'quiz', '{}'::jsonb, 'standar', clock_timestamp() - interval '1 minute');
  v_bad_cfg_val  := public.create_session('81000000-0000-0000-0000-000000000001', 'whackamole', '{"jumlah_nyawa":99}'::jsonb);
  v_bad_cfg_key  := public.create_session('81000000-0000-0000-0000-000000000001', 'quiz', '{"kunci_asing":true}'::jsonb);
  RESET ROLE;
  PERFORM set_config('request.jwt.claim.sub', '', true);
  PERFORM set_config('request.jwt.claims', '{}', true);

  PERFORM set_config('test.cs_unauth', v_unauth::text, true);
  PERFORM set_config('test.cs_siswa', v_siswa::text, true);
  PERFORM set_config('test.cs_forbid', v_forbid::text, true);
  PERFORM set_config('test.cs_missing', v_missing::text, true);
  PERFORM set_config('test.cs_deleted', v_deleted::text, true);
  PERFORM set_config('test.cs_draft', v_draft::text, true);
  PERFORM set_config('test.cs_bad_int', v_bad_int::text, true);
  PERFORM set_config('test.cs_bad_cfg_type', v_bad_cfg_type::text, true);
  PERFORM set_config('test.cs_past_exp', v_past_exp::text, true);
  PERFORM set_config('test.cs_bad_cfg_val', v_bad_cfg_val::text, true);
  PERFORM set_config('test.cs_bad_cfg_key', v_bad_cfg_key::text, true);
END;
$$;

SELECT is(
  current_setting('test.cs_unauth')::jsonb->>'error_code',
  'UNAUTHORIZED'::text,
  'pemanggil tanpa JWT menerima UNAUTHORIZED'
);

SELECT is(
  current_setting('test.cs_siswa')::jsonb->>'error_code',
  'UNAUTHORIZED'::text,
  'pemanggil ber-role siswa menerima UNAUTHORIZED'
);

SELECT is(
  current_setting('test.cs_forbid')::jsonb->>'error_code',
  'FORBIDDEN'::text,
  'guru bukan pemilik aktivitas menerima FORBIDDEN'
);

SELECT is(
  current_setting('test.cs_missing')::jsonb->>'error_code',
  'ACTIVITY_NOT_FOUND'::text,
  'aktivitas tidak ada menerima ACTIVITY_NOT_FOUND'
);

SELECT is(
  current_setting('test.cs_deleted')::jsonb->>'error_code',
  'ACTIVITY_NOT_FOUND'::text,
  'aktivitas yang di-soft-delete menerima ACTIVITY_NOT_FOUND'
);

SELECT is(
  current_setting('test.cs_draft')::jsonb->>'error_code',
  'ACTIVITY_NOT_READY'::text,
  'aktivitas berstatus draft menerima ACTIVITY_NOT_READY'
);

SELECT is(
  current_setting('test.cs_bad_int')::jsonb->>'error_code',
  'VALIDATION_ERROR'::text,
  'p_integrity_level di luar off/standar/ketat mengembalikan VALIDATION_ERROR'
);

SELECT is(
  current_setting('test.cs_bad_int')::jsonb->'details'->'fields'->0->>'field',
  'integrity_level'::text,
  'error integrity_level menyertakan details.fields[0].field = integrity_level'
);

SELECT is(
  current_setting('test.cs_bad_cfg_type')::jsonb->'details'->'fields'->0->>'field',
  'pengaturan'::text,
  'p_pengaturan non-object mengembalikan VALIDATION_ERROR dengan field pengaturan'
);

SELECT is(
  current_setting('test.cs_past_exp')::jsonb->'details'->'fields'->0->>'field',
  'expires_at'::text,
  'p_expires_at di masa lalu mengembalikan VALIDATION_ERROR dengan field expires_at'
);

SELECT is(
  current_setting('test.cs_bad_cfg_val')::jsonb->>'error_code',
  'VALIDATION_ERROR'::text,
  'nilai pengaturan jumlah_nyawa di luar rentang 1..5 ditolak'
);

SELECT is(
  current_setting('test.cs_bad_cfg_key')::jsonb->>'error_code',
  'VALIDATION_ERROR'::text,
  'kunci pengaturan asing ditolak validate_settings'
);

-- 3. Matriks kompatibilitas game (9 cek) --------------------------------------
DO $$
DECLARE
  v_qa_quiz jsonb;
  v_qa_whack jsonb;
  v_qa_match jsonb;
  v_qa_group jsonb;
  v_pairs_match jsonb;
  v_pairs_quiz jsonb;
  v_groups_gs jsonb;
  v_groups_whack jsonb;
BEGIN
  PERFORM set_config('request.jwt.claim.sub', '80000000-0000-0000-0000-000000000001', true);
  PERFORM set_config('request.jwt.claims', '{"sub":"80000000-0000-0000-0000-000000000001","role":"authenticated"}', true);
  SET LOCAL ROLE authenticated;
  v_qa_quiz      := public.create_session('81000000-0000-0000-0000-000000000001', 'quiz');
  v_qa_whack     := public.create_session('81000000-0000-0000-0000-000000000001', 'whackamole', '{"jumlah_nyawa":5}'::jsonb, 'ketat');
  v_qa_match     := public.create_session('81000000-0000-0000-0000-000000000001', 'matching');
  v_qa_group     := public.create_session('81000000-0000-0000-0000-000000000001', 'groupsort');
  v_pairs_match  := public.create_session('81000000-0000-0000-0000-000000000002', 'matching');
  v_pairs_quiz   := public.create_session('81000000-0000-0000-0000-000000000002', 'quiz');
  v_groups_gs    := public.create_session('81000000-0000-0000-0000-000000000003', 'groupsort');
  v_groups_whack := public.create_session('81000000-0000-0000-0000-000000000003', 'whackamole');
  RESET ROLE;
  PERFORM set_config('request.jwt.claim.sub', '', true);
  PERFORM set_config('request.jwt.claims', '{}', true);

  PERFORM set_config('test.cs_qa_quiz', v_qa_quiz::text, true);
  PERFORM set_config('test.cs_qa_whack', v_qa_whack::text, true);
  PERFORM set_config('test.cs_qa_match', v_qa_match::text, true);
  PERFORM set_config('test.cs_qa_group', v_qa_group::text, true);
  PERFORM set_config('test.cs_pairs_match', v_pairs_match::text, true);
  PERFORM set_config('test.cs_pairs_quiz', v_pairs_quiz::text, true);
  PERFORM set_config('test.cs_groups_gs', v_groups_gs::text, true);
  PERFORM set_config('test.cs_groups_whack', v_groups_whack::text, true);
END;
$$;

SELECT is((current_setting('test.cs_qa_quiz')::jsonb->>'ok')::boolean, true, 'qa kompatibel dengan quiz');
SELECT is((current_setting('test.cs_qa_whack')::jsonb->>'ok')::boolean, true, 'qa kompatibel dengan whackamole');
SELECT is(current_setting('test.cs_qa_match')::jsonb->>'error_code', 'VALIDATION_ERROR'::text, 'qa menolak matching');
SELECT is(current_setting('test.cs_qa_group')::jsonb->>'error_code', 'VALIDATION_ERROR'::text, 'qa menolak groupsort');
SELECT is(current_setting('test.cs_qa_group')::jsonb->'details'->'fields'->0->>'field', 'game_type'::text, 'kompatibilitas game menyertakan details.fields.field = game_type');
SELECT is((current_setting('test.cs_pairs_match')::jsonb->>'ok')::boolean, true, 'pairs kompatibel dengan matching');
SELECT is(current_setting('test.cs_pairs_quiz')::jsonb->>'error_code', 'VALIDATION_ERROR'::text, 'pairs menolak quiz');
SELECT is((current_setting('test.cs_groups_gs')::jsonb->>'ok')::boolean, true, 'groups kompatibel dengan groupsort');
SELECT is(current_setting('test.cs_groups_whack')::jsonb->>'error_code', 'VALIDATION_ERROR'::text, 'groups menolak whackamole');

-- 4. Presedensi pengaturan tanpa mengubah template aktivitas (4 cek) ----------
SELECT is(
  (SELECT pengaturan->>'jumlah_nyawa' FROM public.sessions WHERE id = (current_setting('test.cs_qa_whack')::jsonb->'data'->>'session_id')::uuid),
  '5'::text,
  'presedensi sesi menang: jumlah_nyawa 3 pada template dan 5 pada sesi menghasilkan 5'
);

SELECT is(
  (SELECT pengaturan->>'timer_detik' FROM public.sessions WHERE id = (current_setting('test.cs_qa_whack')::jsonb->'data'->>'session_id')::uuid),
  '20'::text,
  'pengaturan template yang tidak ditimpa (timer_detik = 20) tetap terbawa ke sesi'
);

SELECT is(
  (SELECT pengaturan->>'wajib_nama_asli' FROM public.sessions WHERE id = (current_setting('test.cs_qa_whack')::jsonb->'data'->>'session_id')::uuid),
  'true'::text,
  'pengaturan default (wajib_nama_asli = true) ikut tergabung di sesi'
);

SELECT is(
  (SELECT pengaturan->>'jumlah_nyawa' FROM public.activities WHERE id = '81000000-0000-0000-0000-000000000001'),
  '3'::text,
  'template aktivitas tetap memiliki jumlah_nyawa = 3 (tidak termutasi)'
);

-- 5. Bentuk respons, event session_opened, & isolasi 2 sesi paralel (6 cek) ---
SELECT ok(
  (current_setting('test.cs_qa_quiz')::jsonb->'data'->>'kode') ~ '^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}$',
  'kode sesi yang dibuat sesuai alfabet 31 karakter 6 huruf/angka'
);

SELECT is(
  current_setting('test.cs_qa_quiz')::jsonb->'data'->>'join_path',
  '/join/' || (current_setting('test.cs_qa_quiz')::jsonb->'data'->>'kode'),
  'join_path bernilai /join/<kode>'
);

SELECT is(
  (
    SELECT count(*)::int
    FROM public.analytics_events
    WHERE event_name = 'session_opened'
      AND session_id = (current_setting('test.cs_qa_quiz')::jsonb->'data'->>'session_id')::uuid
      AND participant_id IS NULL
  ),
  1,
  'create_session mencatat tepat 1 event session_opened di analytics_events'
);

SELECT ok(
  (
    SELECT (metadata->>'game_type') = 'quiz'
       AND NOT (metadata ? 'nama')
       AND NOT (metadata ? 'email')
       AND NOT (metadata ? 'teacher_id')
    FROM public.analytics_events
    WHERE event_name = 'session_opened'
      AND session_id = (current_setting('test.cs_qa_quiz')::jsonb->'data'->>'session_id')::uuid
    LIMIT 1
  ),
  'event session_opened memuat metadata game_type tanpa data pribadi'
);

SELECT ok(
  (current_setting('test.cs_qa_quiz')::jsonb->'data'->>'session_id') <> (current_setting('test.cs_qa_whack')::jsonb->'data'->>'session_id')
  AND (current_setting('test.cs_qa_quiz')::jsonb->'data'->>'kode') <> (current_setting('test.cs_qa_whack')::jsonb->'data'->>'kode'),
  'satu aktivitas dapat dibuka menjadi dua sesi paralel dengan ID dan kode terpisah'
);

SELECT is(
  (
    SELECT count(*)::int
    FROM public.sessions
    WHERE activity_id = '81000000-0000-0000-0000-000000000001'
      AND id IN (
        (current_setting('test.cs_qa_quiz')::jsonb->'data'->>'session_id')::uuid,
        (current_setting('test.cs_qa_whack')::jsonb->'data'->>'session_id')::uuid
      )
      AND (
        (game_type = 'quiz' AND integrity_level = 'standar' AND (pengaturan->>'jumlah_nyawa')::int = 3)
        OR
        (game_type = 'whackamole' AND integrity_level = 'ketat' AND (pengaturan->>'jumlah_nyawa')::int = 5)
      )
  ),
  2,
  'dua sesi paralel dari satu aktivitas memiliki konfigurasi dan state terisolasi'
);

SELECT * FROM finish();

ROLLBACK;
