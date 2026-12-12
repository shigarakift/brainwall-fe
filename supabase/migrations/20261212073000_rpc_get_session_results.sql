-- ============================================================================
-- Migrasi 42 (rpc_get_session_results) — TASK-49 (RPC-03)
-- TECH_SPEC §4.2, §4.3, FR-SCO-04, FR-SCO-08, FR-SES-07
--
-- Tabel hasil lengkap per sesi khusus guru pemilik:
--   * Otorisasi: hanya auth.uid() ber-role 'guru' (UNAUTHORIZED) dan pemilik
--     sesi (FORBIDDEN); sesi tak ada -> SESSION_NOT_FOUND.
--   * Memuat identitas privat nama_asli (hanya lewat RPC ini untuk guru pemilik).
--   * Mengecualikan attempt yang diarsipkan (archived_at IS NOT NULL).
--   * Menandai perlu_ditinjau = true bila ada event reaksi_tak_wajar / dugaan_spoofing.
--   * Hemat memori: tidak memuat content_snapshot & memakai CTE flagged_attempts.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.get_session_results(p_session_id uuid)
RETURNS jsonb
LANGUAGE plpgsql VOLATILE SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid;
  v_role text;
  v_session record;
  v_eff_status text;
  v_participant_count int;
  v_rows jsonb;
BEGIN
  -- 1. Autentikasi & verifikasi role guru
  v_uid := auth.uid();
  IF v_uid IS NULL THEN
    RETURN app_internal.err('UNAUTHORIZED');
  END IF;

  SELECT p.role
  INTO v_role
  FROM public.profiles p
  WHERE p.id = v_uid;

  IF NOT FOUND OR v_role IS DISTINCT FROM 'guru' THEN
    RETURN app_internal.err('UNAUTHORIZED');
  END IF;

  -- 2. Lookup metadata ringan sesi (tanpa menarik content_snapshot) & cek kepemilikan
  IF p_session_id IS NULL THEN
    RETURN app_internal.err('SESSION_NOT_FOUND');
  END IF;

  SELECT
    s.id,
    s.teacher_id,
    s.kode,
    s.game_type,
    s.status,
    s.integrity_level,
    s.opened_at,
    s.expires_at,
    s.closed_at
  INTO v_session
  FROM public.sessions s
  WHERE s.id = p_session_id;

  IF NOT FOUND THEN
    RETURN app_internal.err('SESSION_NOT_FOUND');
  END IF;

  IF v_session.teacher_id IS DISTINCT FROM v_uid THEN
    RETURN app_internal.err('FORBIDDEN');
  END IF;

  -- 3. Hitung status efektif sesi & jumlah peserta sesi ini
  SELECT e.eff_status
  INTO v_eff_status
  FROM app_internal.effective_status(
    v_session.status,
    v_session.expires_at,
    v_session.closed_at
  ) e;

  SELECT count(*)::int
  INTO v_participant_count
  FROM public.participants p
  WHERE p.session_id = p_session_id;

  -- 4. Pilih attempt terbaik (non-archived) per peserta di sesi ini saja + flag tinjau
  WITH best_attempts AS (
    SELECT DISTINCT ON (a.participant_id)
      a.id AS attempt_id,
      a.participant_id,
      a.skor_mentah,
      a.max_score,
      a.score_percent,
      a.accuracy_percent,
      a.duration_ms,
      a.verification_level,
      a.penalty_weight_total,
      a.status,
      a.finished_at
    FROM public.attempts a
    WHERE a.session_id = p_session_id
      AND a.archived_at IS NULL
    ORDER BY
      a.participant_id,
      -- Prioritaskan attempt resmi (submitted/auto_submitted), lalu in_progress, lalu lainnya
      CASE
        WHEN a.status IN ('submitted', 'auto_submitted') THEN 0
        WHEN a.status = 'in_progress' THEN 1
        ELSE 2
      END ASC,
      a.skor_mentah DESC,
      COALESCE(a.duration_ms, 2147483647) ASC,
      a.finished_at ASC NULLS LAST,
      a.id ASC
  ),
  flagged_attempts AS (
    SELECT DISTINCT ie.attempt_id
    FROM public.integrity_events ie
    JOIN best_attempts ba ON ba.attempt_id = ie.attempt_id
    WHERE ie.jenis IN ('reaksi_tak_wajar', 'dugaan_spoofing')
  )
  SELECT COALESCE(
    jsonb_agg(
      jsonb_build_object(
        'participant_id', p.id,
        'attempt_id', ba.attempt_id,
        'nama_asli', COALESCE(pi.nama_asli, ''),
        'nickname', p.nickname,
        'skor_mentah', ba.skor_mentah,
        'max_score', ba.max_score,
        'score_percent', ba.score_percent,
        'accuracy_percent', ba.accuracy_percent,
        'duration_ms', ba.duration_ms,
        'verification_level', ba.verification_level,
        'penalty_weight_total', ba.penalty_weight_total,
        'status', ba.status,
        'finished_at', ba.finished_at,
        'capability_flags', to_jsonb(COALESCE(p.capability_flags, ARRAY[]::text[])),
        'perlu_ditinjau', (fa.attempt_id IS NOT NULL)
      )
      ORDER BY
        CASE WHEN ba.status IN ('submitted', 'auto_submitted') THEN 0 ELSE 1 END ASC,
        ba.skor_mentah DESC,
        COALESCE(ba.duration_ms, 2147483647) ASC,
        p.nickname ASC
    ),
    '[]'::jsonb
  )
  INTO v_rows
  FROM best_attempts ba
  JOIN public.participants p
    ON p.id = ba.participant_id
   AND p.session_id = p_session_id
  LEFT JOIN public.participant_identities pi
    ON pi.participant_id = p.id
   AND pi.session_id = p_session_id
  LEFT JOIN flagged_attempts fa
    ON fa.attempt_id = ba.attempt_id;

  -- 5. Kembalikan metadata sesi + rows hasil sesuai GetSessionResultsDataSchema
  RETURN app_internal.ok(
    jsonb_build_object(
      'session', jsonb_build_object(
        'id', v_session.id,
        'kode', btrim(v_session.kode),
        'game_type', v_session.game_type,
        'status', v_eff_status,
        'integrity_level', v_session.integrity_level,
        'opened_at', v_session.opened_at,
        'participant_count', v_participant_count
      ),
      'rows', v_rows
    )
  );
END;
$$;

REVOKE ALL ON FUNCTION public.get_session_results(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_session_results(uuid) TO authenticated;

COMMENT ON FUNCTION public.get_session_results(uuid) IS
'RPC-03 tabel hasil lengkap per sesi khusus guru pemilik (nama_asli, skor, verifikasi, perlu_ditinjau, bebas arsip).';
