import { afterEach, describe, expect, it, vi } from 'vitest'
import type { IntegrityEvent } from '@/lib/rpc/contract'
import { startDetector } from '@/lib/integrity/detector'

function setVisibility(state: DocumentVisibilityState) {
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    get: () => state,
  })
  document.dispatchEvent(new Event('visibilitychange'))
}

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    get: () => 'visible',
  })
  Object.defineProperty(document, 'fullscreenElement', {
    configurable: true,
    get: () => null,
  })
})

describe('integrity detector (TASK-145)', () => {
  it('mencatat tab_tersembunyi bila hidden > 3 detik, dan fokus_hilang_singkat bila 1,5 detik', () => {
    vi.useFakeTimers()
    const events: IntegrityEvent[] = []
    const stop = startDetector((ev) => events.push(ev))

    // Kasus 1: notifikasi 1.5 detik (< 3000 ms) -> lunak (fokus_hilang_singkat)
    setVisibility('hidden')
    vi.advanceTimersByTime(1500)
    setVisibility('visible')

    expect(events).toHaveLength(1)
    expect(events[0]?.jenis).toBe('fokus_hilang_singkat')

    // Kasus 2: pindah tab > 3 detik (4 detik) -> keras (tab_tersembunyi)
    setVisibility('hidden')
    vi.advanceTimersByTime(4000)
    setVisibility('visible')

    expect(events).toHaveLength(2)
    expect(events[1]?.jenis).toBe('tab_tersembunyi')
    expect(typeof events[1]?.metadata?.t_rel_ms).toBe('number')

    stop()
  })

  it('mencatat blur/focus singkat < 3 detik sebagai fokus_hilang_singkat', () => {
    vi.useFakeTimers()
    const events: IntegrityEvent[] = []
    const stop = startDetector((ev) => events.push(ev))

    window.dispatchEvent(new Event('blur'))
    vi.advanceTimersByTime(1200)
    window.dispatchEvent(new Event('focus'))

    expect(events).toHaveLength(1)
    expect(events[0]?.jenis).toBe('fokus_hilang_singkat')
    stop()
  })

  it('mencatat keluar_fullscreen kecuali saat submit selesai atau skipFullscreenCheck aktif', () => {
    const events: IntegrityEvent[] = []
    let finished = false

    const stop = startDetector((ev) => events.push(ev), {
      isSubmittingFinished: () => finished,
    })

    document.dispatchEvent(new Event('fullscreenchange'))
    expect(events).toHaveLength(1)
    expect(events[0]?.jenis).toBe('keluar_fullscreen')

    finished = true
    document.dispatchEvent(new Event('fullscreenchange'))
    expect(events).toHaveLength(1)

    stop()
  })

  it('mencatat koneksi_terputus saat offline->online < 2 menit dan membersihkan listener saat stop', () => {
    vi.useFakeTimers()
    const events: IntegrityEvent[] = []
    const stop = startDetector((ev) => events.push(ev))

    window.dispatchEvent(new Event('offline'))
    vi.advanceTimersByTime(10_000)
    window.dispatchEvent(new Event('online'))

    expect(events).toHaveLength(1)
    expect(events[0]?.jenis).toBe('koneksi_terputus')

    stop()

    window.dispatchEvent(new Event('offline'))
    vi.advanceTimersByTime(5_000)
    window.dispatchEvent(new Event('online'))
    expect(events).toHaveLength(1)
  })
})
