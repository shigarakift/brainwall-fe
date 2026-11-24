-- ============================================================================
-- Tes pgTAP: validate_content, validate_settings, trigger validate_activity_ready,
-- dan contains_profanity (TASK-27 & TASK-28 — Tahap 3).
-- ============================================================================

BEGIN;

SELECT plan(34);

-- 1. app_internal.validate_content (12 cek) -----------------------------------
SELECT is(
  app_internal.validate_content(
    'qa',
    '[
      {"item_id":"q1","pertanyaan":"1+1?","opsi":[{"choice_id":"a","teks":"2","is_correct":true},{"choice_id":"b","teks":"3","is_correct":false}]},
      {"item_id":"q2","pertanyaan":"2+2?","opsi":[{"choice_id":"a","teks":"4","is_correct":true},{"choice_id":"b","teks":"5","is_correct":false}]}
    ]'::jsonb
  ),
  NULL::text,
  'validate_content qa valid (2 soal, 2 opsi, tepat 1 benar)'
);

SELECT is(
  app_internal.validate_content(
    'qa',
    '[{"item_id":"q1","pertanyaan":"1+1?","opsi":[{"choice_id":"a","teks":"2","is_correct":true},{"choice_id":"b","teks":"3","is_correct":false}]}]'::jsonb
  ),
  'ACTIVITY_NOT_READY'::text,
  'validate_content qa menolak < 2 soal'
);

SELECT is(
  app_internal.validate_content(
    'qa',
    '[
      {"item_id":"q1","pertanyaan":"1+1?","opsi":null},
      {"item_id":"q2","pertanyaan":"2+2?","opsi":[{"choice_id":"a","teks":"4","is_correct":true},{"choice_id":"b","teks":"5","is_correct":false}]}
    ]'::jsonb
  ),
  'ACTIVITY_NOT_READY'::text,
  'validate_content qa menolak opsi JSON null tanpa crash'
);

SELECT is(
  app_internal.validate_content(
    'qa',
    '[
      {"item_id":"q1","pertanyaan":"1+1?","opsi":[{"choice_id":"a","teks":"2","is_correct":"ya"},{"choice_id":"b","teks":"3","is_correct":false}]},
      {"item_id":"q2","pertanyaan":"2+2?","opsi":[{"choice_id":"a","teks":"4","is_correct":true},{"choice_id":"b","teks":"5","is_correct":false}]}
    ]'::jsonb
  ),
  'ACTIVITY_NOT_READY'::text,
  'validate_content qa menolak is_correct non-boolean tanpa crash'
);

SELECT is(
  app_internal.validate_content(
    'qa',
    '[
      {"item_id":"q1","pertanyaan":"1+1?","opsi":[{"choice_id":"a","teks":"2","is_correct":true},{"choice_id":"b","teks":"3","is_correct":true}]},
      {"item_id":"q2","pertanyaan":"2+2?","opsi":[{"choice_id":"a","teks":"4","is_correct":true},{"choice_id":"b","teks":"5","is_correct":false}]}
    ]'::jsonb
  ),
  'ACTIVITY_NOT_READY'::text,
  'validate_content qa menolak soal dengan 2 jawaban benar'
);

SELECT is(
  app_internal.validate_content(
    'qa',
    '[
      {"item_id":"q1","pertanyaan":"1+1?","opsi":[{"choice_id":"a","teks":"2","is_correct":true},{"choice_id":"b","teks":"3","is_correct":false}]},
      {"item_id":"q1","pertanyaan":"2+2?","opsi":[{"choice_id":"a","teks":"4","is_correct":true},{"choice_id":"b","teks":"5","is_correct":false}]}
    ]'::jsonb
  ),
  'ACTIVITY_NOT_READY'::text,
  'validate_content qa menolak item_id duplikat'
);

SELECT is(
  app_internal.validate_content(
    'pairs',
    '[
      {"pair_id":"p1","kiri_teks":"ID","kanan_teks":"Jakarta"},
      {"pair_id":"p2","kiri_teks":"JP","kanan_teks":"Tokyo"},
      {"pair_id":"p3","kiri_teks":"MY","kanan_teks":"Kuala Lumpur"}
    ]'::jsonb
  ),
  NULL::text,
  'validate_content pairs valid (3 pasang lengkap)'
);

