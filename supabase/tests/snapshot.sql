-- ============================================================================
-- Tes pgTAP: new_session_code & imutabilitas content_snapshot (TASK-39)
-- Menguji:
--   1. 1.000 kode hasil app_internal.new_session_code() valid 6 char alfabet
--      31 karakter tanpa 0/O/1/I/L.
--   2. Salinan content_snapshot tetap utuh setelah UPDATE & soft-delete aktivitas.
-- ============================================================================

BEGIN;

SELECT plan(12);

-- 1. Uji 1.000 kode acak dari app_internal.new_session_code() (5 cek) --------
CREATE TEMP TABLE _codes (kode text NOT NULL);

INSERT INTO _codes (kode)
SELECT app_internal.new_session_code()
FROM generate_series(1, 1000);

SELECT is(
  (SELECT count(*)::int FROM _codes),
  1000,
  'membangkitkan tepat 1.000 kode sesi'
);

SELECT is(
  (SELECT count(*)::int FROM _codes WHERE char_length(kode) <> 6),
  0,
  'seluruh 1.000 kode memiliki panjang tepat 6 karakter'
);

SELECT is(
  (SELECT count(*)::int FROM _codes WHERE kode !~ '^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}$'),
  0,
  'seluruh 1.000 kode hanya memakai alfabet 31 karakter resmi'
);

SELECT is(
  (SELECT count(*)::int FROM _codes WHERE kode ~ '[0O1IL]'),
  0,
  'tidak ada satu pun dari 1.000 kode mengandung karakter ambigu 0, O, 1, I, atau L'
);

SELECT ok(
  (SELECT count(DISTINCT kode) >= 995 FROM _codes),
  'entropi 1.000 kode tinggi (>= 995 nilai unik)'
);

-- 2. Uji imutabilitas content_snapshot setelah UPDATE & soft-delete (7 cek) ---
INSERT INTO auth.users (id, raw_user_meta_data)
VALUES ('90000000-0000-0000-0000-000000000001', '{"role":"guru","nama":"Guru Snapshot"}'::jsonb);

INSERT INTO public.activities (id, teacher_id, judul, jenis_konten, konten, pengaturan, status)
VALUES (
  '91000000-0000-0000-0000-000000000001',
  '90000000-0000-0000-0000-000000000001',
  'Aktivitas Snapshot',
  'qa',
  '[
    {"item_id":"q1","pertanyaan":"Apa ibu kota Indonesia?","opsi":[{"choice_id":"a","teks":"Jakarta","is_correct":true},{"choice_id":"b","teks":"Bandung","is_correct":false}]},
    {"item_id":"q2","pertanyaan":"2+3=?","opsi":[{"choice_id":"a","teks":"5","is_correct":true},{"choice_id":"b","teks":"6","is_correct":false}]}
  ]'::jsonb,
  '{"timer_detik":20}'::jsonb,
  'siap'
);

DO $$
DECLARE
  v_res jsonb;
BEGIN
  PERFORM set_config('request.jwt.claim.sub', '90000000-0000-0000-0000-000000000001', true);
  PERFORM set_config('request.jwt.claims', '{"sub":"90000000-0000-0000-0000-000000000001","role":"authenticated"}', true);
  SET LOCAL ROLE authenticated;
  v_res := public.create_session('91000000-0000-0000-0000-000000000001', 'quiz');
  RESET ROLE;
  PERFORM set_config('request.jwt.claim.sub', '', true);
  PERFORM set_config('request.jwt.claims', '{}', true);

  PERFORM set_config('test.snap_sid', v_res->'data'->>'session_id', true);
  PERFORM set_config('test.snap_kode', v_res->'data'->>'kode', true);
END;
$$;

SELECT is(
  (SELECT content_snapshot->>'jenis_konten' FROM public.sessions WHERE id = current_setting('test.snap_sid')::uuid),
  'qa'::text,
  'content_snapshot menyimpan jenis_konten = qa'
);

SELECT is(
  (SELECT content_snapshot->'konten'->0->>'pertanyaan' FROM public.sessions WHERE id = current_setting('test.snap_sid')::uuid),
  'Apa ibu kota Indonesia?'::text,
  'content_snapshot menyimpan salinan lengkap pertanyaan awal'
);

-- Edit konten dan pengaturan pada tabel activities
UPDATE public.activities
SET konten = '[
      {"item_id":"q1","pertanyaan":"Sudah diubah?","opsi":[{"choice_id":"a","teks":"Ya","is_correct":true},{"choice_id":"b","teks":"Tidak","is_correct":false}]},
      {"item_id":"q2","pertanyaan":"Diubah 2?","opsi":[{"choice_id":"a","teks":"Ya","is_correct":true},{"choice_id":"b","teks":"Tidak","is_correct":false}]}
    ]'::jsonb,
    pengaturan = '{"timer_detik":60}'::jsonb
WHERE id = '91000000-0000-0000-0000-000000000001';

SELECT is(
  (SELECT content_snapshot->'konten'->0->>'pertanyaan' FROM public.sessions WHERE id = current_setting('test.snap_sid')::uuid),
  'Apa ibu kota Indonesia?'::text,
  'mengubah konten aktivitas tidak mengubah content_snapshot sesi'
);

SELECT is(
  (SELECT pengaturan->>'timer_detik' FROM public.sessions WHERE id = current_setting('test.snap_sid')::uuid),
  '20'::text,
  'mengubah pengaturan aktivitas tidak mengubah pengaturan sesi'
);

-- Soft delete aktivitas
UPDATE public.activities
SET deleted_at = clock_timestamp()
WHERE id = '91000000-0000-0000-0000-000000000001';

SELECT is(
  (SELECT content_snapshot->'konten'->0->>'pertanyaan' FROM public.sessions WHERE id = current_setting('test.snap_sid')::uuid),
  'Apa ibu kota Indonesia?'::text,
  'soft-delete aktivitas tidak menghapus atau mengubah content_snapshot sesi'
);

DO $$
DECLARE
  v_pub jsonb;
BEGIN
  SET LOCAL ROLE anon;
  v_pub := public.get_session_public(current_setting('test.snap_kode'));
  RESET ROLE;
  PERFORM set_config('test.snap_pub', v_pub::text, true);
END;
$$;

SELECT is(
  (current_setting('test.snap_pub')::jsonb->>'ok')::boolean,
  true,
  'sesi tetap dapat diakses get_session_public setelah aktivitas di-soft-delete'
);

SELECT is(
  current_setting('test.snap_pub')::jsonb->'data'->>'status',
  'open'::text,
  'status sesi tetap open setelah aktivitas di-soft-delete'
);

SELECT * FROM finish();

ROLLBACK;
