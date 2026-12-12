import {
  IntegrityEventSchema,
  type IntegrityEvent,
  type IntegrityLevel,
  type NormalizedIntegrityEvent,
} from '@/lib/rpc/contract'
import { safeStorage } from '@/lib/storage/session'

export const MAX_INTEGRITY_BATCH = 50
export const MAX_METADATA_BYTES = 256

const utf8Encoder = new TextEncoder()

export function integrityBufferKey(attemptId: string): string {
  return `bw:ev:${attemptId}`
}

function clampMetadata(rawMeta: Record<string, unknown> | undefined): Record<string, unknown> {
  const base = rawMeta ?? {}
  if (utf8Encoder.encode(JSON.stringify(base)).length <= MAX_METADATA_BYTES) {
    return base
  }

  // Pangkas nilai string yang kepanjangan agar metadata tetap <= 256 byte
  const trimmed: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(base)) {
    const candidate =
      typeof value === 'string' && value.length > 64 ? value.slice(0, 64) : value
    const next = { ...trimmed, [key]: candidate }
    if (utf8Encoder.encode(JSON.stringify(next)).length <= MAX_METADATA_BYTES) {
      trimmed[key] = candidate
    }
  }
  return trimmed
}

export class IntegrityBuffer {
  private readonly attemptId: string
  private readonly level: IntegrityLevel
  private events: NormalizedIntegrityEvent[] = []

  constructor(attemptId: string, level: IntegrityLevel) {
    this.attemptId = attemptId
    this.level = level
    this.restore()
  }

  isEnabled(): boolean {
    return this.level !== 'off'
  }

  push(event: IntegrityEvent): boolean {
    if (!this.isEnabled()) {
      return false
    }

    const sanitizedMeta = clampMetadata(event.metadata)
    const parsed = IntegrityEventSchema.safeParse({
      jenis: event.jenis,
      metadata: sanitizedMeta,
    })

    if (!parsed.success) {
      return false
    }

    this.events.push(parsed.data)
    this.persist()
    return true
  }

  drain(max = MAX_INTEGRITY_BATCH): NormalizedIntegrityEvent[] {
    if (!this.isEnabled() || this.events.length === 0) {
      return []
    }
    const count = Math.min(Math.max(1, max), MAX_INTEGRITY_BATCH, this.events.length)
    const batch = this.events.splice(0, count)
    this.persist()
    return batch
  }

  peek(): readonly NormalizedIntegrityEvent[] {
    return this.events
  }

  persist(): void {
    const storage = safeStorage('session')
    const key = integrityBufferKey(this.attemptId)
    if (!this.isEnabled() || this.events.length === 0) {
      storage.removeItem(key)
      return
    }
    storage.setItem(key, JSON.stringify(this.events))
  }

  restore(): NormalizedIntegrityEvent[] {
    if (!this.isEnabled()) {
      this.events = []
      return this.events
    }
    const raw = safeStorage('session').getItem(integrityBufferKey(this.attemptId))
    if (!raw) {
      this.events = []
      return this.events
    }
    try {
      const parsed: unknown = JSON.parse(raw)
      if (!Array.isArray(parsed)) {
        this.events = []
        return this.events
      }
      this.events = parsed
        .map((item) => IntegrityEventSchema.safeParse(item))
        .filter((res): res is { success: true; data: NormalizedIntegrityEvent } => res.success)
        .map((res) => res.data)
    } catch {
      this.events = []
    }
    return this.events
  }

  clear(): void {
    this.events = []
    safeStorage('session').removeItem(integrityBufferKey(this.attemptId))
  }
}
