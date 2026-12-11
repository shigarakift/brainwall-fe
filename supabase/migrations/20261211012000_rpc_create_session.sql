-- ============================================================================
-- Migrasi 34 (rpc_create_session) — TASK-38 & TASK-39 (RPC-01)
-- TECH_SPEC §4.2, §4.3, FR-SES-01/02/07, FR-ACT-02/03/05, FR-GAME-05, FR-INT-01
--
-- Berisi:
--   1. app_internal.new_session_code() : kode 6 karakter dari alfabet 31 char
--      tanpa karakter ambigu (0/O/1/I/L) memakai rejection sampling (< 248).
--   2. public.create_session(...)       : validasi guru, kepemilikan & kesiapan
--      aktivitas, kompatibilitas game, gabung pengaturan (sesi menang),
--      salinan snapshot imutabel, retry bentrok kode 5x, event session_opened.
-- ============================================================================

-- 1. app_internal.new_session_code() ------------------------------------------
CREATE OR REPLACE FUNCTION app_internal.new_session_code()
RETURNS text
LANGUAGE plpgsql VOLATILE
SET search_path = ''
AS $$
DECLARE
  c_alphabet CONSTANT text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  v_code text := '';
  v_bytes bytea;
  v_i int;
  v_byte int;
BEGIN
  WHILE char_length(v_code) < 6 LOOP
    v_bytes := extensions.gen_random_bytes(16);
    FOR v_i IN 0..15 LOOP
      v_byte := get_byte(v_bytes, v_i);
      -- Buang byte >= 248 (31 * 8) agar distribusi modulo 31 seragam tanpa bias
      IF v_byte < 248 THEN
        v_code := v_code || substr(c_alphabet, (v_byte % 31) + 1, 1);
        EXIT WHEN char_length(v_code) = 6;
      END IF;
    END LOOP;
  END LOOP;

  RETURN v_code;
END;
$$;

REVOKE ALL ON FUNCTION app_internal.new_session_code() FROM PUBLIC, anon, authenticated;

COMMENT ON FUNCTION app_internal.new_session_code() IS
'Bangkitkan kode sesi 6 karakter dari alfabet 31 char bebas 0/O/1/I/L via rejection sampling (byte < 248).';

