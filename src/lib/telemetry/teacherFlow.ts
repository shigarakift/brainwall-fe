import { safeStorage } from '@/lib/storage/session'
import { logEvent } from '@/lib/telemetry'

const TEACHER_FLOW_PREFIX = 'bw:tf:'

function buildKey(flowKey: string): string {
  return `${TEACHER_FLOW_PREFIX}${flowKey}`
}

export function startTeacherFlowTimer(
  flowKey = 'new',
  now: () => number = () => Date.now(),
): number {
  const startedAt = Math.round(now())
  safeStorage('session').setItem(buildKey(flowKey), JSON.stringify({ startedAt }))
  return startedAt
}

export function readTeacherFlowTimer(flowKey = 'new'): number | null {
  const raw = safeStorage('session').getItem(buildKey(flowKey))
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as { startedAt?: unknown }
    return typeof parsed.startedAt === 'number' && Number.isFinite(parsed.startedAt)
      ? parsed.startedAt
      : null
  } catch {
    return null
  }
}

export function clearTeacherFlowTimer(flowKey = 'new'): void {
  safeStorage('session').removeItem(buildKey(flowKey))
}

export interface CompleteTeacherFlowParams {
  flowKey?: string
  viaImport: boolean
  itemCount: number
  now?: () => number
  sendEvent?: typeof logEvent
}

/**
 * Menghitung durasi alur guru dari klik 'Buat Aktivitas' sampai sesi terbuka,
 * menghapus timer dari sessionStorage, lalu mengirim `teacher_flow_completed`.
 */
export async function completeTeacherFlow({
  flowKey = 'new',
  viaImport,
  itemCount,
  now = () => Date.now(),
  sendEvent = logEvent,
}: CompleteTeacherFlowParams): Promise<boolean> {
  const startedAt = readTeacherFlowTimer(flowKey)
  if (startedAt === null) {
    return false
  }

  const elapsedMs = Math.max(0, Math.round(now() - startedAt))
  clearTeacherFlowTimer(flowKey)

  try {
    await sendEvent('teacher_flow_completed', {
      elapsed_ms: elapsedMs,
      via_import: viaImport,
      item_count: Math.max(0, Math.round(itemCount)),
    })
  } catch {
    // Kegagalan telemetri tidak boleh mengganggu alur guru
  }

  return true
}
