-- ============================================================================
-- Migrasi 9 (rls_grants) — TASK-20 + TASK-21
-- TECH_SPEC §3.6, FR-AUTH-02/03, FR-ID-02, FR-SEC-01
--
-- Prinsip: deny-by-default.
--   * RLS aktif di SEMUA tabel public.
--   * anon tidak punya akses tabel apa pun (hanya RPC).
--   * authenticated hanya menyentuh tabel lewat policy kepemilikan.
--   * Tabel privat peserta/hasil: nol akses langsung (guru baca via RPC).
--   * EXECUTE fungsi dicabut default; tiap RPC di-GRANT eksplisit di migrasi RPC.
-- ============================================================================

-- ============================================================================
-- BAGIAN 1 — Aktifkan RLS di semua tabel public
-- ============================================================================
ALTER TABLE public.profiles               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activities             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assets                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.participants           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.participant_identities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attempts               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attempt_answers        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.integrity_events       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.idempotency_keys       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rate_limits            ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- BAGIAN 2 — Cabut GRANT tabel (deny by default)
-- ============================================================================
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon;
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM authenticated;

-- profiles: hanya SELECT + UPDATE(nama). role dijaga postgres (UPDATE nama saja).
GRANT SELECT          ON public.profiles TO authenticated;
GRANT UPDATE (nama)   ON public.profiles TO authenticated;

-- activities: SELECT/INSERT/UPDATE (tanpa DELETE — hapus = soft delete)
GRANT SELECT, INSERT, UPDATE ON public.activities TO authenticated;

-- assets: SELECT/INSERT/DELETE (kepemilikan lewat aktivitas)
GRANT SELECT, INSERT, DELETE ON public.assets TO authenticated;

-- sessions: SELECT saja. INSERT/UPDATE lewat RPC.
GRANT SELECT ON public.sessions TO authenticated;

-- participant_identities: SELECT saja (guru pemilik sesi). Koreksi lewat RPC.
GRANT SELECT ON public.participant_identities TO authenticated;

-- audit_logs: SELECT saja (actor sendiri). Ditulis oleh fungsi.
GRANT SELECT ON public.audit_logs TO authenticated;

-- participants, attempts, attempt_answers, integrity_events,
-- idempotency_keys, analytics_events, rate_limits: TANPA grant langsung.

-- ============================================================================
-- BAGIAN 3 — Policy profiles (FR-AUTH-02)
-- ============================================================================
CREATE POLICY profiles_select_self ON public.profiles
  FOR SELECT TO authenticated
  USING (id = auth.uid());

CREATE POLICY profiles_update_self ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- ============================================================================
-- BAGIAN 4 — Policy activities (FR-ACT-02)
-- ============================================================================
CREATE POLICY activities_select_own ON public.activities
  FOR SELECT TO authenticated
  USING (teacher_id = auth.uid());

CREATE POLICY activities_insert_own ON public.activities
  FOR INSERT TO authenticated
  WITH CHECK (
    teacher_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'guru'
    )
  );

CREATE POLICY activities_update_own ON public.activities
  FOR UPDATE TO authenticated
  USING (teacher_id = auth.uid())
  WITH CHECK (teacher_id = auth.uid());

-- Tanpa policy DELETE → soft delete saja.

-- ============================================================================
-- BAGIAN 5 — Policy assets (mengikuti kepemilikan aktivitas)
-- ============================================================================
CREATE POLICY assets_select_own ON public.assets
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.activities a
    WHERE a.id = activity_id AND a.teacher_id = auth.uid()
  ));

CREATE POLICY assets_insert_own ON public.assets
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.activities a
    WHERE a.id = activity_id AND a.teacher_id = auth.uid()
  ));

CREATE POLICY assets_delete_own ON public.assets
  FOR DELETE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.activities a
    WHERE a.id = activity_id AND a.teacher_id = auth.uid()
  ));

-- ============================================================================
-- BAGIAN 6 — Policy sessions (SELECT milik sendiri; sisanya lewat RPC)
-- ============================================================================
CREATE POLICY sessions_select_own ON public.sessions
  FOR SELECT TO authenticated
  USING (teacher_id = auth.uid());

-- ============================================================================
-- BAGIAN 7 — Policy participant_identities (FR-ID-02)
-- ============================================================================
CREATE POLICY identities_select_owner ON public.participant_identities
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.sessions s
    WHERE s.id = session_id AND s.teacher_id = auth.uid()
  ));

-- ============================================================================
-- BAGIAN 8 — Policy audit_logs
-- ============================================================================
CREATE POLICY audit_select_actor ON public.audit_logs
  FOR SELECT TO authenticated
  USING (actor_id = auth.uid());

-- ============================================================================
-- BAGIAN 9 — Tabel privat: RLS aktif, tanpa policy (deny total)
-- participants, attempts, attempt_answers, integrity_events,
-- idempotency_keys, analytics_events, rate_limits
-- Tidak ada policy = tidak ada baris yang lolos. Akses hanya via SECURITY DEFINER.
-- ============================================================================

-- ============================================================================
-- BAGIAN 10 — Cabut EXECUTE fungsi default (TASK-21 step 3)
-- ============================================================================
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC, anon, authenticated;

-- Cabut juga untuk fungsi yang sudah ada (handle_new_user, set_updated_at)
DO $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT p.oid::regprocedure AS sig
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
  LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC, anon, authenticated', r.sig);
  END LOOP;
END;
$$;
