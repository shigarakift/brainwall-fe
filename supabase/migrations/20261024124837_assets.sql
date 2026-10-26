-- ============================================================================
-- Migrasi 4 (assets) — TASK-15
-- TECH_SPEC §3.2, FR-SEC-05, FR-ACT-06
--
-- Metadata gambar soal. File fisik ada di Supabase Storage bucket
-- activity-images; tabel ini hanya menyimpan jejak + batas validasi.
-- CHECK mencegah SVG (celah XSS) dan file melebihi 200 KB.
-- ============================================================================

CREATE TABLE public.assets (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  activity_id  UUID NOT NULL REFERENCES public.activities(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL UNIQUE,
  ukuran_bytes INT  NOT NULL CHECK (ukuran_bytes BETWEEN 1 AND 204800),
  mime_type    TEXT NOT NULL CHECK (mime_type IN ('image/webp','image/jpeg','image/png')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.assets IS
  'Metadata gambar aktivitas. Batas 200 KB dan MIME webp/jpeg/png ditegakkan CHECK.';

CREATE INDEX idx_assets_activity ON public.assets (activity_id);

-- Izin dasar; pembatasan per-baris menyusul di migrasi RLS
GRANT SELECT, INSERT, DELETE ON public.assets TO authenticated;
