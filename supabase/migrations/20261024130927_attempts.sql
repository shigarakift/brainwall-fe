-- ============================================================================
-- Migrasi 7 (attempts) — TASK-18
-- TECH_SPEC §3.2, PRD §9.2, FR-ID-06, FR-SCO-02
--
-- attempts          : satu siklus bermain (skor, durasi, status, verifikasi)
-- attempt_answers   : jawaban per soal (unik per attempt+item)
-- integrity_events  : kejadian integritas berbobot
-- ============================================================================

CREATE TABLE public.attempts (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id     UUID NOT NULL REFERENCES public.participants(id) ON DELETE CASCADE,
  session_id         UUID NOT NULL REFERENCES public.sessions(id)     ON DELETE CASCADE,
  attempt_no         SMALLINT NOT NULL DEFAULT 1,
  status             TEXT NOT NULL DEFAULT 'in_progress'
                     CHECK (status IN ('in_progress','submitted','auto_submitted','abandoned','expired')),
  skor_mentah        INT NOT NULL DEFAULT 0 CHECK (skor_mentah >= 0),
  max_score          INT NOT NULL CHECK (max_score > 0),
  score_percent      NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (score_percent BETWEEN 0 AND 100),
  accuracy_percent   NUMERIC(5,2) CHECK (accuracy_percent BETWEEN 0 AND 100),
  duration_ms        INT CHECK (duration_ms >= 0),
  verification_level TEXT NOT NULL
                     CHECK (verification_level IN ('verified_full','verified_partial')),
  penalty_weight_total INT NOT NULL DEFAULT 0 CHECK (penalty_weight_total >= 0),
  state              JSONB NOT NULL DEFAULT '{}',
  started_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  finished_at        TIMESTAMPTZ,
  archived_at        TIMESTAMPTZ,
  UNIQUE (participant_id, attempt_no)
);

COMMENT ON TABLE public.attempts IS
  'Satu siklus bermain per peserta. state menyimpan urutan item/opsi hasil pengacakan server.';

CREATE INDEX ix_attempts_session_status ON public.attempts (session_id, status);
CREATE INDEX ix_attempts_participant      ON public.attempts (participant_id);


CREATE TABLE public.attempt_answers (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id         UUID NOT NULL REFERENCES public.attempts(id) ON DELETE CASCADE,
  item_ref           TEXT NOT NULL,
  jawaban_diberikan  JSONB,
  is_correct         BOOLEAN,
  poin               INT NOT NULL DEFAULT 0 CHECK (poin >= 0),
  server_started_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  server_answered_at TIMESTAMPTZ,
  duration_ms        INT CHECK (duration_ms >= 0)
);

COMMENT ON TABLE public.attempt_answers IS
  'Jawaban per soal. Kunci jawaban tidak pernah disimpan di sini; dinilai dari content_snapshot.';

CREATE UNIQUE INDEX ux_attempt_answers_item ON public.attempt_answers (attempt_id, item_ref);


CREATE TABLE public.integrity_events (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id UUID NOT NULL REFERENCES public.attempts(id) ON DELETE CASCADE,
  jenis      TEXT NOT NULL,
  kategori   TEXT NOT NULL CHECK (kategori IN ('keras','lunak','info')),
  bobot      SMALLINT NOT NULL CHECK (bobot BETWEEN 0 AND 2),
  metadata   JSONB NOT NULL DEFAULT '{}',
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.integrity_events IS
  'Kejadian integritas. Bobot dihitung server dari tabel app_internal.integrity_weights.';

CREATE INDEX ix_integrity_attempt ON public.integrity_events (attempt_id);

-- Izin dasar; pembatasan per-baris menyusul di migrasi RLS.
-- Siswa menulis lewat RPC; guru membaca lewat RPC.
