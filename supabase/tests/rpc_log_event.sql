-- ============================================================================
-- Tes pgTAP: public.log_event (RPC-11, TASK-36 — Tahap 6)
-- Menguji pemanggilan sebagai role anon, validasi NULL/metadata/size,
-- rate limit menyeluruh (termasuk device_id NULL), reuse kode sesi, & dev hash.
-- ============================================================================

BEGIN;

SELECT plan(14);

-- Fixture guru, aktivitas, 2 sesi dengan kode reuse 'XYZ234', dan 1 peserta ---
INSERT INTO auth.users (id, raw_user_meta_data)
VALUES ('60000000-0000-0000-0000-000000000001', '{"role":"guru","nama":"Guru Telemetri"}'::jsonb);

INSERT INTO public.activities (id, teacher_id, judul, jenis_konten, konten, status)
VALUES (
  '61000000-0000-0000-0000-000000000001',
  '60000000-0000-0000-0000-000000000001',
  'Aktivitas Telemetri',
  'qa',
  '[]'::jsonb,
  'draft'
);

-- Sesi lama (ended) dan sesi baru (open) berbagi kode sama 'XYZ234'
INSERT INTO public.sessions (id, activity_id, teacher_id, kode, game_type, status, content_snapshot, opened_at, ended_at)
VALUES
  (
    '62000000-0000-0000-0000-000000000001',
    '61000000-0000-0000-0000-000000000001',
    '60000000-0000-0000-0000-000000000001',
    'XYZ234',
    'quiz',
    'ended',
    '[]'::jsonb,
    '2026-10-01 08:00:00+00'::timestamptz,
    '2026-10-01 09:00:00+00'::timestamptz
  ),
  (
    '62000000-0000-0000-0000-000000000002',
    '61000000-0000-0000-0000-000000000001',
    '60000000-0000-0000-0000-000000000001',
    'XYZ234',
    'quiz',
    'open',
    '[]'::jsonb,
    '2026-11-01 08:00:00+00'::timestamptz,
    NULL
  );

INSERT INTO public.participants (id, session_id, nickname, participant_token_hash)
VALUES (
  '63000000-0000-0000-0000-000000000001',
  '62000000-0000-0000-0000-000000000002',
  'Siswa Log',
  app_internal.hash_token('tok-log-event')
);

-- 1. Panggilan valid sebagai anon (4 cek) -------------------------------------
DO $$
DECLARE
  v_res jsonb;
BEGIN
  SET LOCAL ROLE anon;
  v_res := public.log_event(
    'student_landing',
    '{"path":"/join/XYZ234","dev":"spoofed"}'::jsonb,
    'xyz234',
    'tok-log-event',
    'dev-abc'
  );
  RESET ROLE;
  PERFORM set_config('test.log_ok', v_res::text, true);
END;
$$;

SELECT is(
  (current_setting('test.log_ok')::jsonb->>'ok')::boolean,
  true,
  'anon dapat memanggil log_event valid dan menerima ok = true'
);

SELECT is(
  (SELECT session_id FROM public.analytics_events WHERE event_name = 'student_landing' ORDER BY ts_server DESC LIMIT 1),
  '62000000-0000-0000-0000-000000000002'::uuid,
  'kode sesi yang dipakai ulang memilih sesi aktif (bukan sesi ended lama)'
);

SELECT is(
  (SELECT participant_id FROM public.analytics_events WHERE event_name = 'student_landing' ORDER BY ts_server DESC LIMIT 1),
  '63000000-0000-0000-0000-000000000001'::uuid,
  'log_event mengisi participant_id dari hash token'
);

SELECT is(
  (SELECT metadata->>'dev' FROM public.analytics_events WHERE event_name = 'student_landing' ORDER BY ts_server DESC LIMIT 1),
  app_internal.device_hash('dev-abc', '62000000-0000-0000-0000-000000000002'::uuid),
  'metadata.dev memakai app_internal.device_hash 12 char dan menimpa nilai spoof klien'
);

-- 2. Validasi NULL, allowlist, tipe metadata, ukuran > 1 KB (5 cek) -----------
DO $$
DECLARE
  v_null jsonb;
  v_bad_ev jsonb;
  v_bad_meta jsonb;
  v_big_meta jsonb;
