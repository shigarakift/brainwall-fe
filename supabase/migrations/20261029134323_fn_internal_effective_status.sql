-- ============================================================================
-- Migrasi 14 (fn_internal_effective_status) — TASK-25
-- TECH_SPEC §4.1, FR-SES-04/06, FR-SEC-09
--
-- Status efektif saat dibaca (tanpa cron):
--   open + expires_at <= now        -> closed (closed_at = expires_at)
--   now > expires_at + 10 menit     -> ended
--   closed manual                   -> tetap closed (tidak auto-ended)
-- submit_allowed: open true; closed s/d +10 mnt; ended false.
-- p_now opsional agar tes deterministik.
-- ============================================================================

CREATE OR REPLACE FUNCTION app_internal.effective_status(
  p_status text,
  p_expires_at timestamptz,
  p_closed_at timestamptz,
  p_now timestamptz DEFAULT now()
)
RETURNS TABLE (
  eff_status text,
  eff_closed_at timestamptz,
  submit_allowed boolean
)
LANGUAGE sql IMMUTABLE
SET search_path = ''
AS $$
  SELECT
    CASE
      WHEN p_status = 'ended' THEN 'ended'
      WHEN p_status = 'closed' THEN 'closed'
      WHEN p_expires_at IS NULL THEN 'open'
      WHEN p_now > p_expires_at + interval '10 minutes' THEN 'ended'
      WHEN p_now >= p_expires_at THEN 'closed'
      ELSE 'open'
    END AS eff_status,
    CASE
      WHEN p_status = 'closed' THEN p_closed_at
      WHEN p_expires_at IS NULL THEN NULL
      WHEN p_now >= p_expires_at THEN p_expires_at
      ELSE NULL
    END AS eff_closed_at,
    CASE
      WHEN p_status = 'ended' THEN false
      WHEN p_status = 'closed' THEN
        (p_closed_at IS NOT NULL AND p_now <= p_closed_at + interval '10 minutes')
      WHEN p_expires_at IS NULL THEN true
      WHEN p_now > p_expires_at + interval '10 minutes' THEN false
      ELSE true
    END AS submit_allowed;
$$;

COMMENT ON FUNCTION app_internal.effective_status(text, timestamptz, timestamptz, timestamptz) IS
'Status efektif sesi + submit_allowed. Grace 10 menit setelah closed/expired.';
