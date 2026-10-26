-- ============================================================================
-- Migrasi 8 (support_tables) — TASK-19
-- TECH_SPEC §3.2 M0004, PRD §9.2, KEP-09, KEP-15
--
-- audit_logs       : jejak perubahan (koreksi nama, moderasi hasil)
--                    Δ + session_id cascade agar nama_asli ikut terhapus saat retensi
-- idempotency_keys : cegah skor ganda saat retry (Δ PK komposit participant_id+key)
-- analytics_events : telemetri KPI
-- rate_limits      : penghitung jendela per menit (UNLOGGED, boleh hilang saat crash)
-- ============================================================================

CREATE TABLE public.audit_logs (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id       UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  aksi           TEXT NOT NULL,
  entitas        TEXT NOT NULL,
  entitas_id     UUID NOT NULL,
  session_id     UUID REFERENCES public.sessions(id) ON DELETE CASCADE,
  payload_before JSONB,
  payload_after  JSONB,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.audit_logs IS
  'Jejak perubahan. session_id membuat log ikut terhapus saat data sesi dihapus (retensi 90 hari).';

CREATE INDEX idx_audit_logs_actor   ON public.audit_logs (actor_id, created_at DESC);
CREATE INDEX idx_audit_logs_entitas ON public.audit_logs (entitas, entitas_id);


CREATE TABLE public.idempotency_keys (
  participant_id UUID NOT NULL REFERENCES public.participants(id) ON DELETE CASCADE,
  key            UUID NOT NULL,
  rpc_name       TEXT NOT NULL,
  response       JSONB NOT NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at     TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '24 hours'),
  PRIMARY KEY (participant_id, key)
);

COMMENT ON TABLE public.idempotency_keys IS
  'Respons RPC tersimpan 24 jam. PK komposit agar key peserta A tidak bentrok dengan peserta B.';

CREATE INDEX ix_idem_expires ON public.idempotency_keys (expires_at);


CREATE TABLE public.analytics_events (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_name     TEXT NOT NULL,
  session_id     UUID REFERENCES public.sessions(id)     ON DELETE CASCADE,
  participant_id UUID REFERENCES public.participants(id) ON DELETE SET NULL,
  ts_server      TIMESTAMPTZ NOT NULL DEFAULT now(),
  metadata       JSONB NOT NULL DEFAULT '{}'
);

COMMENT ON TABLE public.analytics_events IS
  'Telemetri KPI. Ditulis dari RPC dan dari klien lewat RPC log_event (allowlist).';

CREATE INDEX idx_analytics_event_ts ON public.analytics_events (event_name, ts_server DESC);
CREATE INDEX idx_analytics_session  ON public.analytics_events (session_id);


CREATE UNLOGGED TABLE public.rate_limits (
  scope        TEXT NOT NULL,
  bucket_key   TEXT NOT NULL,
  window_start TIMESTAMPTZ NOT NULL,
  hits         INT NOT NULL DEFAULT 1 CHECK (hits > 0),
  PRIMARY KEY (scope, bucket_key, window_start)
);

COMMENT ON TABLE public.rate_limits IS
  'Penghitung rate limit per menit. UNLOGGED: cepat, isi boleh hilang saat crash.';

-- Izin dasar; seluruh akses lewat fungsi SECURITY DEFINER.