BEGIN
  SET LOCAL ROLE anon;
  v_null := public.log_event(NULL);
  v_bad_ev := public.log_event('event_tidak_dikenal');
  v_bad_meta := public.log_event('web_vital_lcp', '[]'::jsonb);
  v_big_meta := public.log_event('web_vital_lcp', jsonb_build_object('pad', repeat('x', 1100)));
  RESET ROLE;
  PERFORM set_config('test.log_null', v_null::text, true);
  PERFORM set_config('test.log_bad_ev', v_bad_ev::text, true);
  PERFORM set_config('test.log_bad_meta', v_bad_meta::text, true);
  PERFORM set_config('test.log_big_meta', v_big_meta::text, true);
END;
$$;

SELECT is(
  (current_setting('test.log_null')::jsonb->>'ok')::boolean,
  false,
  'log_event(NULL) mengembalikan ok = false tanpa crash 500'
);

SELECT is(
  current_setting('test.log_null')::jsonb->>'error_code',
  'VALIDATION_ERROR'::text,
  'log_event(NULL) mengembalikan VALIDATION_ERROR'
);

SELECT is(
  current_setting('test.log_bad_ev')::jsonb->>'error_code',
  'VALIDATION_ERROR'::text,
  'log_event menolak event di luar allowlist'
);

SELECT is(
  current_setting('test.log_bad_meta')::jsonb->>'error_code',
  'VALIDATION_ERROR'::text,
  'log_event menolak p_metadata non-object (array)'
);

SELECT is(
  current_setting('test.log_big_meta')::jsonb->>'error_code',
  'VALIDATION_ERROR'::text,
  'log_event menolak p_metadata > 1 KB'
);

-- 3. Rate limit menyeluruh termasuk device_id NULL & event non-rpc_error (5 cek)
DO $$
DECLARE
  i int;
  v_20 jsonb;
  v_21 jsonb;
  v_60 jsonb;
  v_61 jsonb;
BEGIN
  SET LOCAL ROLE anon;
  FOR i IN 1..20 LOOP
    v_20 := public.log_event('rpc_error', '{"rpc":"join"}'::jsonb, NULL, NULL, NULL);
  END LOOP;
  v_21 := public.log_event('rpc_error', '{"rpc":"join"}'::jsonb, NULL, NULL, NULL);

  FOR i IN 1..60 LOOP
    v_60 := public.log_event('web_vital_lcp', '{"value_ms":1200}'::jsonb, NULL, NULL, 'dev-spam');
  END LOOP;
  v_61 := public.log_event('web_vital_lcp', '{"value_ms":1200}'::jsonb, NULL, NULL, 'dev-spam');
  RESET ROLE;

  PERFORM set_config('test.rl_20', v_20::text, true);
  PERFORM set_config('test.rl_21', v_21::text, true);
  PERFORM set_config('test.rl_60', v_60::text, true);
  PERFORM set_config('test.rl_61', v_61::text, true);
END;
$$;

SELECT is(
  (current_setting('test.rl_20')::jsonb->>'ok')::boolean,
  true,
  'rpc_error ke-20 dengan device_id NULL masih lolos'
);

SELECT is(
  (current_setting('test.rl_21')::jsonb->>'ok')::boolean,
  false,
  'rpc_error ke-21 dengan device_id NULL ditolak (tidak bisa bypass rate limit)'
);

SELECT is(
  current_setting('test.rl_21')::jsonb->>'error_code',
  'RATE_LIMIT_EXCEEDED'::text,
  'rpc_error lewat batas mengembalikan RATE_LIMIT_EXCEEDED'
);

SELECT is(
  (current_setting('test.rl_60')::jsonb->>'ok')::boolean,
  true,
  'event non-rpc_error ke-60 untuk satu perangkat masih lolos'
);

SELECT is(
  current_setting('test.rl_61')::jsonb->>'error_code',
  'RATE_LIMIT_EXCEEDED'::text,
  'event non-rpc_error ke-61 ditolak dengan RATE_LIMIT_EXCEEDED (cegah spam DB 500 MB)'
);

SELECT * FROM finish();

ROLLBACK;
