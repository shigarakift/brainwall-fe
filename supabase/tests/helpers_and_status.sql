-- ============================================================================
-- Tes pgTAP: helpers, effective_status, hit_rate_limit, health_ping
-- Mencakup TASK-24, TASK-25, TASK-26, TASK-35 (Tahap 2).
-- ============================================================================

BEGIN;

SELECT plan(31);

-- 1. app_internal.ok & app_internal.err (7 cek) -------------------------------
SELECT is(
  app_internal.ok('{"a":1}'::jsonb),
  '{"ok":true,"data":{"a":1}}'::jsonb,
  'ok() membungkus data dalam envelope standar'
);

SELECT is(
  (app_internal.err('SESSION_CLOSED')->>'ok')::boolean,
  false,
  'err(1 arg) mengembalikan ok = false'
);

SELECT is(
  app_internal.err('SESSION_CLOSED')->>'error_code',
  'SESSION_CLOSED'::text,
  'err(1 arg) mengisi error_code sesuai argumen'
);

SELECT ok(
  length(app_internal.err('SESSION_CLOSED')->>'message_id') > 0,
  'err(1 arg) mengisi pesan cadangan Bahasa Indonesia otomatis'
);

SELECT ok(
  NOT (app_internal.err('SESSION_CLOSED') ? 'details'),
  'err(1 arg) tidak menyertakan key details saat NULL'
);

SELECT is(
  app_internal.err('VALIDATION_ERROR', 'pesan-kustom')->>'message_id',
  'pesan-kustom'::text,
  'err(2 arg) mempertahankan kompatibilitas message_id kustom'
);

SELECT is(
  app_internal.err(
    'VALIDATION_ERROR',
    NULL,
    '{"fields":[{"field":"nickname","message":"Wajib diisi"}]}'::jsonb
  )->'details',
  '{"fields":[{"field":"nickname","message":"Wajib diisi"}]}'::jsonb,
  'err(3 arg) menyertakan object details'
);

-- 2. hash_token, new_token, device_hash (6 cek) -------------------------------
SELECT is(
  length(app_internal.hash_token('abc')),
  64,
  'hash_token menghasilkan 64 karakter hex'
);

SELECT is(
  app_internal.hash_token('abc'),
  'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'::text,
  'hash_token menghasilkan digest SHA-256 yang benar'
);

SELECT ok(
  app_internal.new_token() ~ '^[A-Za-z0-9_-]{43}$',
  'new_token menghasilkan 43 karakter base64url tanpa padding'
);

SELECT ok(
  app_internal.new_token() <> app_internal.new_token(),
  'dua panggilan new_token menghasilkan nilai berbeda'
);

SELECT ok(
  app_internal.device_hash('dev-1', '11111111-1111-1111-1111-111111111111'::uuid) ~ '^[0-9a-f]{12}$',
  'device_hash menghasilkan 12 karakter hex lowercase'
);

SELECT is(
  app_internal.device_hash(NULL, NULL),
  NULL::text,
  'device_hash mengembalikan NULL saat device_id NULL'
);

-- 3. app_internal.effective_status (10 cek) -----------------------------------
SELECT is(
  (SELECT eff_status FROM app_internal.effective_status(
    'open', '2026-11-01 10:00:00+00'::timestamptz, NULL, '2026-11-01 09:59:00+00'::timestamptz
  )),
  'open'::text,
  'sesi open sebelum expires_at tetap open'
);

SELECT is(
  (SELECT eff_status FROM app_internal.effective_status(
    'open', '2026-11-01 10:00:00+00'::timestamptz, NULL, '2026-11-01 10:01:00+00'::timestamptz
  )),
  'closed'::text,
  'sesi open 1 menit lewat expires_at menjadi closed (FR-SES-06)'
);

SELECT is(
  (SELECT eff_closed_at FROM app_internal.effective_status(
    'open', '2026-11-01 10:00:00+00'::timestamptz, NULL, '2026-11-01 10:01:00+00'::timestamptz
  )),
  '2026-11-01 10:00:00+00'::timestamptz,
  'eff_closed_at memakai expires_at saat expired'
);

SELECT is(
  (SELECT submit_allowed FROM app_internal.effective_status(
    'open', '2026-11-01 10:00:00+00'::timestamptz, NULL, '2026-11-01 10:01:00+00'::timestamptz
  )),
  true,
  'submit tetap diizinkan dalam grace period 10 menit'
);

