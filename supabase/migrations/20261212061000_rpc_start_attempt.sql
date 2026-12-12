-- ============================================================================
-- Migrasi 37 (rpc_start_attempt) — TASK-43 (RPC-06, Kuis Gelombang 1)
-- TECH_SPEC §4.2, §4.3, §4.4, FR-GAME-01, FR-GAME-08, FR-ID-06
--
-- Berisi 2 helper internal agar RPC start_attempt, get_attempt_state, dan
-- submit_answer tetap ringkas, DRY, dan bebas kebocoran kunci jawaban:
--   1. app_internal.quiz_question_public(konten, item_id, choice_order, timer)
--      -> membangun objek soal Kuis publik strict (tanpa is_correct).
--   2. app_internal.build_quiz_state(konten, acak_soal, acak_opsi, now)
--      -> membangkitkan seed acak server, urutan soal/opsi deterministik,
--         current_index = 0, dan last_activity_at.
--
-- Serta 1 RPC publik:
--   3. public.start_attempt(p_token)
--      -> mulai attempt Kuis baru atau resume attempt in_progress (idempoten).
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Helper: bangun 1 soal Kuis publik tanpa kunci jawaban (strict FE schema)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION app_internal.quiz_question_public(
  p_konten jsonb,
  p_item_id text,
  p_choice_order jsonb DEFAULT NULL,
  p_timer_detik int DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql IMMUTABLE
SET search_path = ''
AS $$
DECLARE
  v_q jsonb;
  v_opsi jsonb := '[]'::jsonb;
  v_gambar_url text;
BEGIN
  IF p_konten IS NULL
     OR jsonb_typeof(p_konten) IS DISTINCT FROM 'array'
     OR p_item_id IS NULL THEN
    RETURN NULL;
  END IF;

  SELECT elem
  INTO v_q
  FROM jsonb_array_elements(p_konten) AS elem
  WHERE elem->>'item_id' = p_item_id
  LIMIT 1;

  IF v_q IS NULL THEN
    RETURN NULL;
  END IF;

  -- Hanya sertakan {choice_id, teks}; kunci is_correct tidak pernah dikirim ke klien
  IF jsonb_typeof(v_q->'opsi') = 'array' THEN
    IF p_choice_order IS NOT NULL
       AND jsonb_typeof(p_choice_order) = 'array'
       AND jsonb_array_length(p_choice_order) > 0 THEN
      SELECT COALESCE(
        jsonb_agg(
          jsonb_build_object(
            'choice_id', o.val->>'choice_id',
            'teks', COALESCE(o.val->>'teks', '')
          )
          ORDER BY ord.pos
        ),
        '[]'::jsonb
      )
      INTO v_opsi
      FROM jsonb_array_elements_text(p_choice_order) WITH ORDINALITY AS ord(cid, pos)
      JOIN jsonb_array_elements(v_q->'opsi') AS o(val)
        ON o.val->>'choice_id' = ord.cid;
    ELSE
      SELECT COALESCE(
        jsonb_agg(
          jsonb_build_object(
            'choice_id', o.val->>'choice_id',
            'teks', COALESCE(o.val->>'teks', '')
          )
          ORDER BY o.pos
        ),
        '[]'::jsonb
      )
      INTO v_opsi
      FROM jsonb_array_elements(v_q->'opsi') WITH ORDINALITY AS o(val, pos);
    END IF;
  END IF;

  v_gambar_url := CASE
    WHEN v_q ? 'gambar_url'
         AND jsonb_typeof(v_q->'gambar_url') = 'string'
         AND btrim(v_q->>'gambar_url') <> ''
      THEN v_q->>'gambar_url'
    ELSE NULL
  END;

  RETURN jsonb_build_object(
    'item_id', v_q->>'item_id',
    'pertanyaan', COALESCE(v_q->>'pertanyaan', ''),
    'opsi', v_opsi,
    'gambar_url', v_gambar_url,
    'timer_detik', p_timer_detik
  );
END;
$$;

REVOKE ALL ON FUNCTION app_internal.quiz_question_public(jsonb, text, jsonb, int) FROM PUBLIC, anon, authenticated;

COMMENT ON FUNCTION app_internal.quiz_question_public(jsonb, text, jsonb, int) IS
'Bangun 1 soal Kuis publik {item_id, pertanyaan, opsi:[{choice_id,teks}], gambar_url, timer_detik} tanpa is_correct.';

-- ----------------------------------------------------------------------------
-- 2. Helper: bangun state awal Kuis (seed server, urutan soal & opsi)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION app_internal.build_quiz_state(
  p_konten jsonb,
  p_acak_soal boolean,
  p_acak_opsi boolean,
  p_now timestamptz DEFAULT clock_timestamp()
)
RETURNS jsonb
LANGUAGE plpgsql VOLATILE
SET search_path = ''
AS $$
DECLARE
  v_seed text := encode(extensions.gen_random_bytes(8), 'hex');
  v_item_order jsonb;
  v_option_orders jsonb;
BEGIN
  -- Urutan soal: acak deterministik dari seed bila acak_soal = true, else urutan asli
  SELECT COALESCE(
    jsonb_agg(
      q.val->>'item_id'
      ORDER BY
        CASE
          WHEN p_acak_soal IS TRUE THEN md5(v_seed || ':item:' || COALESCE(q.val->>'item_id', ''))
          ELSE ''
        END,
        q.pos
    ),
    '[]'::jsonb
  )
  INTO v_item_order
  FROM jsonb_array_elements(p_konten) WITH ORDINALITY AS q(val, pos);

  -- Peta urutan opsi per item_id: acak deterministik bila acak_opsi = true, else urutan asli
  SELECT COALESCE(
    jsonb_object_agg(
      q.val->>'item_id',
      (
        SELECT COALESCE(
          jsonb_agg(
            o.val->>'choice_id'
            ORDER BY
              CASE
                WHEN p_acak_opsi IS TRUE THEN md5(
                  v_seed || ':opt:' || COALESCE(q.val->>'item_id', '') || ':' || COALESCE(o.val->>'choice_id', '')
                )
                ELSE ''
              END,
              o.pos
          ),
          '[]'::jsonb
        )
        FROM jsonb_array_elements(COALESCE(q.val->'opsi', '[]'::jsonb)) WITH ORDINALITY AS o(val, pos)
      )
    ),
    '{}'::jsonb
  )
  INTO v_option_orders
  FROM jsonb_array_elements(p_konten) AS q(val);

  RETURN jsonb_build_object(
    'seed', v_seed,
    'item_order', v_item_order,
    'option_orders', v_option_orders,
    'current_index', 0,
    'last_activity_at', COALESCE(p_now, clock_timestamp())
  );
END;
$$;

REVOKE ALL ON FUNCTION app_internal.build_quiz_state(jsonb, boolean, boolean, timestamptz) FROM PUBLIC, anon, authenticated;

COMMENT ON FUNCTION app_internal.build_quiz_state(jsonb, boolean, boolean, timestamptz) IS
'Bangun state awal attempts.state untuk Kuis: seed server, item_order, option_orders, current_index, last_activity_at.';

-- ----------------------------------------------------------------------------
-- 3. RPC-06: public.start_attempt (Kuis Gelombang 1)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.start_attempt(p_token text)
RETURNS jsonb
LANGUAGE plpgsql VOLATILE SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_now timestamptz := clock_timestamp();
  v_participant record;
  v_session record;
  v_eff_status text;
  v_submit_allowed boolean;
  v_pub_settings jsonb;
  v_timer_detik int;
  v_izinkan_main_ulang boolean;
  v_acak_soal boolean;
  v_acak_opsi boolean;
  v_konten jsonb;
  v_total_items int;
  v_attempt record;
  v_official_count int;
  v_next_attempt_no smallint;
  v_max_score int;
  v_state jsonb;
  v_attempt_id uuid;
  v_current_idx int;
  v_current_item_id text;
  v_choice_order jsonb;
  v_current_q jsonb;
BEGIN
  -- 1. Validasi & verifikasi token peserta (kunci baris peserta cegah race klik ganda)
  IF p_token IS NULL OR btrim(p_token) = '' THEN
    RETURN app_internal.err('INVALID_PARTICIPANT_TOKEN');
  END IF;

  SELECT p.id, p.session_id
  INTO v_participant
  FROM public.participants p
  WHERE p.participant_token_hash = app_internal.hash_token(p_token)
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN app_internal.err('INVALID_PARTICIPANT_TOKEN');
  END IF;

  -- 2. Ambil sesi & hitung status efektif saat ini
  SELECT
    s.id,
    s.game_type,
    s.status,
    s.pengaturan,
    s.content_snapshot,
    s.expires_at,
    s.closed_at
  INTO v_session
  FROM public.sessions s
  WHERE s.id = v_participant.session_id;

  IF NOT FOUND THEN
    RETURN app_internal.err('SESSION_NOT_FOUND');
  END IF;

  SELECT e.eff_status, e.submit_allowed
  INTO v_eff_status, v_submit_allowed
  FROM app_internal.effective_status(
    v_session.status,
    v_session.expires_at,
    v_session.closed_at,
    v_now
  ) e;

  IF v_eff_status = 'ended' THEN
    RETURN app_internal.err('SESSION_ENDED');
  END IF;

  -- 3. Baca pengaturan sesi & konten snapshot
  v_pub_settings       := app_internal.session_public_settings(v_session.pengaturan);
  v_timer_detik        := CASE
    WHEN v_pub_settings ? 'timer_detik' AND jsonb_typeof(v_pub_settings->'timer_detik') = 'number'
      THEN (v_pub_settings->>'timer_detik')::int
    ELSE NULL
  END;
  v_izinkan_main_ulang := COALESCE((v_pub_settings->>'izinkan_main_ulang')::boolean, false);

  v_konten := CASE
    WHEN jsonb_typeof(v_session.content_snapshot) = 'object'
         AND jsonb_typeof(v_session.content_snapshot->'konten') = 'array'
      THEN v_session.content_snapshot->'konten'
    WHEN jsonb_typeof(v_session.content_snapshot) = 'array'
      THEN v_session.content_snapshot
    ELSE '[]'::jsonb
  END;
  v_total_items := jsonb_array_length(v_konten);

  -- 4. Cek attempt in_progress (idempoten: langsung resume tanpa buat attempt baru)
  SELECT a.id, a.max_score, a.state
  INTO v_attempt
  FROM public.attempts a
  WHERE a.participant_id = v_participant.id
    AND a.status = 'in_progress'
  ORDER BY a.attempt_no DESC
  LIMIT 1;

  IF FOUND THEN
    -- Sesi closed hanya boleh resume selama masih dalam masa grace 10 menit
    IF v_eff_status = 'closed' AND v_submit_allowed IS NOT TRUE THEN
      RETURN app_internal.err('SESSION_ENDED');
    END IF;

    UPDATE public.attempts
    SET state = jsonb_set(COALESCE(state, '{}'::jsonb), '{last_activity_at}', to_jsonb(v_now), true)
    WHERE id = v_attempt.id;

    IF v_session.game_type <> 'quiz' THEN
      RETURN app_internal.err('VALIDATION_ERROR', 'Mode game ini belum didukung pada start_attempt Gelombang 1.');
    END IF;

    v_current_idx     := COALESCE((v_attempt.state->>'current_index')::int, 0);
    v_current_item_id := v_attempt.state->'item_order'->>v_current_idx;
    v_choice_order    := v_attempt.state->'option_orders'->v_current_item_id;
    v_current_q       := app_internal.quiz_question_public(
      v_konten, v_current_item_id, v_choice_order, v_timer_detik
    );

    RETURN app_internal.ok(
      jsonb_build_object(
        'attempt_id', v_attempt.id,
        'game_type', 'quiz',
        'total_items', v_total_items,
        'max_score', v_attempt.max_score,
        'current', v_current_q
      )
    );
  END IF;

  -- 5. Tidak ada attempt in_progress: cek status closed & jatah main ulang (FR-ID-06)
  IF v_eff_status = 'closed' THEN
    RETURN app_internal.err('SESSION_CLOSED');
  END IF;

  SELECT count(*)::int
  INTO v_official_count
  FROM public.attempts a
  WHERE a.participant_id = v_participant.id
    AND a.status IN ('submitted', 'auto_submitted')
    AND a.archived_at IS NULL;

  IF v_official_count > 0 AND v_izinkan_main_ulang IS NOT TRUE THEN
    RETURN app_internal.err('MAX_ATTEMPTS_REACHED');
  END IF;

  IF v_session.game_type <> 'quiz' THEN
    RETURN app_internal.err('VALIDATION_ERROR', 'Mode game ini belum didukung pada start_attempt Gelombang 1.');
  END IF;

  IF v_total_items <= 0 THEN
    RETURN app_internal.err('ACTIVITY_NOT_READY');
  END IF;

  -- 6. Buat attempt Kuis baru, state urutan soal/opsi, dan baris soal ke-1
  v_acak_soal := CASE
    WHEN v_session.pengaturan IS NOT NULL
         AND jsonb_typeof(v_session.pengaturan) = 'object'
         AND jsonb_typeof(v_session.pengaturan->'acak_soal') = 'boolean'
      THEN (v_session.pengaturan->>'acak_soal')::boolean
    ELSE false
  END;

  v_acak_opsi := CASE
    WHEN v_session.pengaturan IS NOT NULL
         AND jsonb_typeof(v_session.pengaturan) = 'object'
         AND jsonb_typeof(v_session.pengaturan->'acak_opsi') = 'boolean'
      THEN (v_session.pengaturan->>'acak_opsi')::boolean
    ELSE false
  END;

  v_state     := app_internal.build_quiz_state(v_konten, v_acak_soal, v_acak_opsi, v_now);
  v_max_score := app_internal.max_score_for('quiz', v_total_items, (v_timer_detik IS NOT NULL));

  SELECT (COALESCE(max(a.attempt_no), 0) + 1)::smallint
  INTO v_next_attempt_no
  FROM public.attempts a
  WHERE a.participant_id = v_participant.id;

  INSERT INTO public.attempts (
    participant_id,
    session_id,
    attempt_no,
    status,
    max_score,
    verification_level,
    state,
    started_at
  )
  VALUES (
    v_participant.id,
    v_session.id,
    v_next_attempt_no,
    'in_progress',
    v_max_score,
    'verified_full',
    v_state,
    v_now
  )
  RETURNING id INTO v_attempt_id;

  v_current_item_id := v_state->'item_order'->>0;
  v_choice_order    := v_state->'option_orders'->v_current_item_id;

  -- Catat server_started_at untuk soal ke-1 agar rumus bonus waktu otoritatif di server
  INSERT INTO public.attempt_answers (attempt_id, item_ref, server_started_at)
  VALUES (v_attempt_id, v_current_item_id, v_now);

  -- 7. Catat event analitik (tanpa PII) & kembalikan payload soal ke-1 tanpa kunci
  INSERT INTO public.analytics_events (
    event_name,
    session_id,
    participant_id,
    ts_server,
    metadata
  )
  VALUES (
    'attempt_started',
    v_session.id,
    v_participant.id,
    v_now,
    jsonb_build_object(
      'game_type', v_session.game_type,
      'attempt_no', v_next_attempt_no
    )
  );

  v_current_q := app_internal.quiz_question_public(
    v_konten, v_current_item_id, v_choice_order, v_timer_detik
  );

  RETURN app_internal.ok(
    jsonb_build_object(
      'attempt_id', v_attempt_id,
      'game_type', 'quiz',
      'total_items', v_total_items,
      'max_score', v_max_score,
      'current', v_current_q
    )
  );
END;
$$;

REVOKE ALL ON FUNCTION public.start_attempt(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.start_attempt(text) TO anon, authenticated;

COMMENT ON FUNCTION public.start_attempt(text) IS
'RPC-06 mulai atau resume attempt Kuis (idempoten, acak soal/opsi via seed server, tanpa kunci jawaban).';
