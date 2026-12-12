import { afterEach, describe, expect, it, vi } from 'vitest'
import * as rpcMod from '@/lib/rpc'
import { initJoinTelemetry, logEvent } from './index'

afterEach(() => {
  vi.restoreAllMocks()
  window.localStorage.clear()
  window.sessionStorage.clear()
})

describe('telemetry/index (TASK-125)', () => {
  it('logEvent memanggil rpc log_event dan tidak melempar error saat rpc gagal', async () => {
    const rpcSpy = vi.spyOn(rpcMod, 'rpc').mockRejectedValue(new Error('network down'))

    const ok = await logEvent('student_landing', { device_id: 'dev-1' }, { deviceId: 'dev-1' })

    expect(ok).toBe(false)
    expect(rpcSpy).toHaveBeenCalledTimes(1)
  })

  it('initJoinTelemetry mengirim student_landing sekali dan web_vital_lcp sekali saat hidden/pagehide', async () => {
    const sendEvent = vi.fn(async () => true)
    let observerCallback: PerformanceObserverCallback | null = null
    const disconnect = vi.fn()
    const observe = vi.fn()

    class FakePerformanceObserver {
      constructor(cb: PerformanceObserverCallback) {
        observerCallback = cb
      }
      observe = observe
      disconnect = disconnect
      takeRecords() {
        return []
      }
    }

    const cleanup = initJoinTelemetry({
      code: 'ABC123',
      ObserverCtor: FakePerformanceObserver as unknown as typeof PerformanceObserver,
      sendEvent,
    })

    // student_landing dikirim 1 kali langsung saat mount
    expect(sendEvent).toHaveBeenCalledTimes(1)
    expect(sendEvent).toHaveBeenNthCalledWith(
      1,
      'student_landing',
      expect.objectContaining({ device_id: expect.any(String) }),
      expect.objectContaining({ code: 'ABC123', deviceId: expect.any(String) }),
    )

    // Simulasi dua entry LCP -> harus mengirim nilai terakhir
    observerCallback!(
      {
        getEntries: () =>
          [
            { startTime: 820.4 },
            { startTime: 1345.6 },
          ] as unknown as PerformanceEntryList,
        getEntriesByName: () => [],
        getEntriesByType: () => [],
      },
      {} as PerformanceObserver,
    )

    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      value: 'hidden',
    })
    document.dispatchEvent(new Event('visibilitychange'))
    window.dispatchEvent(new Event('pagehide'))

    // Total hanya 2 kali (1 student_landing + 1 web_vital_lcp), tidak ganda saat pagehide
    expect(sendEvent).toHaveBeenCalledTimes(2)
    expect(sendEvent).toHaveBeenNthCalledWith(
      2,
      'web_vital_lcp',
      expect.objectContaining({ value_ms: 1346, device_id: expect.any(String) }),
      expect.objectContaining({ code: 'ABC123', deviceId: expect.any(String) }),
    )
    expect(disconnect).toHaveBeenCalledTimes(1)

    cleanup()
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      value: 'visible',
    })
  })
})