SELECT is(
  app_internal.validate_content('pairs', '[{},{},{}]'::jsonb),
  'ACTIVITY_NOT_READY'::text,
  'validate_content pairs menolak objek kosong'
);

SELECT is(
  app_internal.validate_content(
    'groups',
    '[
      {"group_id":"g1","nama_grup":"Buah","items":[{"item_id":"i1","teks":"Apel"},{"item_id":"i2","teks":"Jeruk"}]},
      {"group_id":"g2","nama_grup":"Sayur","items":[{"item_id":"i3","teks":"Bayam"},{"item_id":"i4","teks":"Wortel"}]}
    ]'::jsonb
  ),
  NULL::text,
  'validate_content groups valid (2 grup, 4 item)'
);

SELECT is(
  app_internal.validate_content(
    'groups',
    '[
      {"group_id":"g1","nama_grup":"Buah","items":[{"item_id":"i1","teks":"Apel"}]},
      {"group_id":"g2","nama_grup":"Sayur","items":[{"item_id":"i2","teks":"Bayam"}]}
    ]'::jsonb
  ),
  'ACTIVITY_NOT_READY'::text,
  'validate_content groups menolak total item < 4'
);

SELECT is(
  app_internal.validate_content(
    'qa',
    '[
      {"item_id":"q1","opsi":[{"choice_id":"a","teks":"2","is_correct":true},{"choice_id":"b","teks":"3","is_correct":false}]},
      {"item_id":"q2","pertanyaan":"2+2?","opsi":[{"choice_id":"a","teks":"4","is_correct":true},{"choice_id":"b","teks":"5","is_correct":false}]}
    ]'::jsonb
  ),
  'ACTIVITY_NOT_READY'::text,
  'validate_content qa menolak soal tanpa key pertanyaan'
);

SELECT is(
  app_internal.validate_content(
    'groups',
    '[
      {"group_id":"g1","items":[{"item_id":"i1","teks":"Apel"},{"item_id":"i2","teks":"Jeruk"}]},
      {"group_id":"g2","nama_grup":"Sayur","items":[{"item_id":"i3","teks":"Bayam"},{"item_id":"i4","teks":"Wortel"}]}
    ]'::jsonb
  ),
  'ACTIVITY_NOT_READY'::text,
  'validate_content groups menolak grup tanpa key nama_grup'
);

-- 2. app_internal.validate_settings (7 cek) -----------------------------------
SELECT is(
  app_internal.validate_settings(
    '{"timer_detik":20,"acak_soal":true,"acak_opsi":false,"jumlah_nyawa":3,"ronde_detik":60,"mole_ms":1500,"spawn_ms":900,"cek_instan":false,"izinkan_main_ulang":false,"wajib_nama_asli":true}'::jsonb
  ),
  NULL::text,
  'validate_settings menerima pengaturan valid lengkap'
);

SELECT is(
  app_internal.validate_settings('{"kunci_asing":1}'::jsonb),
  'VALIDATION_ERROR'::text,
  'validate_settings menolak kunci asing'
);

SELECT is(
  app_internal.validate_settings('[]'::jsonb),
  'VALIDATION_ERROR'::text,
  'validate_settings menolak JSON non-object tanpa crash'
);

SELECT is(
  app_internal.validate_settings('{"jumlah_nyawa":null}'::jsonb),
  'VALIDATION_ERROR'::text,
  'validate_settings menolak jumlah_nyawa JSON null'
);

SELECT is(
  app_internal.validate_settings('{"jumlah_nyawa":3.5}'::jsonb),
  'VALIDATION_ERROR'::text,
  'validate_settings menolak nilai desimal tanpa crash'
);

SELECT is(
  app_internal.validate_settings('{"acak_soal":"banana"}'::jsonb),
  'VALIDATION_ERROR'::text,
  'validate_settings menolak boolean diisi string'
);

SELECT is(
  app_internal.validate_settings('{"timer_detik":null}'::jsonb),
  NULL::text,
  'validate_settings mengizinkan timer_detik bernilai null'
);

