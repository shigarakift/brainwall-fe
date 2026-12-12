-- ============================================================================
-- Tes pgTAP: Audit GRANT EXECUTE seluruh RPC Gelombang 1 (TASK-50)
-- TECH_SPEC §3.6, §4.2, FR-SEC-01
--
-- Memverifikasi prinsip least-privilege:
--   * RPC-01, 02, 03 (guru): HANYA authenticated, anon DITOLAK (42501).
--   * RPC-04..12 (publik/peserta): anon DAN authenticated.
--   * Skema app_internal & trigger public: tertutup total dari anon/authenticated.
--   * Nol fungsi aplikasi liar di skema public yang dapat dieksekusi anon.
-- ============================================================================

BEGIN;

SELECT plan(22);

-- 1. RPC Guru (RPC-01, 02, 03): anon ditolak, authenticated diizinkan (6 cek) -
SELECT ok(
  NOT has_function_privilege('anon', 'public.create_session(uuid,text,jsonb,text,timestamptz)', 'EXECUTE'),
  'RPC-01 create_session tidak dapat dieksekusi anon'
);
SELECT ok(
  has_function_privilege('authenticated', 'public.create_session(uuid,text,jsonb,text,timestamptz)', 'EXECUTE'),
  'RPC-01 create_session dapat dieksekusi authenticated'
);

SELECT ok(
  NOT has_function_privilege('anon', 'public.set_session_status(uuid,text)', 'EXECUTE'),
  'RPC-02 set_session_status tidak dapat dieksekusi anon'
);
SELECT ok(
  has_function_privilege('authenticated', 'public.set_session_status(uuid,text)', 'EXECUTE'),
  'RPC-02 set_session_status dapat dieksekusi authenticated'
);

SELECT ok(
  NOT has_function_privilege('anon', 'public.get_session_results(uuid)', 'EXECUTE'),
  'RPC-03 get_session_results tidak dapat dieksekusi anon'
);
SELECT ok(
  has_function_privilege('authenticated', 'public.get_session_results(uuid)', 'EXECUTE'),
  'RPC-03 get_session_results dapat dieksekusi authenticated'
);

-- 2. RPC Publik & Peserta (RPC-04..12): anon & authenticated diizinkan (9 cek)
SELECT ok(
  has_function_privilege('anon', 'public.get_session_public(text)', 'EXECUTE')
  AND has_function_privilege('authenticated', 'public.get_session_public(text)', 'EXECUTE'),
  'RPC-04 get_session_public terbuka untuk anon & authenticated'
);

SELECT ok(
  has_function_privilege('anon', 'public.join_session(text,text,text,uuid,boolean,text[])', 'EXECUTE')
  AND has_function_privilege('authenticated', 'public.join_session(text,text,text,uuid,boolean,text[])', 'EXECUTE'),
  'RPC-05 join_session terbuka untuk anon & authenticated'
);

SELECT ok(
  has_function_privilege('anon', 'public.start_attempt(text)', 'EXECUTE')
  AND has_function_privilege('authenticated', 'public.start_attempt(text)', 'EXECUTE'),
  'RPC-06 start_attempt terbuka untuk anon & authenticated'
);

SELECT ok(
  has_function_privilege('anon', 'public.get_attempt_state(text,uuid)', 'EXECUTE')
  AND has_function_privilege('authenticated', 'public.get_attempt_state(text,uuid)', 'EXECUTE'),
  'RPC-07 get_attempt_state terbuka untuk anon & authenticated'
);

SELECT ok(
  has_function_privilege('anon', 'public.submit_answer(text,uuid,text,text,uuid,jsonb)', 'EXECUTE')
  AND has_function_privilege('authenticated', 'public.submit_answer(text,uuid,text,text,uuid,jsonb)', 'EXECUTE'),
  'RPC-08 submit_answer terbuka untuk anon & authenticated'
);

