-- ============================================================================
-- Tes pgTAP: score_matching, score_groupsort, score_whack
-- Mencakup TASK-32, TASK-33, TASK-34 (Tahap 5).
-- ============================================================================

BEGIN;

SELECT plan(31);

-- 1. app_internal.score_matching (10 cek) -------------------------------------
DO $$
DECLARE
  v_snap jsonb := '{
    "cards": [
      {"card_id":"p1:L","pair_id":"p1","side":"left"},  {"card_id":"p1:R","pair_id":"p1","side":"right"},
      {"card_id":"p2:L","pair_id":"p2","side":"left"},  {"card_id":"p2:R","pair_id":"p2","side":"right"},
      {"card_id":"p3:L","pair_id":"p3","side":"left"},  {"card_id":"p3:R","pair_id":"p3","side":"right"},
      {"card_id":"p4:L","pair_id":"p4","side":"left"},  {"card_id":"p4:R","pair_id":"p4","side":"right"},
      {"card_id":"p5:L","pair_id":"p5","side":"left"},  {"card_id":"p5:R","pair_id":"p5","side":"right"},
      {"card_id":"p6:L","pair_id":"p6","side":"left"},  {"card_id":"p6:R","pair_id":"p6","side":"right"}
    ]
  }'::jsonb;
  v_flips jsonb := '[
    {"left":"p1:L","right":"p2:R","t":1000},
    {"left":"p1:L","right":"p3:R","t":2000},
    {"left":"p1:L","right":"p1:R","t":3000},
    {"left":"p2:L","right":"p2:R","t":6000},
    {"left":"p3:L","right":"p3:R","t":10000},
    {"left":"p4:L","right":"p4:R","t":15000},
    {"left":"p5:L","right":"p5:R","t":20000},
    {"left":"p6:L","right":"p6:R","t":25000}
  ]'::jsonb;
  v_res jsonb;
BEGIN
  v_res := app_internal.score_matching(v_snap, v_flips, 25000);
  PERFORM set_config('test.m_ok', v_res::text, true);
END;
$$;

SELECT is(
  (current_setting('test.m_ok')::jsonb->>'skor')::int,
  570,
  'score_matching 6 pasang, 25 detik, 2 mismatch = 570 (TASK-32 AC)'
);

SELECT is(
  (current_setting('test.m_ok')::jsonb->>'mismatch')::int,
  2,
  'score_matching menghitung 2 mismatch'
);

SELECT is(
  (current_setting('test.m_ok')::jsonb->>'flag_reaksi')::boolean,
  false,
  'score_matching 25 detik untuk 6 pasang tidak memicu flag_reaksi'
);

SELECT is(
  (app_internal.score_matching(
    '{"pairs":[{"pair_id":"p1"},{"pair_id":"p2"},{"pair_id":"p3"}]}'::jsonb,
    '[{"left":"p1","right":"p1"},{"left":"p2","right":"p2"},{"left":"p3","right":"p3"}]'::jsonb,
    2000
  )->>'flag_reaksi')::boolean,
  true,
  'score_matching durasi < N*1.2 detik memicu flag_reaksi = true'
);

SELECT throws_ok(
  $$
    SELECT app_internal.score_matching(
      '{"pairs":[{"pair_id":"p1"},{"pair_id":"p2"},{"pair_id":"p3"}]}'::jsonb,
      '[{"left":"x","right":"x"},{"left":"x","right":"x"},{"left":"x","right":"x"}]'::jsonb,
      10000
    )
  $$,
  'P0001',
  'VALIDATION_ERROR',
  'score_matching menolak fake ID yang tidak ada di snapshot'
);

SELECT throws_ok(
  $$
    SELECT app_internal.score_matching(
      '{"pairs":[{"pair_id":"p1"},{"pair_id":"p2"},{"pair_id":"p3"}]}'::jsonb,
      '[{"left":"p1","right":"p1"},{"left":"p1","right":"p1"},{"left":"p1","right":"p1"}]'::jsonb,
      10000
    )
  $$,
  'P0001',
  'VALIDATION_ERROR',
  'score_matching menolak pasangan yang sama dibuka ulang setelah cocok'
);

