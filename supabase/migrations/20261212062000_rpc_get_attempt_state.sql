-- ============================================================================
-- Migrasi 38 (rpc_get_attempt_state) — TASK-44 (RPC-07)
-- TECH_SPEC §4.2, §4.3, FR-GAME-08
--
-- Memulihkan state percobaan setelah refresh atau putus koneksi singkat:
--   * Verifikasi token peserta -> cek kepemilikan attempt (ATTEMPT_NOT_FOUND)
--   * Jika status in_progress: perbarui HANYA state.last_activity_at tanpa
--     mengubah server_started_at soal aktif ataupun current_index
--   * Mengembalikan soal aktif tanpa kunci jawaban (memakai helper
--     app_internal.quiz_question_public), atau summary bila attempt sudah final
--   * Sesi yang sudah ended tetap boleh dibaca state-nya agar siswa melihat hasil
-- ============================================================================

CREATE OR REPLACE FUNCTION public.get_attempt_state(
  p_token text,
  p_attempt_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql VOLATILE SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_now timestamptz := clock_timestamp();
  v_participant_id uuid;
  v_attempt record;
  v_pub_settings jsonb;
  v_timer_detik int;
  v_konten jsonb;
  v_total_items int;
  v_answered_count int;
  v_current_idx int;
  v_current_item_id text;
  v_choice_order jsonb;
  v_current_q jsonb := NULL;
  v_summary jsonb := NULL;
BEGIN
  -- 1. Verifikasi token peserta
  IF p_token IS NULL OR btrim(p_token) = '' THEN
    RETURN app_internal.err('INVALID_PARTICIPANT_TOKEN');
  END IF;

  SELECT p.id
  INTO v_participant_id
  FROM public.participants p
  WHERE p.participant_token_hash = app_internal.hash_token(p_token)
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN app_internal.err('INVALID_PARTICIPANT_TOKEN');
  END IF;

  -- 2. Cari attempt milik peserta + info sesi terkait (boleh dibaca walau sesi ended)
  IF p_attempt_id IS NULL THEN
    RETURN app_internal.err('ATTEMPT_NOT_FOUND');
  END IF;

  SELECT
    a.id,
    a.status,
    a.skor_mentah,
    a.max_score,
    a.score_percent,
    a.accuracy_percent,
    a.duration_ms,
    a.verification_level,
    a.state,
    s.game_type,
    s.pengaturan,
    s.content_snapshot
  INTO v_attempt
  FROM public.attempts a
  JOIN public.sessions s ON s.id = a.session_id
  WHERE a.id = p_attempt_id
    AND a.participant_id = v_participant_id;

  IF NOT FOUND THEN
    RETURN app_internal.err('ATTEMPT_NOT_FOUND');
  END IF;

  -- 3. Hitung jumlah soal terjawab & total item dari snapshot sesi
  SELECT count(*)::int
  INTO v_answered_count
  FROM public.attempt_answers aa
  WHERE aa.attempt_id = v_attempt.id
    AND (aa.server_answered_at IS NOT NULL OR aa.is_correct IS NOT NULL);

  v_konten := CASE
    WHEN jsonb_typeof(v_attempt.content_snapshot) = 'object'
         AND jsonb_typeof(v_attempt.content_snapshot->'konten') = 'array'
      THEN v_attempt.content_snapshot->'konten'
    WHEN jsonb_typeof(v_attempt.content_snapshot) = 'array'
      THEN v_attempt.content_snapshot
    ELSE '[]'::jsonb
  END;

  IF v_attempt.game_type = 'groupsort' THEN
    SELECT COALESCE(sum(jsonb_array_length(COALESCE(g->'items', '[]'::jsonb))), 0)::int
    INTO v_total_items
    FROM jsonb_array_elements(v_konten) AS g;
  ELSE
    v_total_items := jsonb_array_length(v_konten);
  END IF;
  v_total_items := greatest(v_total_items, greatest(v_answered_count, 1));

  -- 4. Jika masih in_progress: perbarui last_activity_at & bangun soal aktif tanpa kunci
  IF v_attempt.status = 'in_progress' THEN
    -- Catatan: TIDAK mengubah attempt_answers.server_started_at maupun current_index
    UPDATE public.attempts
    SET state = jsonb_set(
      COALESCE(state, '{}'::jsonb),
      '{last_activity_at}',
      to_jsonb(v_now),
      true
    )
    WHERE id = v_attempt.id;

    IF v_attempt.game_type = 'quiz' THEN
      v_pub_settings := app_internal.session_public_settings(v_attempt.pengaturan);
      v_timer_detik  := CASE
        WHEN v_pub_settings ? 'timer_detik' AND jsonb_typeof(v_pub_settings->'timer_detik') = 'number'
          THEN (v_pub_settings->>'timer_detik')::int
        ELSE NULL
      END;

      v_current_idx     := COALESCE((v_attempt.state->>'current_index')::int, 0);
      v_current_item_id := v_attempt.state->'item_order'->>v_current_idx;
      v_choice_order    := v_attempt.state->'option_orders'->v_current_item_id;
      v_current_q       := app_internal.quiz_question_public(
        v_konten, v_current_item_id, v_choice_order, v_timer_detik
      );
    END IF;
  ELSE
    -- 5. Jika sudah final (submitted/auto_submitted/abandoned/expired): sertakan ringkasan skor
    v_summary := jsonb_build_object(
      'attempt_id', v_attempt.id,
      'status', v_attempt.status,
      'skor_mentah', v_attempt.skor_mentah,
      'max_score', v_attempt.max_score,
      'score_percent', v_attempt.score_percent,
      'accuracy_percent', v_attempt.accuracy_percent,
      'duration_ms', COALESCE(v_attempt.duration_ms, 0),
      'verification_level', v_attempt.verification_level
    );
  END IF;

  -- 6. Kembalikan respons sesuai kontrak GetAttemptStateDataSchema
  RETURN app_internal.ok(
    jsonb_build_object(
      'attempt_id', v_attempt.id,
      'game_type', v_attempt.game_type,
      'status', v_attempt.status,
      'answered_count', v_answered_count,
      'total_items', v_total_items,
      'max_score', v_attempt.max_score,
      'current', v_current_q,
      'summary', v_summary
    )
  );
END;
$$;

REVOKE ALL ON FUNCTION public.get_attempt_state(text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_attempt_state(text, uuid) TO anon, authenticated;

COMMENT ON FUNCTION public.get_attempt_state(text, uuid) IS
'RPC-07 pulihkan state attempt setelah refresh/putus (update last_activity_at, tidak ubah server_started_at, bebas is_correct).';
