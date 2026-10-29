-- Skrip diagnosa minimal: 2 test saja.
-- Copy → SQL Editor dev → Run. Kirim SELURUH output.

BEGIN;

SELECT plan(2);

SELECT has_table('public', 'profiles', 'tabel ada');

INSERT INTO auth.users (id, raw_user_meta_data)
VALUES ('dddddddd-dddd-dddd-dddd-dddddddddddd', '{"role":"guru","nama":"Debug"}');

SELECT role AS hasil_debug FROM public.profiles
WHERE id = 'dddddddd-dddd-dddd-dddd-dddddddddddd';

SELECT * FROM finish();

ROLLBACK;
