-- ============================================================================
-- Migrasi 19 (fn_internal_scoring) — TASK-30
-- PRD §7.4.1, TECH_SPEC §4.3 RPC-08. Rumus skor otoritatif server.
--
-- quiz_points(benar, T_total, elapsed_ms):
--   salah -> 0; benar tanpa timer -> 100;
--   benar timer -> 100 + floor(50 * sisa/total),
--   sisa = max(0, total - max(0, elapsed-500)); telat -> bonus 0 (=100).
-- max_score_for(game, N, pakai_timer):
--   quiz N*150 / N*100; matching/groupsort/whackamole N*100.
-- ============================================================================

CREATE OR REPLACE FUNCTION app_internal.quiz_points(
  p_benar boolean,
  p_timer_total int,
  p_elapsed_ms int
)
RETURNS int
LANGUAGE sql IMMUTABLE
SET search_path = ''
AS $$
  SELECT CASE
    WHEN NOT p_benar THEN 0
    WHEN p_timer_total IS NULL THEN 100
    ELSE 100 + floor(
      50.0 * greatest(0, p_timer_total * 1000 - greatest(0, p_elapsed_ms - 500))
            / (p_timer_total * 1000)
    )::int
  END;
$$;

CREATE OR REPLACE FUNCTION app_internal.max_score_for(
  p_game text,
  p_n int,
  p_pakai_timer boolean DEFAULT false
)
RETURNS int
LANGUAGE sql IMMUTABLE
SET search_path = ''
AS $$
  SELECT CASE
    WHEN p_game = 'quiz' AND p_pakai_timer THEN p_n * 150
    WHEN p_game IN ('quiz','matching','groupsort','whackamole') THEN p_n * 100
    ELSE NULL
  END;
$$;

COMMENT ON FUNCTION app_internal.quiz_points(boolean, int, int) IS 'Poin Kuis per soal. Toleransi 500ms, telat bonus 0.';
COMMENT ON FUNCTION app_internal.max_score_for(text, int, boolean) IS 'Skor maksimum per game.';