-- 3. Trigger validate_activity_ready (5 cek) ----------------------------------
INSERT INTO auth.users (id, raw_user_meta_data)
VALUES ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '{"role":"guru","nama":"Guru Validasi"}'::jsonb);

SELECT lives_ok(
  $$
    INSERT INTO public.activities (id, teacher_id, judul, jenis_konten, konten, status)
    VALUES (
      'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
      'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      'Draft Kosong',
      'qa',
      '[]'::jsonb,
      'draft'
    )
  $$,
  'trigger mengizinkan INSERT draft dengan konten kosong'
);

SELECT throws_ok(
  $$
    INSERT INTO public.activities (teacher_id, judul, jenis_konten, konten, status)
    VALUES (
      'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      'Siap Kosong',
      'qa',
      '[]'::jsonb,
      'siap'
    )
  $$,
  'P0001',
  'ACTIVITY_NOT_READY',
  'trigger menolak INSERT langsung berstatus siap dengan konten kosong'
);

SELECT lives_ok(
  $$
    UPDATE public.activities
    SET status = 'siap',
        konten = '[
          {"item_id":"q1","pertanyaan":"1+1?","opsi":[{"choice_id":"a","teks":"2","is_correct":true},{"choice_id":"b","teks":"3","is_correct":false}]},
          {"item_id":"q2","pertanyaan":"2+2?","opsi":[{"choice_id":"a","teks":"4","is_correct":true},{"choice_id":"b","teks":"5","is_correct":false}]}
        ]'::jsonb
    WHERE id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'
  $$,
  'trigger mengizinkan UPDATE draft -> siap bila konten valid'
);

SELECT throws_ok(
  $$
    UPDATE public.activities
    SET konten = '[]'::jsonb
    WHERE id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'
  $$,
  'P0001',
  'ACTIVITY_NOT_READY',
  'trigger menolak UPDATE aktivitas yang sudah siap menjadi konten kosong'
);

SELECT throws_ok(
  $$
    UPDATE public.activities
    SET pengaturan = '{"jumlah_nyawa":null}'::jsonb
    WHERE id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'
  $$,
  'P0001',
  'ACTIVITY_NOT_READY',
  'trigger menolak UPDATE aktivitas yang sudah siap dengan pengaturan invalid'
);

-- 4. app_internal.contains_profanity & kurasi wordlist (10 cek) ---------------
SELECT is(
  (
    SELECT p.provolatile::text
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'app_internal'
      AND p.proname = 'contains_profanity'
  ),
  's'::text,
  'contains_profanity dideklarasikan STABLE (bukan IMMUTABLE)'
);

SELECT is(
  app_internal.contains_profanity('Suci Baiti'),
  false,
  'nama wajar Suci Baiti tidak terkena false positive antar-kata'
);

SELECT is(
  app_internal.contains_profanity('Putra MP'),
  false,
  'nama wajar Putra MP tidak terkena false positive antar-kata'
);

SELECT is(
  app_internal.contains_profanity('A'),
  false,
  'inisial A tidak terblokir oleh sisa normalisasi a$$'
);

SELECT is(
  app_internal.contains_profanity('Budi Santoso'),
  false,
  'nama umum Budi Santoso lolos'
);

SELECT is(
  app_internal.contains_profanity('budi asu'),
  true,
  'kata kasar pendek (<=4) di dalam frasa tetap terblokir'
);

SELECT is(
  app_internal.contains_profanity('halo fuck'),
  true,
  'kata kasar Inggris pendek di dalam frasa tetap terblokir'
);

SELECT is(
  app_internal.contains_profanity('g0bl0k'),
  true,
  'substitusi leet g0bl0k terblokir'
);

SELECT is(
  app_internal.contains_profanity('a n j i n g'),
  true,
  'obfuskasi spasi antar huruf terblokir'
);

SELECT is(
  app_internal.contains_profanity('taiwan'),
  false,
  'kata non-kasar taiwan sudah dikeluarkan dari daftar blokir'
);

SELECT * FROM finish();

ROLLBACK;
