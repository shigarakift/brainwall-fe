-- ============================================================================
-- Migrasi 30 (fix_integrity_quiz_finalize) — Tahap 4
-- Perbaikan forward-only untuk TASK-29, TASK-30, TASK-31:
--   * app_internal.process_integrity_events : cek array/object/metadata aman,
--       pisah flag no_fullscreen vs lingkungan_terbatas, update attempts.penalty_weight_total
--   * app_internal.quiz_points              : NULL-safe p_benar/p_elapsed_ms + guard timer<=0
--   * app_internal.max_score_for            : guard p_n <= 0 / NULL
--   * app_internal.finalize_attempt         : clock_timestamp(), accuracy_percent terpisah,
--       clamp skor>=0 & duration_ms anti-overflow int32, NULL-safe p_status
-- ============================================================================

-- 1. app_internal.process_integrity_events ------------------------------------
CREATE OR REPLACE FUNCTION app_internal.process_integrity_events(
  p_attempt_id uuid,
  p_level text,
  p_caps text[],
  p_events jsonb,
  p_sumber text DEFAULT 'klien'
)
RETURNS int
LANGUAGE plpgsql VOLATILE
SET search_path = ''
AS $$
DECLARE
  v_n int;
  v_ev jsonb;
  v_jenis text;
  v_meta jsonb;
  v_w record;
  v_bobot smallint;
  v_penalty int := 0;
  v_lingkungan_terbatas boolean := COALESCE(p_caps @> ARRAY['lingkungan_terbatas'], false);
  v_no_fullscreen boolean := COALESCE(p_caps @> ARRAY['no_fullscreen'], false);
BEGIN
  IF p_level = 'off' THEN
    RETURN 0;
  END IF;
  IF p_level IS DISTINCT FROM 'standar' AND p_level IS DISTINCT FROM 'ketat' THEN
    RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
  END IF;
  IF p_events IS NULL THEN
    RETURN 0;
  END IF;
  IF jsonb_typeof(p_events) IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
  END IF;

  v_n := jsonb_array_length(p_events);
  IF v_n > 50 THEN
    RAISE EXCEPTION 'TOO_MANY_EVENTS' USING ERRCODE = 'P0001';
  END IF;

  FOR v_ev IN SELECT * FROM jsonb_array_elements(p_events) LOOP
    IF jsonb_typeof(v_ev) IS DISTINCT FROM 'object' THEN
      RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
    END IF;

    v_jenis := v_ev->>'jenis';
    IF v_jenis IS NULL THEN
      RAISE EXCEPTION 'UNKNOWN_EVENT' USING ERRCODE = 'P0001';
    END IF;

    -- Tolak jenis server-only dari klien
    IF p_sumber = 'klien' AND v_jenis IN ('reaksi_tak_wajar', 'dugaan_spoofing') THEN
      RAISE EXCEPTION 'FORBIDDEN_EVENT' USING ERRCODE = 'P0001';
    END IF;

    v_meta := CASE
      WHEN v_ev ? 'metadata' AND jsonb_typeof(v_ev->'metadata') IS DISTINCT FROM 'null'
        THEN v_ev->'metadata'
      ELSE '{}'::jsonb
    END;
    IF jsonb_typeof(v_meta) IS DISTINCT FROM 'object' THEN
      RAISE EXCEPTION 'VALIDATION_ERROR' USING ERRCODE = 'P0001';
    END IF;
    IF octet_length(v_meta::text) > 256 THEN
      RAISE EXCEPTION 'METADATA_TOO_BIG' USING ERRCODE = 'P0001';
    END IF;

    SELECT * INTO v_w
    FROM app_internal.integrity_weights
    WHERE jenis = v_jenis;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'UNKNOWN_EVENT' USING ERRCODE = 'P0001';
    END IF;

    v_bobot := v_w.bobot;
    -- lingkungan_terbatas (WhatsApp IAB/WebView): tab_tersembunyi & keluar_fullscreen -> 0
    IF v_lingkungan_terbatas AND v_jenis IN ('tab_tersembunyi', 'keluar_fullscreen') THEN
      v_bobot := 0;
    -- no_fullscreen (Safari iOS): hanya keluar_fullscreen -> 0; pindah tab tetap kena bobot
    ELSIF v_no_fullscreen AND v_jenis = 'keluar_fullscreen' THEN
      v_bobot := 0;
    END IF;

    INSERT INTO public.integrity_events (attempt_id, jenis, kategori, bobot, metadata)
    VALUES (p_attempt_id, v_jenis, v_w.kategori, v_bobot, v_meta);

    IF v_w.kategori = 'keras' THEN
      v_penalty := v_penalty + v_bobot;
    END IF;
  END LOOP;

  IF v_penalty > 0 THEN
    UPDATE public.attempts
    SET penalty_weight_total = penalty_weight_total + v_penalty
    WHERE id = p_attempt_id;
  END IF;

  RETURN v_penalty;
END;
$$;

COMMENT ON FUNCTION app_internal.process_integrity_events(uuid, text, text[], jsonb, text) IS
'Proses event integritas server-side + update attempts.penalty_weight_total. Return penalty batch.';

