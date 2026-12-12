import type { IntegrityEvent } from '@/lib/rpc/contract'

const LOCK_TTL_MS = 30_000

interface TabLockRecord {
  tabId: string
  ts: number
}

export interface MultiTabGuardOptions {
  onConflict: () => void
  onIntegrityEvent?: (event: IntegrityEvent) => void
  onDegraded?: () => void
  tabId?: string
}

function generateTabId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `tab_${Math.random().toString(36).slice(2)}`
}

export function multiTabLockKey(kode: string): string {
  return `bw:lock:${kode.trim().toUpperCase()}`
}

export function multiTabChannelName(kode: string): string {
  return `bw-${kode.trim().toUpperCase()}`
}

function tryReadLock(key: string): { ok: true; record: TabLockRecord | null } | { ok: false } {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return { ok: true, record: null }
    const parsed: unknown = JSON.parse(raw)
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      typeof (parsed as TabLockRecord).tabId === 'string' &&
      typeof (parsed as TabLockRecord).ts === 'number'
    ) {
      return { ok: true, record: parsed as TabLockRecord }
    }
    return { ok: true, record: null }
  } catch {
    return { ok: false }
  }
}

function tryWriteLock(key: string, record: TabLockRecord): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(record))
    return true
  } catch {
    return false
  }
}

function tryRemoveLockIfOwned(key: string, tabId: string): void {
  try {
    const existing = tryReadLock(key)
    if (existing.ok && existing.record?.tabId === tabId) {
      window.localStorage.removeItem(key)
    }
  } catch {
    // Abaikan di IAB
  }
}

export function startMultiTabGuard(
  kode: string,
  options: MultiTabGuardOptions,
): () => void {
  const normalizedCode = kode.trim().toUpperCase()
  const lockKey = multiTabLockKey(normalizedCode)
  const channelName = multiTabChannelName(normalizedCode)
  const tabId = options.tabId ?? generateTabId()

  let conflictTriggered = false
  let stopped = false

  const triggerConflict = () => {
    if (conflictTriggered || stopped) return
    conflictTriggered = true
    options.onIntegrityEvent?.({
      jenis: 'multi_tab',
      metadata: { kode: normalizedCode },
    })
    options.onConflict()
  }

  // 1. Cek localStorage lock (di IAB tanpa localStorage -> degrade tanpa pelanggaran)
  const lockCheck = tryReadLock(lockKey)
  if (!lockCheck.ok) {
    options.onDegraded?.()
  } else {
    const now = Date.now()
    if (
      lockCheck.record &&
      lockCheck.record.tabId !== tabId &&
      now - lockCheck.record.ts < LOCK_TTL_MS
    ) {
      triggerConflict()
    } else {
      const wrote = tryWriteLock(lockKey, { tabId, ts: now })
      if (!wrote) {
        options.onDegraded?.()
      }
    }
  }

  // 2. BroadcastChannel ping/pong antar tab aktif
  let channel: BroadcastChannel | null = null
  if (typeof BroadcastChannel !== 'undefined') {
    channel = new BroadcastChannel(channelName)
    channel.onmessage = (msg: MessageEvent<{ type?: string; tabId?: string }>) => {
      if (stopped || !msg.data || msg.data.tabId === tabId) return

      if (msg.data.type === 'ping') {
        if (!conflictTriggered) {
          channel?.postMessage({ type: 'pong', tabId })
        }
      } else if (msg.data.type === 'pong') {
        triggerConflict()
      }
    }

    channel.postMessage({ type: 'ping', tabId })
  }

  const release = () => {
    if (stopped) return
    stopped = true
    tryRemoveLockIfOwned(lockKey, tabId)
    channel?.close()
    window.removeEventListener('beforeunload', release)
    window.removeEventListener('pagehide', release)
  }

  window.addEventListener('beforeunload', release)
  window.addEventListener('pagehide', release)

  return release
}
