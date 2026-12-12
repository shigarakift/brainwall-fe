-- ============================================================================
-- Migrasi 41 (rpc_get_leaderboard) — TASK-48 (RPC-10)
-- TECH_SPEC §4.2, §4.3, FR-SCO-03
--
-- Berisi:
--   1. Indeks parsial idx_attempts_leaderboard agar polling leaderboard
--      tiap 15 detik oleh 40+ siswa tetap ringan di server spek kecil.
--   2. public.get_leaderboard(p_session_id, p_token):
--      * Read-only (STABLE), tanpa lock, tanpa menyentuh participant_identities
--        ataupun content_snapshot (nol kebocoran nama_asli).
--      * Urutan: best_score DESC, best_duration_ms ASC.
--      * Top 50 + baris pemain saat ini bila di luar 50.
--      * Tetap bisa dipanggil setelah sesi berakhir (ended).
-- ============================================================================

-- 1. Indeks parsial khusus peringkat (hanya attempt resmi & tidak diarsipkan) -
CREATE INDEX IF NOT EXISTS idx_attempts_leaderboard
  ON public.attempts (session_id, skor_mentah DESC, duration_ms ASC)
  WHERE status IN ('submitted', 'auto_submitted') AND archived_at IS NULL;

-- 2. RPC-10: public.get_leaderboard -------------------------------------------
CREATE OR REPLACE FUNCTION public.get_leaderboard(
  p_session_id uuid,
  p_token text
)
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_participant_id uuid;
  v_entries jsonb;
BEGIN
  -- 1. Verifikasi token peserta HARUS milik sesi yang diminta
  IF p_session_id IS NULL OR p_token IS NULL OR btrim(p_token) = '' THEN
    RETURN app_internal.err('INVALID_PARTICIPANT_TOKEN');
  END IF;

  SELECT p.id
  INTO v_participant_id
  FROM public.participants p
  WHERE p.participant_token_hash = app_internal.hash_token(p_token)
    AND p.session_id = p_session_id
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN app_internal.err('INVALID_PARTICIPANT_TOKEN');
  END IF;

  -- 2. Ambil 1 attempt terbaik per peserta, beri peringkat, lalu ambil Top 50 + diri sendiri
  -- Catatan privasi: tabel participant_identities TIDAK di-JOIN (nama_asli tidak pernah terbaca)
  WITH best_attempts AS (
    SELECT DISTINCT ON (a.participant_id)
      a.participant_id,
      a.skor_mentah AS best_score,
      a.duration_ms AS raw_duration_ms,
      COALESCE(a.duration_ms, 0) AS best_duration_ms,
      a.finished_at
    FROM public.attempts a
    WHERE a.session_id = p_session_id
      AND a.status IN ('submitted', 'auto_submitted')
      AND a.archived_at IS NULL
    ORDER BY
      a.participant_id,
      a.skor_mentah DESC,
      COALESCE(a.duration_ms, 2147483647) ASC,
      a.finished_at ASC NULLS LAST,
      a.id ASC
  ),
  ranked AS (
    SELECT
      row_number() OVER (
        ORDER BY
          b.best_score DESC,
          COALESCE(b.raw_duration_ms, 2147483647) ASC,
          b.finished_at ASC NULLS LAST,
          b.participant_id ASC
      )::int AS rank,
      b.participant_id,
      p.nickname,
      b.best_score,
      b.best_duration_ms
    FROM best_attempts b
    JOIN public.participants p ON p.id = b.participant_id
  )
  SELECT COALESCE(
    jsonb_agg(
      jsonb_build_object(
        'rank', r.rank,
        'nickname', r.nickname,
        'best_score', r.best_score,
        'best_duration_ms', r.best_duration_ms,
        'is_current_player', (r.participant_id = v_participant_id)
      )
      ORDER BY r.rank ASC
    ),
    '[]'::jsonb
  )
  INTO v_entries
  FROM ranked r
  WHERE r.rank <= 50 OR r.participant_id = v_participant_id;

  RETURN app_internal.ok(
    jsonb_build_object('entries', v_entries)
  );
END;
$$;

REVOKE ALL ON FUNCTION public.get_leaderboard(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_leaderboard(uuid, text) TO anon, authenticated;

COMMENT ON FUNCTION public.get_leaderboard(uuid, text) IS
'RPC-10 papan peringkat sesi (STABLE read-only, Top 50 + pemain saat ini, hanya nickname bebas nama_asli).';