-- 2. app_internal.quiz_points & app_internal.max_score_for --------------------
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
    WHEN p_benar IS NOT TRUE THEN 0
    WHEN p_timer_total IS NULL OR p_timer_total <= 0 THEN 100
    WHEN p_elapsed_ms IS NULL THEN 100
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
    WHEN p_n IS NULL OR p_n <= 0 THEN NULL
    WHEN p_game = 'quiz' AND p_pakai_timer IS TRUE THEN p_n * 150
    WHEN p_game IN ('quiz', 'matching', 'groupsort', 'whackamole') THEN p_n * 100
    ELSE NULL
  END;
$$;

COMMENT ON FUNCTION app_internal.quiz_points(boolean, int, int) IS
'Poin Kuis per soal (NULL-safe, guard timer<=0). Toleransi 500ms, telat bonus 0.';
COMMENT ON FUNCTION app_internal.max_score_for(text, int, boolean) IS
'Skor maksimum per game. NULL bila game tak dikenal atau N <= 0.';

-- 3. app_internal.finalize_attempt --------------------------------------------
-- Hapus signature lama (4 argumen) agar tidak ambigu dengan signature baru (5 argumen).
DROP FUNCTION IF EXISTS app_internal.finalize_attempt(uuid, text, int, timestamptz);

CREATE OR REPLACE FUNCTION app_internal.finalize_attempt(
  p_attempt_id uuid,
  p_status text DEFAULT 'submitted',
  p_skor_luar int DEFAULT NULL,
  p_now timestamptz DEFAULT clock_timestamp(),
  p_accuracy numeric(5,2) DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql VOLATILE
SET search_path = ''
AS $$
DECLARE
  v_a record;
  v_snapshot jsonb;
  v_now timestamptz := COALESCE(p_now, clock_timestamp());
  v_skor int;
  v_benar_cnt int;
  v_ans_cnt int;
  v_total_items int;
  v_persen numeric(5,2);
  v_akurasi numeric(5,2);
  v_dur int;
BEGIN
  SELECT * INTO v_a
  FROM public.attempts
  WHERE id = p_attempt_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'ATTEMPT_NOT_FOUND' USING ERRCODE = 'P0001';
  END IF;
  IF v_a.status <> 'in_progress' THEN
    RAISE EXCEPTION 'ALREADY_FINAL' USING ERRCODE = 'P0001';
  END IF;
  IF p_status IS NULL OR p_status NOT IN ('submitted', 'auto_submitted', 'expired', 'abandoned') THEN
    RAISE EXCEPTION 'BAD_STATUS' USING ERRCODE = 'P0001';
  END IF;

  IF p_skor_luar IS NULL THEN
    SELECT content_snapshot INTO v_snapshot
    FROM public.sessions
    WHERE id = v_a.session_id;

    SELECT
      COALESCE(sum(poin), 0)::int,
      count(*) FILTER (WHERE is_correct IS TRUE)::int,
      count(*)::int
    INTO v_skor, v_benar_cnt, v_ans_cnt
    FROM public.attempt_answers
    WHERE attempt_id = p_attempt_id;

    v_skor := greatest(0, v_skor);
    v_persen := least(100.00, greatest(0.00,
      round((v_skor::numeric / greatest(v_a.max_score, 1) * 100), 2)
    ));

    v_total_items := CASE
      WHEN jsonb_typeof(v_snapshot) = 'array' AND jsonb_array_length(v_snapshot) > 0
        THEN jsonb_array_length(v_snapshot)
      WHEN jsonb_typeof(v_snapshot) = 'object'
           AND jsonb_typeof(v_snapshot->'items') = 'array'
           AND jsonb_array_length(v_snapshot->'items') > 0
        THEN jsonb_array_length(v_snapshot->'items')
      ELSE greatest(v_ans_cnt, 1)
    END;

    v_akurasi := COALESCE(
      p_accuracy,
      least(100.00, greatest(0.00, round((v_benar_cnt::numeric / v_total_items * 100), 2)))
    );
  ELSE
    v_skor := greatest(0, p_skor_luar);
    v_persen := least(100.00, greatest(0.00,
      round((v_skor::numeric / greatest(v_a.max_score, 1) * 100), 2)
    ));
    v_akurasi := least(100.00, greatest(0.00, COALESCE(p_accuracy, v_persen)));
  END IF;

  v_dur := least(
    2147483647,
    greatest(0, floor(extract(epoch FROM (v_now - v_a.started_at)) * 1000)::bigint)
  )::int;

  UPDATE public.attempts SET
    status = p_status,
    skor_mentah = v_skor,
    score_percent = v_persen,
    accuracy_percent = v_akurasi,
    duration_ms = v_dur,
    finished_at = v_now
  WHERE id = p_attempt_id;

  RETURN jsonb_build_object(
    'skor_mentah', v_skor,
    'score_percent', v_persen,
    'accuracy_percent', v_akurasi,
    'duration_ms', v_dur,
    'status', p_status
  );
END;
$$;

COMMENT ON FUNCTION app_internal.finalize_attempt(uuid, text, int, timestamptz, numeric) IS
'Finalisasi attempt (clock_timestamp, accuracy_percent terpisah, anti-overflow durasi).';
