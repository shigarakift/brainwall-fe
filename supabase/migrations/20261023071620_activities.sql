-- ============================================================================
-- Migrasi 3 (activities) — TASK-14
-- TECH_SPEC §3.2, FR-ACT-01/02/05
--
-- Tabel konten buatan guru. Soft delete via deleted_at.
-- updated_at otomatis lewat trigger.
-- ============================================================================

CREATE TABLE public.activities (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id             UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  judul                  VARCHAR(120) NOT NULL CHECK (char_length(judul) >= 3),
  deskripsi              VARCHAR(500),
  jenis_konten           TEXT NOT NULL CHECK (jenis_konten IN ('qa','pairs','groups')),
  konten                 JSONB NOT NULL DEFAULT '[]',
  pengaturan             JSONB NOT NULL DEFAULT '{}',
  content_schema_version SMALLINT NOT NULL DEFAULT 1,
  status                 TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','siap')),
  deleted_at             TIMESTAMPTZ,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.activities IS
  'Konten pembelajaran buatan guru. Soft delete: deleted_at diisi, baris tidak dihapus.';

CREATE INDEX idx_activities_teacher
  ON public.activities (teacher_id, updated_at DESC)
  WHERE deleted_at IS NULL;

-- ============================================================================
-- Trigger: perbarui updated_at otomatis
-- ============================================================================
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_activities_updated_at
  BEFORE UPDATE ON public.activities
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- Izin dasar; pembatasan per-baris menyusul di migrasi RLS
GRANT SELECT, INSERT, UPDATE ON public.activities TO authenticated;
