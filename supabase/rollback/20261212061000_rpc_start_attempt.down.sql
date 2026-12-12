-- ============================================================
-- ROLLBACK: rpc_start_attempt (migrasi 37)
-- ============================================================
DROP FUNCTION IF EXISTS public.start_attempt(text);
DROP FUNCTION IF EXISTS app_internal.build_quiz_state(jsonb, boolean, boolean, timestamptz);
DROP FUNCTION IF EXISTS app_internal.quiz_question_public(jsonb, text, jsonb, int);
