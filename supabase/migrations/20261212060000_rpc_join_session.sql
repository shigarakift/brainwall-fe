-- ============================================================================
-- Migrasi 36 (rpc_join_session) — TASK-41 & TASK-42 (RPC-05)
-- TECH_SPEC §4.2, §4.3, FR-AUTH-04, FR-ID-01/02/03, FR-SEC-04/07/08
--
-- Berisi 2 helper internal agar kode RPC utama tetap ringkas & mudah dibaca:
--   1. app_internal.session_public_settings(pengaturan)
--      -> mengekstrak pengaturan publik { timer_detik, izinkan_main_ulang }.
--   2. app_internal.pick_unique_nickname(session_id, base_nickname)
--      -> mengunci sesi dengan advisory lock & memberi sufiks #2, #3, ...
--         (case-insensitive, total <= 24 karakter).
--
-- Serta 1 RPC publik:
--   3. public.join_session(p_code, p_nama_asli, p_nickname, p_device_id,
--                          p_consent, p_capabilities)
--      -> rate limit, cek status sesi, validasi + anti-profanity, buat peserta
--         + identitas privat + token 256-bit (sekali tampil), catat analitik.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Helper: ekstrak pengaturan publik sesi (dipakai ulang lintas RPC)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION app_internal.session_public_settings(p_pengaturan jsonb)
RETURNS jsonb
LANGUAGE plpgsql IMMUTABLE
SET search_path = ''
AS $$
DECLARE
  v_cfg jsonb;
  v_timer_detik int;
  v_izinkan_main_ulang boolean;
BEGIN
  v_cfg := CASE
    WHEN p_pengaturan IS NOT NULL AND jsonb_typeof(p_pengaturan) = 'object'
      THEN p_pengaturan
    ELSE '{}'::jsonb
  END;

  v_timer_detik := CASE
    WHEN v_cfg ? 'timer_detik'
         AND jsonb_typeof(v_cfg->'timer_detik') = 'number'
         AND (v_cfg->>'timer_detik') ~ '^-?[0-9]+$'
      THEN (v_cfg->>'timer_detik')::int
    ELSE NULL
  END;

  v_izinkan_main_ulang := CASE
    WHEN v_cfg ? 'izinkan_main_ulang'
         AND jsonb_typeof(v_cfg->'izinkan_main_ulang') = 'boolean'
      THEN (v_cfg->>'izinkan_main_ulang')::boolean
    ELSE false
  END;

  RETURN jsonb_build_object(
    'timer_detik', v_timer_detik,
    'izinkan_main_ulang', v_izinkan_main_ulang
  );
END;
$$;

REVOKE ALL ON FUNCTION app_internal.session_public_settings(jsonb) FROM PUBLIC, anon, authenticated;

COMMENT ON FUNCTION app_internal.session_public_settings(jsonb) IS
'Ekstrak aman pengaturan publik sesi: {timer_detik, izinkan_main_ulang} dengan default standar.';

-- ----------------------------------------------------------------------------
-- 2. Helper: pilih nickname unik dalam satu sesi (aman konkurensi 40 siswa)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION app_internal.pick_unique_nickname(
  p_session_id uuid,
  p_base_nickname text
)
RETURNS text
LANGUAGE plpgsql VOLATILE
SET search_path = ''
AS $$
DECLARE
  v_candidate text := p_base_nickname;
  v_suffix int := 1;
  v_suffix_str text;
BEGIN
  -- Kunci transaksi per sesi agar join bersamaan dengan nickname sama tetap berurutan rapi
  PERFORM pg_advisory_xact_lock(hashtext(p_session_id::text));

  WHILE EXISTS (
    SELECT 1
    FROM public.participants p
    WHERE p.session_id = p_session_id
      AND lower(p.nickname) = lower(v_candidate)
  ) LOOP
    v_suffix := v_suffix + 1;
    v_suffix_str := ' #' || v_suffix::text;
    -- Potong nama dasar bila perlu agar hasil akhir tidak melebihi VARCHAR(24)
    v_candidate := rtrim(left(p_base_nickname, 24 - char_length(v_suffix_str))) || v_suffix_str;
  END LOOP;

  RETURN v_candidate;
END;
$$;

REVOKE ALL ON FUNCTION app_internal.pick_unique_nickname(uuid, text) FROM PUBLIC, anon, authenticated;

