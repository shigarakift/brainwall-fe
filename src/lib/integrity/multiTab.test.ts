import { afterEach, describe, expect, it, vi } from 'vitest'
import type { IntegrityEvent } from '@/lib/rpc/contract'
import { multiTabLockKey, startMultiTabGuard } from '@/lib/integrity/multiTab'

class FakeBroadcastChannel {
  static channels = new Map<string, Set<FakeBroadcastChannel>>()
  readonly name: string
  onmessage: ((ev: MessageEvent) => void) | null = null

  constructor(name: string) {
    this.name = name
    const peers = FakeBroadcastChannel.channels.get(name) ?? new Set()
    peers.add(this)
    FakeBroadcastChannel.channels.set(name, peers)
  }

  postMessage(data: unknown): void {
    const peers = FakeBroadcastChannel.channels.get(this.name)
    if (!peers) return
    for (const peer of peers) {
      if (peer !== this && peer.onmessage) {
        peer.onmessage({ data } as MessageEvent)
      }
    }
  }

  close(): void {
    FakeBroadcastChannel.channels.get(this.name)?.delete(this)
  }
}

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  FakeBroadcastChannel.channels.clear()
  window.localStorage.clear()
})

describe('multiTab guard (TASK-146)', () => {
  it('mendeteksi tab kedua pada kode sesi yang sama, mencatat multi_tab, dan melepas kunci saat ditutup', () => {
    vi.stubGlobal('BroadcastChannel', FakeBroadcastChannel)

    const tab1Events: IntegrityEvent[] = []
    const tab2Events: IntegrityEvent[] = []
    const onTab1Conflict = vi.fn()
    const onTab2Conflict = vi.fn()

    const stop1 = startMultiTabGuard('K7M2QX', {
      tabId: 'tab-1',
      onConflict: onTab1Conflict,
      onIntegrityEvent: (e) => tab1Events.push(e),
    })

    expect(onTab1Conflict).not.toHaveBeenCalled()
    expect(window.localStorage.getItem(multiTabLockKey('K7M2QX'))).toContain('tab-1')

    const stop2 = startMultiTabGuard('K7M2QX', {
      tabId: 'tab-2',
      onConflict: onTab2Conflict,
      onIntegrityEvent: (e) => tab2Events.push(e),
    })

    expect(onTab2Conflict).toHaveBeenCalledTimes(1)
    expect(tab2Events[0]?.jenis).toBe('multi_tab')

    // Tutup tab 2 lalu tab 1 -> lock dilepas saat tab pemilik (tab 1) ditutup
    stop2()
    expect(window.localStorage.getItem(multiTabLockKey('K7M2QX'))).toContain('tab-1')

    stop1()
    expect(window.localStorage.getItem(multiTabLockKey('K7M2QX'))).toBeNull()
  })

  it('pada IAB tanpa localStorage turun derajat sebagai kapabilitas, bukan pelanggaran', () => {
    vi.stubGlobal('BroadcastChannel', undefined)
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new Error('Blocked in IAB')
    })

    const onConflict = vi.fn()
    const onIntegrityEvent = vi.fn()
    const onDegraded = vi.fn()

    const stop = startMultiTabGuard('K7M2QX', {
      onConflict,
      onIntegrityEvent,
      onDegraded,
    })

    expect(onDegraded).toHaveBeenCalledTimes(1)
    expect(onConflict).not.toHaveBeenCalled()
    expect(onIntegrityEvent).not.toHaveBeenCalled()

    stop()
  })
})