SELECT throws_ok(
  $$
    SELECT app_internal.score_matching(
      '{"cards":[{"card_id":"p1:L","pair_id":"p1","side":"left"},{"card_id":"p1:R","pair_id":"p1","side":"right"},{"card_id":"p2:L","pair_id":"p2","side":"left"},{"card_id":"p2:R","pair_id":"p2","side":"right"}]}'::jsonb,
      '[{"left":"p1:L","right":"p2:L"},{"left":"p1:L","right":"p1:R"},{"left":"p2:L","right":"p2:R"}]'::jsonb,
      10000
    )
  $$,
  'P0001',
  'VALIDATION_ERROR',
  'score_matching menolak flip dua kartu dari sisi yang sama'
);

SELECT throws_ok(
  $$
    SELECT app_internal.score_matching(
      '{"pairs":[{"pair_id":"p1"},{"pair_id":"p2"},{"pair_id":"p3"}]}'::jsonb,
      '[{"left":"p1","right":"p1"},{"left":"p2","right":"p2"}]'::jsonb,
      10000
    )
  $$,
  'P0001',
  'VALIDATION_ERROR',
  'score_matching menolak log yang tidak menyelesaikan semua pasangan'
);

SELECT throws_ok(
  $$
    SELECT app_internal.score_matching(
      '{"pairs":[{"pair_id":"p1"}]}'::jsonb,
      '[{"left":"p1","right":"p1"}]'::jsonb,
      NULL
    )
  $$,
  'P0001',
  'VALIDATION_ERROR',
  'score_matching menolak p_dur_server_ms NULL'
);

SELECT is(
  (app_internal.score_matching(
    '[{"pair_id":"p1","kiri_teks":"A","kanan_teks":"1"},{"pair_id":"p2","kiri_teks":"B","kanan_teks":"2"},{"pair_id":"p3","kiri_teks":"C","kanan_teks":"3"}]'::jsonb,
    '[{"left":"p1:L","right":"p1:R"},{"left":"p2:L","right":"p2:R"},{"left":"p3:L","right":"p3:R"}]'::jsonb,
    4000
  )->>'skor')::int,
  300,
  'score_matching mendukung snapshot array konten pairs + card_id :L/:R'
);

-- 2. app_internal.score_groupsort (9 cek) -------------------------------------
SELECT is(
  (app_internal.score_groupsort(
    '[
      {"group_id":"g1","nama_grup":"Buah","items":[{"item_id":"i1","teks":"Apel"},{"item_id":"i2","teks":"Jeruk"}]},
      {"group_id":"g2","nama_grup":"Sayur","items":[{"item_id":"i3","teks":"Bayam"},{"item_id":"i4","teks":"Wortel"}]}
    ]'::jsonb,
    '[
      {"item_id":"i1","group_id":"g1","t":1000},
      {"item_id":"i2","group_id":"g1","t":2000},
      {"item_id":"i3","group_id":"g2","t":3000},
      {"item_id":"i4","group_id":"g1","t":4000}
    ]'::jsonb,
    false
  )->>'skor')::int,
  300,
  'score_groupsort kanonikal tanpa cek_instan: 3 benar = 300'
);

DO $$
DECLARE
  v_res jsonb;
BEGIN
  v_res := app_internal.score_groupsort(
    '[
      {"group_id":"g1","nama_grup":"Buah","items":[{"item_id":"i1","teks":"Apel"},{"item_id":"i2","teks":"Jeruk"}]},
      {"group_id":"g2","nama_grup":"Sayur","items":[{"item_id":"i3","teks":"Bayam"},{"item_id":"i4","teks":"Wortel"}]}
    ]'::jsonb,
    '[
      {"item_id":"i1","group_id":"g2","t":1000},
      {"item_id":"i1","group_id":"g1","t":2000},
      {"item_id":"i2","group_id":"g1","t":3000},
      {"item_id":"i3","group_id":"g2","t":4000},
      {"item_id":"i4","group_id":"g2","t":5000}
    ]'::jsonb,
    true
  );
  PERFORM set_config('test.gs_inst', v_res::text, true);
END;
$$;

SELECT is(
  (current_setting('test.gs_inst')::jsonb->>'skor')::int,
  375,
  'score_groupsort cek_instan 4 benar + 1 salah dikoreksi = 375'
);

SELECT is(
  (current_setting('test.gs_inst')::jsonb->>'n_benar')::int,
  4,
  'score_groupsort menghitung n_benar dari penempatan terakhir'
);

SELECT is(
  (current_setting('test.gs_inst')::jsonb->>'n_salah')::int,
  1,
  'score_groupsort menghitung n_salah termasuk yang sudah dikoreksi'
);

SELECT is(
  (current_setting('test.gs_inst')::jsonb->>'accuracy_percent')::numeric,
  100.00::numeric,
  'score_groupsort mengembalikan accuracy_percent = 100.00'
);