SELECT is(
  (SELECT submit_allowed FROM app_internal.effective_status(
    'open', '2026-11-01 10:00:00+00'::timestamptz, NULL, '2026-11-01 10:10:00+00'::timestamptz
  )),
  true,
  'submit tetap diizinkan tepat di batas +10 menit'
);

SELECT is(
  (SELECT eff_status FROM app_internal.effective_status(
    'open', '2026-11-01 10:00:00+00'::timestamptz, NULL, '2026-11-01 10:10:01+00'::timestamptz
  )),
  'ended'::text,
  'sesi open melewati expires_at + 10 menit menjadi ended'
);

SELECT is(
  (SELECT submit_allowed FROM app_internal.effective_status(
    'open', '2026-11-01 10:00:00+00'::timestamptz, NULL, '2026-11-01 10:10:01+00'::timestamptz
  )),
  false,
  'submit ditolak setelah melewati grace period'
);

SELECT is(
  (SELECT eff_status FROM app_internal.effective_status(
    'closed', NULL, '2026-11-01 10:00:00+00'::timestamptz, '2026-11-01 10:15:00+00'::timestamptz
  )),
  'closed'::text,
  'sesi closed manual tidak otomatis menjadi ended (OQ-08)'
);

SELECT is(
  (SELECT submit_allowed FROM app_internal.effective_status(
    'closed', NULL, '2026-11-01 10:00:00+00'::timestamptz, '2026-11-01 10:15:00+00'::timestamptz
  )),
  false,
  'sesi closed manual menolak submit setelah lewat grace 10 menit'
);

SELECT is(
  (SELECT eff_closed_at FROM app_internal.effective_status(
    'ended', NULL, '2026-11-01 10:00:00+00'::timestamptz, '2026-11-01 10:20:00+00'::timestamptz
  )),
  '2026-11-01 10:00:00+00'::timestamptz,
  'sesi ended mempertahankan eff_closed_at yang sudah tercatat'
);

-- 4. app_internal.hit_rate_limit (5 cek) --------------------------------------
DO $$
DECLARE
  i int;
BEGIN
  FOR i IN 1..9 LOOP
    PERFORM app_internal.hit_rate_limit(
      'join', 'KODE01:devA', 10, '2026-11-01 10:00:15+00'::timestamptz
    );
  END LOOP;
END;
$$;

SELECT is(
  app_internal.hit_rate_limit('join', 'KODE01:devA', 10, '2026-11-01 10:00:20+00'::timestamptz),
  true,
  'hit_rate_limit panggilan ke-10 dari batas 10 masih lolos'
);

SELECT is(
  app_internal.hit_rate_limit('join', 'KODE01:devA', 10, '2026-11-01 10:00:25+00'::timestamptz),
  false,
  'hit_rate_limit panggilan ke-11 dari batas 10 ditolak'
);

SELECT is(
  app_internal.hit_rate_limit('join', 'KODE01:devB', 10, '2026-11-01 10:00:25+00'::timestamptz),
  true,
  'bucket key lain tetap lolos saat satu perangkat terblokir (aman NAT)'
);

SELECT is(
  app_internal.hit_rate_limit('join', NULL, 10, '2026-11-01 10:00:25+00'::timestamptz),
  false,
  'hit_rate_limit menolak key NULL dengan aman tanpa crash'
);

SELECT is(
  app_internal.hit_rate_limit('join', 'KODE01:devC', 0, '2026-11-01 10:00:25+00'::timestamptz),
  false,
  'hit_rate_limit menolak p_max <= 0 dengan aman'
);

-- 5. public.health_ping sebagai anon (3 cek) ----------------------------------
DO $$
DECLARE
  v_res jsonb;
BEGIN
  SET LOCAL ROLE anon;
  v_res := public.health_ping();
  RESET ROLE;
  PERFORM set_config('test.health_ping', v_res::text, true);
END;
$$;

SELECT is(
  (current_setting('test.health_ping')::jsonb->>'ok')::boolean,
  true,
  'health_ping dapat dipanggil anon dan mengembalikan ok = true'
);

SELECT is(
  (current_setting('test.health_ping')::jsonb->'data'->>'db')::boolean,
  true,
  'health_ping mengembalikan data.db = true'
);

SELECT ok(
  (current_setting('test.health_ping')::jsonb->'data'->>'server_time')
    ~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$',
  'health_ping mengembalikan data.server_time format UTC ISO 8601 (...Z)'
);

SELECT * FROM finish();

ROLLBACK;
