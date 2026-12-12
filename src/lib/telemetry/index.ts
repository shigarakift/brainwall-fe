import {
  LogEventDataSchema,
  type TelemetryEventName,
} from '@/lib/rpc/contract'
import { rpc } from '@/lib/rpc'
import { getOrCreateDeviceId } from '@/lib/storage/session'

export interface TelemetryContext {
  code?: string | null
  token?: string | null
  deviceId?: string | null
}

/**
 * Mengirim event telemetri melalui RPC `log_event` secara fire-and-forget.
 * Kegagalan jaringan atau server tidak pernah melempar error agar alur pengguna tetap aman.
 */
export async function logEvent(
  event: TelemetryEventName,
  metadata: Record<string, unknown> = {},
  context: TelemetryContext = {},
): Promise<boolean> {
  try {
    const result = await rpc(
      'log_event',
      {
        p_event: event,
        p_metadata: metadata,
        p_code: context.code ?? null,
        p_token: context.token ?? null,
        p_device_id: context.deviceId ?? null,
      },
      LogEventDataSchema,
      { idempotent: false },
    )
    return result.ok && result.data.logged
  } catch {
    return false
  }
}

export interface JoinTelemetryOptions {
  code?: string | null
  doc?: Document
  win?: Window
  ObserverCtor?: typeof PerformanceObserver
  sendEvent?: typeof logEvent
}

/**
 * Mengirim event `student_landing` sekali serta memasang observer LCP
 * yang mengirim `web_vital_lcp` satu kali saat halaman disembunyikan (`visibilitychange`/`pagehide`).
 */
export function initJoinTelemetry(options: JoinTelemetryOptions = {}): () => void {
  const doc = options.doc ?? (typeof document !== 'undefined' ? document : undefined)
  const win = options.win ?? (typeof window !== 'undefined' ? window : undefined)
  const send = options.sendEvent ?? logEvent
  const deviceId = getOrCreateDeviceId()
  const context: TelemetryContext = {
    code: options.code ?? null,
    deviceId,
  }

  let landingSent = false
  let lcpSent = false
  let latestLcpMs: number | null = null
  let observer: PerformanceObserver | null = null

  const sendLandingOnce = () => {
    if (landingSent) return
    landingSent = true
    void send('student_landing', { device_id: deviceId }, context)
  }

  const flushLcpOnce = () => {
    if (lcpSent || latestLcpMs === null) return
    lcpSent = true
    void send(
      'web_vital_lcp',
      { value_ms: Math.max(0, Math.round(latestLcpMs)), device_id: deviceId },
      context,
    )
    observer?.disconnect()
  }

  sendLandingOnce()

  const ObserverCtor =
    options.ObserverCtor ??
    (typeof PerformanceObserver !== 'undefined' ? PerformanceObserver : undefined)

  if (ObserverCtor) {
    try {
      observer = new ObserverCtor((list) => {
        const entries = list.getEntries()
        const lastEntry = entries[entries.length - 1]
        if (lastEntry && typeof lastEntry.startTime === 'number') {
          latestLcpMs = lastEntry.startTime
        }
      })
      observer.observe({ type: 'largest-contentful-paint', buffered: true })
    } catch {
      observer = null
    }
  }

  const onVisibilityChange = () => {
    if (doc?.visibilityState === 'hidden') {
      flushLcpOnce()
    }
  }

  const onPageHide = () => {
    flushLcpOnce()
  }

  doc?.addEventListener('visibilitychange', onVisibilityChange)
  win?.addEventListener('pagehide', onPageHide)

  return () => {
    doc?.removeEventListener('visibilitychange', onVisibilityChange)
    win?.removeEventListener('pagehide', onPageHide)
    observer?.disconnect()
  }
}
