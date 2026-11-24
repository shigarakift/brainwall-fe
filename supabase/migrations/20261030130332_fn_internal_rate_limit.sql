-- ============================================================================
-- Migrasi 15 (fn_internal_rate_limit) — TASK-26
-- TECH_SPEC §4.1, FR-SEC-04, KEP-09
--
-- hit_rate_limit(scope, key, max): upsert per menit, hits+1,
-- false bila lewat max. Per (scope,key) agar NAT sekolah aman.
-- Batas: join 10/mnt per kode:device, join_total 200/mnt per kode,
-- answer 60/mnt per participant_id.
-- ============================================================================

CREATE OR REPLACE FUNCTION app_internal.hit_rate_limit(
  p_scope text,
  p_key text,
  p_max int,
  p_now timestamptz DEFAULT clock_timestamp()
)
RETURNS boolean
LANGUAGE plpgsql VOLATILE
SET search_path = ''
AS $$
DECLARE
  v_window timestamptz := date_trunc('minute', p_now);
  v_hits int;
BEGIN
  INSERT INTO public.rate_limits (scope, bucket_key, window_start, hits)
  VALUES (p_scope, p_key, v_window, 1)
  ON CONFLICT (scope, bucket_key, window_start)
  DO UPDATE SET hits = public.rate_limits.hits + 1
  RETURNING hits INTO v_hits;

  RETURN v_hits <= p_max;
END;
$$;

COMMENT ON FUNCTION app_internal.hit_rate_limit(text, text, int, timestamptz) IS
'Rate limit per menit per (scope,key). True = lolos, false = lewat batas.';