SELECT throws_ok(
  $$
    SELECT app_internal.score_groupsort(
      '{"items":[{"item_id":"i1","group_id":"g1"},{"item_id":"i2","group_id":"g2"}]}'::jsonb,
      '[{"item_id":"i1","group_id":"grup_palsu","t":1000},{"item_id":"i2","group_id":"g2","t":2000}]'::jsonb,
      false
    )
  $$,
  'P0001',
  'VALIDATION_ERROR',
  'score_groupsort menolak group_id palsu yang tidak ada di snapshot'
);

SELECT throws_ok(
  $$
    SELECT app_internal.score_groupsort(
      '{"items":[{"item_id":"i1","group_id":"g1"},{"item_id":"i2","group_id":"g2"}]}'::jsonb,
      '[{"item_id":"item_palsu","group_id":"g1","t":1000}]'::jsonb,
      false
    )
  $$,
  'P0001',
  'VALIDATION_ERROR',
  'score_groupsort menolak item_id palsu'
);

SELECT throws_ok(
  $$
    SELECT app_internal.score_groupsort(
      '{"items":[{"item_id":"i1","group_id":"g1"},{"item_id":"i2","group_id":"g2"}]}'::jsonb,
      '[]'::jsonb,
      false
    )
  $$,
  'P0001',
  'VALIDATION_ERROR',
  'score_groupsort menolak placements kosong (item belum ditempatkan semua)'
);

SELECT is(
  (app_internal.score_groupsort(
    '{"items":[{"item_id":"i1","group_id":"g1"},{"item_id":"i2","group_id":"g2"}]}'::jsonb,
    '[{"item_id":"i1","group_id":"g1","t":1000},{"item_id":"i2","group_id":"g2","t":2000}]'::jsonb,
    false
  )->>'skor')::int,
  200,
  'score_groupsort tetap kompatibel dengan snapshot format flat items[]'
);

-- 3. app_internal.score_whack (12 cek) ----------------------------------------
DO $$
DECLARE
  v_snap jsonb := '[
    {"item_id":"q1","pertanyaan":"1+1","opsi":[{"choice_id":"c1","teks":"2","is_correct":true},{"choice_id":"c2","teks":"3","is_correct":false}]},
    {"item_id":"q2","pertanyaan":"2+2","opsi":[{"choice_id":"c1","teks":"4","is_correct":true},{"choice_id":"c2","teks":"5","is_correct":false}]},
    {"item_id":"q3","pertanyaan":"3+3","opsi":[{"choice_id":"c1","teks":"6","is_correct":true},{"choice_id":"c2","teks":"7","is_correct":false}]}
  ]'::jsonb;
  v_res jsonb;
BEGIN
  v_res := app_internal.score_whack(
    v_snap,
    '[
      {"item_id":"q1","choice_id":"c1","spawn_t":100.5,"hit_t":600.75},
      {"item_id":"q2","choice_id":"c1","spawn_t":1000.25,"hit_t":1500.5},
      {"item_id":"q3","choice_id":"c1","spawn_t":2000.0,"hit_t":2500.1}
    ]'::jsonb,
    3,
    60
  );
  PERFORM set_config('test.w_ok', v_res::text, true);
END;
$$;

SELECT is(
  (current_setting('test.w_ok')::jsonb->>'skor')::int,
  300,
  'score_whack kanonikal qa menerima float performance.now() dan menghasilkan skor 300'
);

SELECT is(
  current_setting('test.w_ok')::jsonb->>'selesai_sebab',
  'semua_benar'::text,
  'score_whack berhenti dengan sebab semua_benar'
);

SELECT is(
  (current_setting('test.w_ok')::jsonb->>'flag_reaksi')::boolean,
  false,
  'score_whack reaksi >= 250ms tidak memicu flag_reaksi'
);

DO $$
DECLARE
  v_snap jsonb := '[
    {"item_id":"q1","opsi":[{"choice_id":"c1","is_correct":true},{"choice_id":"c2","is_correct":false}]},
    {"item_id":"q2","opsi":[{"choice_id":"c1","is_correct":true},{"choice_id":"c2","is_correct":false}]}
  ]'::jsonb;
  v_res jsonb;
BEGIN
  -- 2 salah (nyawa habis), lalu 1 benar setelah nyawa 0 (harus diabaikan)
  v_res := app_internal.score_whack(
    v_snap,
    '[
      {"item_id":"q1","choice_id":"c2","spawn_t":100,"hit_t":500},
      {"item_id":"q1","choice_id":"c2","spawn_t":600,"hit_t":1000},
      {"item_id":"q1","choice_id":"c1","spawn_t":1100,"hit_t":1500}
    ]'::jsonb,
    2,
    60
  );
  PERFORM set_config('test.w_dead', v_res::text, true);
