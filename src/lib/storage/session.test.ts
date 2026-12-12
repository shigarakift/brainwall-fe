import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  clearParticipantToken,
  clearSessionMeta,
  clearStoredAttemptId,
  getOrCreateDeviceId,
  getParticipantToken,
  getSessionMeta,
  getStoredAttemptId,
  safeStorage,
  setParticipantToken,
  setSessionMeta,
  setStoredAttemptId,
} from '@/lib/storage/session'

afterEach(() => {
  vi.restoreAllMocks()
  window.localStorage.clear()
  window.sessionStorage.clear()
})

describe('session storage helpers (TASK-121)', () => {
  it('menyimpan dan membaca token peserta, meta sesi, dan attemptId sesuai kunci spesifikasi', () => {
    setParticipantToken('k7m2qx', 'secret-token-123')
    expect(window.sessionStorage.getItem('bw:pt:K7M2QX')).toBe('secret-token-123')
    expect(getParticipantToken('K7M2QX')).toBe('secret-token-123')
    clearParticipantToken('K7M2QX')
    expect(getParticipantToken('K7M2QX')).toBeNull()

    const sessionId = '0c8e0b0a-7a52-4d1e-b1f4-8f3a6c9d2e10'
    setSessionMeta(sessionId, {
      kode: 'K7M2QX',
      game_type: 'quiz',
      integrity_level: 'standar',
      pengaturan_publik: { timer_detik: 20, izinkan_main_ulang: false },
      nickname: 'Dimas',
      capabilities: ['no_fullscreen'],
    })
    expect(window.sessionStorage.getItem(`bw:sess:${sessionId}`)).not.toBeNull()
    expect(getSessionMeta(sessionId)?.nickname).toBe('Dimas')
    clearSessionMeta(sessionId)
    expect(getSessionMeta(sessionId)).toBeNull()

    setStoredAttemptId(sessionId, 'att-1')
    expect(window.sessionStorage.getItem(`bw:attid:${sessionId}`)).toBe('att-1')
    expect(getStoredAttemptId(sessionId)).toBe('att-1')
    clearStoredAttemptId(sessionId)
    expect(getStoredAttemptId(sessionId)).toBeNull()
  })

  it('device_id memakai fallback sessionStorage bila localStorage melempar error', () => {
    const store = new Map<string, string>()
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new Error('SecurityError')
    })
    vi.spyOn(window, 'sessionStorage', 'get').mockReturnValue({
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v)
      },
      removeItem: (k: string) => {
        store.delete(k)
      },
      clear: () => store.clear(),
      key: () => null,
      length: 0,
    })

    const id1 = getOrCreateDeviceId()
    const id2 = getOrCreateDeviceId()
    expect(id1).toMatch(/^[0-9a-f-]{36}$/i)
    expect(id2).toBe(id1)
    expect(store.get('bw:device_id')).toBe(id1)
  })

  it('safeStorage tidak pernah melempar error walau kedua storage diblokir', () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new Error('Blocked')
    })
    vi.spyOn(window, 'sessionStorage', 'get').mockImplementation(() => {
      throw new Error('Blocked')
    })

    expect(safeStorage('local').setItem('a', 'b')).toBe(false)
    expect(safeStorage('session').getItem('a')).toBeNull()
    expect(getOrCreateDeviceId()).toMatch(/^[0-9a-f-]{36}$/i)
  })
})
