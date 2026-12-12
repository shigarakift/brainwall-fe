import type {
  CapabilityFlag,
  GameType,
  IntegrityLevel,
  PublicSettings,
} from '@/lib/rpc/contract'

export interface SafeStorage {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => boolean
  removeItem: (key: string) => boolean
}

export interface StoredSessionMeta {
  kode: string
  game_type: GameType
  integrity_level: IntegrityLevel
  pengaturan_publik: PublicSettings
  nickname: string
  capabilities: CapabilityFlag[]
}

const DEVICE_ID_KEY = 'bw:device_id'

export function safeStorage(kind: 'local' | 'session'): SafeStorage {
  const getTarget = (): Storage | null => {
    try {
      if (typeof window === 'undefined') return null
      return kind === 'local' ? window.localStorage : window.sessionStorage
    } catch {
      return null
    }
  }

  return {
    getItem(key: string): string | null {
      try {
        return getTarget()?.getItem(key) ?? null
      } catch {
        return null
      }
    },
    setItem(key: string, value: string): boolean {
      try {
        const target = getTarget()
        if (!target) return false
        target.setItem(key, value)
        return true
      } catch {
        return false
      }
    },
    removeItem(key: string): boolean {
      try {
        const target = getTarget()
        if (!target) return false
        target.removeItem(key)
        return true
      } catch {
        return false
      }
    },
  }
}

function generateUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16)
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

export function getOrCreateDeviceId(): string {
  const local = safeStorage('local')
  const session = safeStorage('session')

  const existing = local.getItem(DEVICE_ID_KEY) ?? session.getItem(DEVICE_ID_KEY)
  if (existing) {
    return existing
  }

  const nextId = generateUuid()
  const savedLocal = local.setItem(DEVICE_ID_KEY, nextId)
  if (!savedLocal) {
    session.setItem(DEVICE_ID_KEY, nextId)
  }
  return nextId
}

export function participantTokenKey(kode: string): string {
  return `bw:pt:${kode.trim().toUpperCase()}`
}

export function getParticipantToken(kode: string): string | null {
  return safeStorage('session').getItem(participantTokenKey(kode))
}

export function setParticipantToken(kode: string, token: string): boolean {
  return safeStorage('session').setItem(participantTokenKey(kode), token)
}

export function clearParticipantToken(kode: string): boolean {
  return safeStorage('session').removeItem(participantTokenKey(kode))
}

export function sessionMetaKey(sessionId: string): string {
  return `bw:sess:${sessionId}`
}

export function getSessionMeta(sessionId: string): StoredSessionMeta | null {
  const raw = safeStorage('session').getItem(sessionMetaKey(sessionId))
  if (!raw) return null
  try {
    return JSON.parse(raw) as StoredSessionMeta
  } catch {
    return null
  }
}

export function setSessionMeta(sessionId: string, meta: StoredSessionMeta): boolean {
  try {
    return safeStorage('session').setItem(sessionMetaKey(sessionId), JSON.stringify(meta))
  } catch {
    return false
  }
}

export function clearSessionMeta(sessionId: string): boolean {
  return safeStorage('session').removeItem(sessionMetaKey(sessionId))
}

export function attemptIdKey(sessionId: string): string {
  return `bw:attid:${sessionId}`
}

export function getStoredAttemptId(sessionId: string): string | null {
  return safeStorage('session').getItem(attemptIdKey(sessionId))
}

export function setStoredAttemptId(sessionId: string, attemptId: string): boolean {
  return safeStorage('session').setItem(attemptIdKey(sessionId), attemptId)
}

export function clearStoredAttemptId(sessionId: string): boolean {
  return safeStorage('session').removeItem(attemptIdKey(sessionId))
}
