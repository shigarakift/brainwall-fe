-- ============================================================================
-- Migrasi 5 (sessions) — TASK-16
-- TECH_SPEC §3.2, FR-SES-01/02
--
-- Tabel sesi kelas. content_snapshot = salinan konten+pengaturan saat sesi
-- dibuka (imutabel, berisi kunci jawaban — tidak pernah terbaca anon).
-- Kode 6 karakter unik hanya untuk sesi yang belum 'ended' (bisa dipakai ulang).
-- ============================================================================

CREATE TABLE public.sessions (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  activity_id            UUID NOT NULL REFERENCES public.activities(id) ON DELETE CASCADE,
  teacher_id             UUID NOT NULL REFERENCES public.profiles(id)  ON DELETE CASCADE,
  kode                   CHAR(6) NOT NULL CHECK (kode ~ '^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}$'),
  game_type              TEXT NOT NULL CHECK (game_type IN ('quiz','matching','groupsort','whackamole')),
  status                 TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','closed','ended')),
  integrity_level        TEXT NOT NULL DEFAULT 'standar' CHECK (integrity_level IN ('off','standar','ketat')),
  pengaturan             JSONB NOT NULL DEFAULT '{}',
  content_snapshot       JSONB NOT NULL,
  content_schema_version SMALLINT NOT NULL DEFAULT 1,
  opened_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
  closed_at              TIMESTAMPTZ,
  ended_at               TIMESTAMPTZ,
  expires_at             TIMESTAMPTZ
);

COMMENT ON TABLE public.sessions IS
  'Sesi kelas. content_snapshot salinan konten saat sesi dibuka — berisi kunci jawaban, tidak pernah diekspos ke anon.';

-- Kode unik hanya untuk sesi yang belum ended (dapat dipakai ulang setelah itu)
CREATE UNIQUE INDEX ux_sessions_kode_aktif
  ON public.sessions (kode)
  WHERE status <> 'ended';

-- Daftar sesi guru (dashboard)
CREATE INDEX idx_sessions_teacher
  ON public.sessions (teacher_id, opened_at DESC);

-- Izin dasar; pembatasan menyusul di migrasi RLS
-- (tanpa GRANT INSERT/UPDATE langsung — pembuatan & perubahan status lewat RPC)
GRANT SELECT ON public.sessions TO authenticated;
