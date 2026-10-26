-- ============================================================================
-- Migrasi 6 (participants) — TASK-17
-- TECH_SPEC §3.2, PRD §9.2, FR-ID-01/02, FR-AUTH-04
--
-- Pemisahan identitas:
--   participants            = identitas PUBLIK (nickname, token hash, kapabilitas)
--   participant_identities  = identitas PRIVAT (nama_asli, consent) — RLS ketat
--
-- Index unik:
--   ux_participants_nickname (session_id, lower(nickname)) : cegah nickname kembar
--   ux_participants_token    (participant_token_hash)      : lookup token di RPC
-- ============================================================================

CREATE TABLE public.participants (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id             UUID NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
  user_id                UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  nickname               VARCHAR(24) NOT NULL,
  participant_token_hash TEXT NOT NULL,
  capability_flags       TEXT[] NOT NULL DEFAULT '{}',
  joined_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.participants IS
  'Identitas publik peserta. Nickname tampil di leaderboard; token disimpan sebagai hash.';

CREATE UNIQUE INDEX ux_participants_nickname
  ON public.participants (session_id, lower(nickname));

CREATE UNIQUE INDEX ux_participants_token
  ON public.participants (participant_token_hash);

CREATE INDEX idx_participants_session
  ON public.participants (session_id);


CREATE TABLE public.participant_identities (
  participant_id      UUID PRIMARY KEY REFERENCES public.participants(id) ON DELETE CASCADE,
  session_id          UUID NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
  nama_asli           VARCHAR(60) NOT NULL,
  consent_accepted_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.participant_identities IS
  'Identitas privat peserta (UU PDP). Hanya guru pemilik sesi yang boleh membaca.';

CREATE INDEX idx_participant_identities_session
  ON public.participant_identities (session_id);

-- Izin dasar; pembatasan per-baris menyusul di migrasi RLS.
-- Tanpa GRANT langsung: siswa tamu hanya lewat RPC.