COMMENT ON FUNCTION app_internal.pick_unique_nickname(uuid, text) IS
'Pilih nickname unik (case-insensitive, <=24 char) dengan advisory lock per sesi (Dimas -> Dimas #2).';

-- ----------------------------------------------------------------------------
-- 3. RPC-05: public.join_session
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.join_session(
  p_code text,
  p_nama_asli text,
  p_nickname text,
  p_device_id uuid,
  p_consent boolean,
  p_capabilities text[] DEFAULT ARRAY[]::text[]
)
RETURNS jsonb
LANGUAGE plpgsql VOLATILE SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_now timestamptz := clock_timestamp();
  v_code text;
  v_code_char char(6);
  v_session record;
  v_eff_status text;
  v_wajib_nama_asli boolean;
  v_nama_asli text;
  v_nick_base text;
  v_nick_final text;
  v_fields jsonb := '[]'::jsonb;
  v_caps text[];
  v_token text;
  v_token_hash text;
  v_user_id uuid;
  v_participant_id uuid;
BEGIN
  -- 1. Normalisasi kode sesi & validasi identitas perangkat acak
  v_code := upper(btrim(COALESCE(p_code, '')));
  IF v_code = '' OR char_length(v_code) <> 6 THEN
    RETURN app_internal.err('SESSION_NOT_FOUND');
  END IF;

  IF p_device_id IS NULL THEN
    RETURN app_internal.err(
      'VALIDATION_ERROR',
      NULL,
      jsonb_build_object(
        'fields',
        jsonb_build_array(
          jsonb_build_object(
            'field', 'device_id',
            'message', 'Identitas perangkat tidak valid.'
          )
        )
      )
    );
  END IF;

  -- 2. Rate limit sebelum lookup DB: 10/menit per (kode, device_id) & 200/menit per kode
  IF NOT app_internal.hit_rate_limit('join', v_code || ':' || p_device_id::text, 10, v_now) THEN
    RETURN app_internal.err('RATE_LIMIT_EXCEEDED');
  END IF;

  IF NOT app_internal.hit_rate_limit('join_total', v_code, 200, v_now) THEN
    RETURN app_internal.err('RATE_LIMIT_EXCEEDED');
  END IF;

  -- 3. Cari sesi (jalur cepat pakai partial index ux_sessions_kode_aktif, lalu fallback ended)
  v_code_char := v_code::char(6);

  SELECT
    s.id,
    s.kode,
    s.game_type,
    s.status,
    s.integrity_level,
    s.pengaturan,
    s.expires_at,
    s.closed_at
  INTO v_session
  FROM public.sessions s
  WHERE s.kode = v_code_char
    AND s.status <> 'ended'
  LIMIT 1;

  IF NOT FOUND THEN
    SELECT
      s.id,
      s.kode,
      s.game_type,
      s.status,
      s.integrity_level,
      s.pengaturan,
      s.expires_at,
      s.closed_at
    INTO v_session
    FROM public.sessions s
    WHERE s.kode = v_code_char
    ORDER BY s.opened_at DESC
    LIMIT 1;
  END IF;

  IF NOT FOUND THEN
    RETURN app_internal.err('SESSION_NOT_FOUND');
  END IF;

  SELECT e.eff_status
  INTO v_eff_status
  FROM app_internal.effective_status(
    v_session.status,
    v_session.expires_at,
    v_session.closed_at,
    v_now
  ) e;

  IF v_eff_status = 'closed' THEN
    RETURN app_internal.err('SESSION_CLOSED');
  END IF;
  IF v_eff_status = 'ended' THEN
    RETURN app_internal.err('SESSION_ENDED');
  END IF;

  -- 4. Validasi nama_asli, nickname, persetujuan privasi, dan kata kasar
  v_wajib_nama_asli := CASE
    WHEN v_session.pengaturan IS NOT NULL
         AND jsonb_typeof(v_session.pengaturan) = 'object'
         AND v_session.pengaturan ? 'wajib_nama_asli'
         AND jsonb_typeof(v_session.pengaturan->'wajib_nama_asli') = 'boolean'
      THEN (v_session.pengaturan->>'wajib_nama_asli')::boolean
    ELSE true
  END;

  v_nama_asli := btrim(regexp_replace(COALESCE(p_nama_asli, ''), '\s+', ' ', 'g'));
  v_nick_base := btrim(regexp_replace(COALESCE(p_nickname, ''), '\s+', ' ', 'g'));

  IF v_wajib_nama_asli AND char_length(v_nama_asli) < 1 THEN
    v_fields := v_fields || jsonb_build_array(
      jsonb_build_object(
        'field', 'nama_asli',
        'message', 'Nama asli wajib diisi.'
      )
    );
  ELSIF char_length(v_nama_asli) > 60 THEN
    v_fields := v_fields || jsonb_build_array(
      jsonb_build_object(
        'field', 'nama_asli',
        'message', 'Nama asli maksimal 60 karakter.'
      )
    );
  END IF;

  IF char_length(v_nick_base) < 2 OR char_length(v_nick_base) > 20 THEN
    v_fields := v_fields || jsonb_build_array(
      jsonb_build_object(
        'field', 'nickname',
        'message', 'Nama panggilan harus 2 sampai 20 karakter.'
      )
    );
  END IF;

  IF p_consent IS NOT TRUE THEN
    v_fields := v_fields || jsonb_build_array(
      jsonb_build_object(
        'field', 'consent',
        'message', 'Persetujuan privasi wajib dicentang sebelum bergabung.'
      )
    );
  END IF;

  IF jsonb_array_length(v_fields) > 0 THEN
    RETURN app_internal.err('VALIDATION_ERROR', NULL, jsonb_build_object('fields', v_fields));
  END IF;

  IF (v_nama_asli <> '' AND app_internal.contains_profanity(v_nama_asli))
     OR app_internal.contains_profanity(v_nick_base) THEN
    RETURN app_internal.err('PROFANITY_DETECTED');
  END IF;

  -- 5. Filter kapabilitas perangkat hanya ke allowlist resmi
  SELECT COALESCE(array_agg(DISTINCT c ORDER BY c), ARRAY[]::text[])
  INTO v_caps
  FROM unnest(COALESCE(p_capabilities, ARRAY[]::text[])) AS c
  WHERE c IN ('no_fullscreen', 'lingkungan_terbatas');

  -- 6. Pilih nickname unik & bangkitkan token 256-bit (hanya hash yang disimpan)
  v_nick_final := app_internal.pick_unique_nickname(v_session.id, v_nick_base);
  v_token      := app_internal.new_token();
  v_token_hash := app_internal.hash_token(v_token);
  v_user_id    := auth.uid();

  -- 7. Simpan peserta (publik), identitas (privat UU PDP), dan event analitik (tanpa PII)
  INSERT INTO public.participants (
    session_id,
    user_id,
    nickname,
    participant_token_hash,
    capability_flags,
    joined_at
  )
  VALUES (
    v_session.id,
    v_user_id,
    v_nick_final,
    v_token_hash,
    v_caps,
    v_now
  )
  RETURNING id INTO v_participant_id;

  INSERT INTO public.participant_identities (
    participant_id,
    session_id,
    nama_asli,
    consent_accepted_at
  )
  VALUES (
    v_participant_id,
    v_session.id,
    v_nama_asli,
    v_now
  );

  INSERT INTO public.analytics_events (
    event_name,
    session_id,
    participant_id,
    ts_server,
    metadata
  )
  VALUES (
    'student_joined',
    v_session.id,
    v_participant_id,
    v_now,
    jsonb_build_object(
      'dev', app_internal.device_hash(p_device_id::text, v_session.id),
      'caps', to_jsonb(v_caps),
      'has_account', (v_user_id IS NOT NULL)
    )
  );

  -- 8. Kembalikan token sekali saja beserta ringkasan sesi publik
  RETURN app_internal.ok(
    jsonb_build_object(
      'participant_id', v_participant_id,
      'participant_token', v_token,
      'nickname', v_nick_final,
      'session', jsonb_build_object(
        'id', v_session.id,
        'kode', btrim(v_session.kode),
        'game_type', v_session.game_type,
        'integrity_level', v_session.integrity_level,
        'pengaturan_publik', app_internal.session_public_settings(v_session.pengaturan)
      )
    )
  );
END;
$$;

REVOKE ALL ON FUNCTION public.join_session(text, text, text, uuid, boolean, text[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.join_session(text, text, text, uuid, boolean, text[]) TO anon, authenticated;

COMMENT ON FUNCTION public.join_session(text, text, text, uuid, boolean, text[]) IS
'RPC-05 gabung sesi: rate limit, status efektif, validasi & profanity, nickname unik #N, token 256-bit, identitas privat.';