-- 2. public.create_session(...) -----------------------------------------------
CREATE OR REPLACE FUNCTION public.create_session(
  p_activity_id uuid,
  p_game_type text,
  p_pengaturan jsonb DEFAULT '{}',
  p_integrity_level text DEFAULT 'standar',
  p_expires_at timestamptz DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql VOLATILE SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_defaults CONSTANT jsonb := jsonb_build_object(
    'timer_detik', NULL,
    'acak_soal', false,
    'acak_opsi', false,
    'jumlah_nyawa', 3,
    'ronde_detik', 60,
    'mole_ms', 1500,
    'spawn_ms', 900,
    'cek_instan', false,
    'izinkan_main_ulang', false,
    'wajib_nama_asli', true
  );
  v_uid uuid;
  v_role text;
  v_fields jsonb := '[]'::jsonb;
  v_act record;
  v_compatible boolean;
  v_merged jsonb;
  v_snapshot jsonb;
  v_now timestamptz;
  v_kode text;
  v_session_id uuid;
  v_try int;
  v_constraint text;
BEGIN
  -- 1. Autentikasi dan role guru
  v_uid := auth.uid();
  IF v_uid IS NULL THEN
    RETURN app_internal.err('UNAUTHORIZED');
  END IF;

  SELECT p.role INTO v_role
  FROM public.profiles p
  WHERE p.id = v_uid;

  IF NOT FOUND OR v_role IS DISTINCT FROM 'guru' THEN
    RETURN app_internal.err('UNAUTHORIZED');
  END IF;

  -- 2. Validasi parameter masukan
  IF p_integrity_level IS NULL OR p_integrity_level NOT IN ('off', 'standar', 'ketat') THEN
    v_fields := v_fields || jsonb_build_array(
      jsonb_build_object(
        'field', 'integrity_level',
        'message', 'Level integritas harus bernilai off, standar, atau ketat.'
      )
    );
  END IF;

  IF p_pengaturan IS NOT NULL AND jsonb_typeof(p_pengaturan) IS DISTINCT FROM 'object' THEN
    v_fields := v_fields || jsonb_build_array(
      jsonb_build_object(
        'field', 'pengaturan',
        'message', 'Pengaturan sesi harus berupa objek JSON.'
      )
    );
  END IF;

  IF p_expires_at IS NOT NULL AND p_expires_at <= clock_timestamp() THEN
    v_fields := v_fields || jsonb_build_array(
      jsonb_build_object(
        'field', 'expires_at',
        'message', 'Waktu kedaluwarsa harus di masa depan.'
      )
    );
  END IF;

  IF jsonb_array_length(v_fields) > 0 THEN
    RETURN app_internal.err('VALIDATION_ERROR', NULL, jsonb_build_object('fields', v_fields));
  END IF;

  -- 3. Pemeriksaan aktivitas, kepemilikan, dan kesiapan konten
  SELECT
    a.id,
    a.teacher_id,
    a.jenis_konten,
    a.konten,
    a.pengaturan,
    a.content_schema_version,
    a.status
  INTO v_act
  FROM public.activities a
  WHERE a.id = p_activity_id
    AND a.deleted_at IS NULL;

  IF NOT FOUND THEN
    RETURN app_internal.err('ACTIVITY_NOT_FOUND');
  END IF;

  IF v_act.teacher_id IS DISTINCT FROM v_uid THEN
    RETURN app_internal.err('FORBIDDEN');
  END IF;

  IF v_act.status IS DISTINCT FROM 'siap'
     OR app_internal.validate_content(v_act.jenis_konten, v_act.konten) IS NOT NULL THEN
    RETURN app_internal.err('ACTIVITY_NOT_READY');
  END IF;

  -- 4. Kompatibilitas jenis_konten dengan p_game_type
  v_compatible := CASE v_act.jenis_konten
    WHEN 'qa'     THEN p_game_type IN ('quiz', 'whackamole')
    WHEN 'pairs'  THEN p_game_type = 'matching'
    WHEN 'groups' THEN p_game_type = 'groupsort'
    ELSE false
  END;

  IF v_compatible IS NOT TRUE THEN
    RETURN app_internal.err(
      'VALIDATION_ERROR',
      'Jenis game tidak kompatibel dengan jenis konten aktivitas.',
      jsonb_build_object(
        'fields',
        jsonb_build_array(
          jsonb_build_object(
            'field', 'game_type',
            'message', 'Jenis game tidak kompatibel dengan jenis konten aktivitas.'
          )
        )
      )
    );
  END IF;

  -- 5. Penggabungan pengaturan (presedensi: defaults < template < sesi) tanpa mengubah activities
  IF v_act.pengaturan IS NOT NULL AND jsonb_typeof(v_act.pengaturan) IS DISTINCT FROM 'object' THEN
    RETURN app_internal.err(
      'VALIDATION_ERROR',
      'Pengaturan sesi tidak valid.',
      jsonb_build_object(
        'fields',
        jsonb_build_array(
          jsonb_build_object(
            'field', 'pengaturan',
            'message', 'Pengaturan aktivitas tidak valid.'
          )
        )
      )
    );
  END IF;

  v_merged := v_defaults
    || COALESCE(v_act.pengaturan, '{}'::jsonb)
    || COALESCE(p_pengaturan, '{}'::jsonb);

  IF app_internal.validate_settings(v_merged) IS NOT NULL THEN
    RETURN app_internal.err(
      'VALIDATION_ERROR',
      'Pengaturan sesi tidak valid.',
      jsonb_build_object(
        'fields',
        jsonb_build_array(
          jsonb_build_object(
            'field', 'pengaturan',
            'message', 'Pengaturan sesi mengandung kunci atau nilai tidak valid.'
          )
        )
      )
    );
  END IF;

  -- 6. Snapshot imutabel & INSERT sesi (retry 5x pada bentrok kode aktif)
  v_snapshot := jsonb_build_object(
    'jenis_konten', v_act.jenis_konten,
    'konten', v_act.konten
  );
  v_now := clock_timestamp();

  FOR v_try IN 1..5 LOOP
    v_kode := app_internal.new_session_code();
    BEGIN
      INSERT INTO public.sessions (
        activity_id,
        teacher_id,
        kode,
        game_type,
        status,
        integrity_level,
        pengaturan,
        content_snapshot,
        content_schema_version,
        opened_at,
        expires_at
      )
      VALUES (
        v_act.id,
        v_uid,
        v_kode,
        p_game_type,
        'open',
        p_integrity_level,
        v_merged,
        v_snapshot,
        v_act.content_schema_version,
        v_now,
        p_expires_at
      )
      RETURNING id INTO v_session_id;

      EXIT;
    EXCEPTION
      WHEN unique_violation THEN
        GET STACKED DIAGNOSTICS v_constraint = CONSTRAINT_NAME;
        IF v_constraint = 'ux_sessions_kode_aktif' AND v_try < 5 THEN
          CONTINUE;
        END IF;
        RAISE;
    END;
  END LOOP;

  -- 7. Catat event analitik tanpa PII
  INSERT INTO public.analytics_events (
    event_name,
    session_id,
    participant_id,
    ts_server,
    metadata
  )
  VALUES (
    'session_opened',
    v_session_id,
    NULL,
    v_now,
    jsonb_build_object(
      'game_type', p_game_type,
      'jenis_konten', v_act.jenis_konten,
      'integrity_level', p_integrity_level
    )
  );

  -- 8. Kembalikan respons sukses
  RETURN app_internal.ok(
    jsonb_build_object(
      'session_id', v_session_id,
      'kode', v_kode,
      'join_path', '/join/' || v_kode
    )
  );
END;
$$;

REVOKE ALL ON FUNCTION public.create_session(uuid, text, jsonb, text, timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_session(uuid, text, jsonb, text, timestamptz) TO authenticated;

COMMENT ON FUNCTION public.create_session(uuid, text, jsonb, text, timestamptz) IS
'RPC-01 membuka sesi baru dari aktivitas siap: validasi guru/konten/game/pengaturan, snapshot imutabel, kode 6 char.';