SELECT ok(
  has_function_privilege('anon', 'public.submit_attempt(text,uuid,jsonb,uuid,jsonb,text)', 'EXECUTE')
  AND has_function_privilege('authenticated', 'public.submit_attempt(text,uuid,jsonb,uuid,jsonb,text)', 'EXECUTE'),
  'RPC-09 submit_attempt terbuka untuk anon & authenticated'
);

SELECT ok(
  has_function_privilege('anon', 'public.get_leaderboard(uuid,text)', 'EXECUTE')
  AND has_function_privilege('authenticated', 'public.get_leaderboard(uuid,text)', 'EXECUTE'),
  'RPC-10 get_leaderboard terbuka untuk anon & authenticated'
);

SELECT ok(
  has_function_privilege('anon', 'public.log_event(text,jsonb,text,text,text)', 'EXECUTE')
  AND has_function_privilege('authenticated', 'public.log_event(text,jsonb,text,text,text)', 'EXECUTE'),
  'RPC-11 log_event terbuka untuk anon & authenticated'
);

SELECT ok(
  has_function_privilege('anon', 'public.health_ping()', 'EXECUTE')
  AND has_function_privilege('authenticated', 'public.health_ping()', 'EXECUTE'),
  'RPC-12 health_ping terbuka untuk anon & authenticated'
);

-- 3. Isolasi skema app_internal, trigger, & nol fungsi liar untuk anon (7 cek)
SELECT ok(
  NOT has_schema_privilege('anon', 'app_internal', 'USAGE'),
  'anon tidak memiliki hak USAGE pada skema app_internal'
);

SELECT ok(
  NOT has_schema_privilege('authenticated', 'app_internal', 'USAGE'),
  'authenticated tidak memiliki hak USAGE pada skema app_internal'
);

SELECT is(
  (
    SELECT count(*)::int
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'app_internal'
      AND has_function_privilege('anon', p.oid, 'EXECUTE')
  ),
  0,
  'tidak ada satu pun fungsi di app_internal yang dapat dieksekusi anon'
);

SELECT is(
  (
    SELECT count(*)::int
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'app_internal'
      AND has_function_privilege('authenticated', p.oid, 'EXECUTE')
  ),
  0,
  'tidak ada satu pun fungsi di app_internal yang dapat dieksekusi authenticated'
);

SELECT is(
  (
    SELECT count(*)::int
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      -- Kecualikan fungsi milik ekstensi (seperti pgTAP saat suite tes berjalan)
      AND NOT EXISTS (
        SELECT 1 FROM pg_depend d
        WHERE d.objid = p.oid AND d.deptype = 'e'
      )
      AND has_function_privilege('anon', p.oid, 'EXECUTE')
      AND p.proname NOT IN (
        'get_session_public',
        'join_session',
        'start_attempt',
        'get_attempt_state',
        'submit_answer',
        'submit_attempt',
        'get_leaderboard',
        'log_event',
        'health_ping'
      )
  ),
  0,
  'tidak ada fungsi aplikasi di skema public yang terbuka ke anon di luar 9 RPC resmi Gelombang 1'
);

SELECT ok(
  NOT has_function_privilege('anon', 'public.handle_new_user()', 'EXECUTE')
  AND NOT has_function_privilege('authenticated', 'public.handle_new_user()', 'EXECUTE')
  AND NOT has_function_privilege('anon', 'public.set_updated_at()', 'EXECUTE')
  AND NOT has_function_privilege('authenticated', 'public.set_updated_at()', 'EXECUTE'),
  'fungsi trigger public (handle_new_user & set_updated_at) tertutup dari anon & authenticated'
);

-- Bukti runtime: eksekusi langsung RPC guru oleh role anon melempar 42501
SELECT throws_ok(
  $$
    DO $inner$
    BEGIN
      SET LOCAL ROLE anon;
      PERFORM public.get_session_results('00000000-0000-0000-0000-000000000001');
    END;
    $inner$;
  $$,
  '42501',
  NULL,
  'memanggil get_session_results sebagai anon ditolak Postgres (42501 permission denied)'
);

SELECT * FROM finish();

ROLLBACK;