END;
$$;

SELECT is(
  (current_setting('test.w_dead')::jsonb->>'skor')::int,
  0,
  'score_whack mengabaikan tap benar setelah nyawa habis'
);

SELECT is(
  current_setting('test.w_dead')::jsonb->>'selesai_sebab',
  'nyawa_habis'::text,
  'score_whack melaporkan selesai_sebab = nyawa_habis'
);

SELECT is(
  (app_internal.score_whack(
    '{"items":[{"item_id":"q1","benar_choice":"c1"},{"item_id":"q2","benar_choice":"c1"},{"item_id":"q3","benar_choice":"c1"}]}'::jsonb,
    '[
      {"item_id":"q1","choice_id":"c1","spawn_t":100,"hit_t":200},
      {"item_id":"q2","choice_id":"c1","spawn_t":500,"hit_t":600},
      {"item_id":"q3","choice_id":"c1","spawn_t":900,"hit_t":1000}
    ]'::jsonb,
    3,
    60
  )->>'flag_reaksi')::boolean,
  true,
  'score_whack > 2 tap dengan reaksi < 250ms memicu flag_reaksi = true'
);

SELECT is(
  (app_internal.score_whack(
    '{"items":[{"item_id":"q1","benar_choice":"c1"},{"item_id":"q2","benar_choice":"c1"}]}'::jsonb,
    '[
      {"item_id":"q1","choice_id":"c1","spawn_t":100,"hit_t":500},
      {"item_id":"q2","choice_id":"c1","spawn_t":60500,"hit_t":61000}
    ]'::jsonb,
    3,
    60
  )->>'skor')::int,
  100,
  'score_whack menghentikan skor saat hit_t melewati ronde_detik'
);

SELECT throws_ok(
  $$
    SELECT app_internal.score_whack(
      '{"items":[{"item_id":"q1","benar_choice":"c1"}]}'::jsonb,
      '[{"item_id":"q1","choice_id":"c1","spawn_t":100}]'::jsonb,
      3,
      60
    )
  $$,
  'P0001',
  'VALIDATION_ERROR',
  'score_whack menolak tap tanpa hit_t (NULL)'
);

SELECT throws_ok(
  $$
    SELECT app_internal.score_whack(
      '{"items":[{"item_id":"q1","benar_choice":"c1"}]}'::jsonb,
      '[{"item_id":"q1","choice_id":"c1","spawn_t":500,"hit_t":400}]'::jsonb,
      3,
      60
    )
  $$,
  'P0001',
  'VALIDATION_ERROR',
  'score_whack menolak hit_t < spawn_t'
);

SELECT throws_ok(
  $$
    SELECT app_internal.score_whack(
      '{"items":[{"item_id":"q1","benar_choice":"c1"},{"item_id":"q2","benar_choice":"c1"}]}'::jsonb,
      '[
        {"item_id":"q1","choice_id":"c1","spawn_t":1000,"hit_t":1500},
        {"item_id":"q2","choice_id":"c1","spawn_t":500,"hit_t":900}
      ]'::jsonb,
      3,
      60
    )
  $$,
  'P0001',
  'VALIDATION_ERROR',
  'score_whack menolak urutan hit_t yang mundur (tidak monoton)'
);

SELECT throws_ok(
  $$
    SELECT app_internal.score_whack(
      '[{"item_id":"q1","opsi":[{"choice_id":"c1","is_correct":true},{"choice_id":"c2","is_correct":false}]}]'::jsonb,
      '[{"item_id":"q1","choice_id":"c99","spawn_t":100,"hit_t":500}]'::jsonb,
      3,
      60
    )
  $$,
  'P0001',
  'VALIDATION_ERROR',
  'score_whack menolak choice_id palsu yang tidak ada di opsi soal'
);

SELECT is(
  (app_internal.score_whack(
    '{"items":[{"item_id":"q1","benar_choice":"c1"}]}'::jsonb,
    '[{"item_id":"q1","choice_id":"c1","spawn_t":100,"hit_t":500}]'::jsonb,
    3,
    60
  )->>'skor')::int,
  100,
  'score_whack tetap kompatibel dengan snapshot legacy {items:[{benar_choice}]}'
);

SELECT * FROM finish();

ROLLBACK;
