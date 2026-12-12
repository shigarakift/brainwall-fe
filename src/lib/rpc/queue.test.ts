import { afterEach, describe, expect, it, vi } from 'vitest'
import { SubmitQueue, attemptQueueKey } from '@/lib/rpc/queue'
import { supabase } from '@/lib/supabase/client'

vi.mock('@/lib/supabase/client', () => ({
  supabase: {
    rpc: vi.fn(),
  },
}))

const mockRpc = vi.mocked(supabase.rpc)

const ATTEMPT_ID = '5b0f6a52-1c0d-4c1e-9d5f-2f1f0b6a7c11'
const IDEM_KEY = '0c8e0b0a-7a52-4d1e-b1f4-8f3a6c9d2e10'

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  window.sessionStorage.clear()
})

describe('SubmitQueue (TASK-132)', () => {
  it('mengulang 3x dengan jeda 1, 2, 4 detik, memanggil onPermanentFailure, dan bertahan di sessionStorage setelah refresh', async () => {
    vi.useFakeTimers()

    const seenKeys: string[] = []
    mockRpc.mockImplementation(((_name: string, args: Record<string, unknown>) => {
      seenKeys.push(String(args.p_idempotency_key))
      return Promise.reject(new TypeError('Failed to fetch'))
    }) as never)

    const onPermanentFailure = vi.fn()
    const queue = new SubmitQueue(ATTEMPT_ID, { onPermanentFailure })

    const pendingPromise = queue.enqueue(
      'submit_attempt',
      {
        p_token: 'tok',
        p_attempt_id: ATTEMPT_ID,
        p_payload: { client_duration_ms: 10000 },
      },
      IDEM_KEY,
    )

    await vi.advanceTimersByTimeAsync(1000)
    await vi.advanceTimersByTimeAsync(2000)
    await vi.advanceTimersByTimeAsync(4000)

    const result = await pendingPromise
    expect(result.ok).toBe(false)
    expect(mockRpc).toHaveBeenCalledTimes(4)
    expect(seenKeys).toEqual([IDEM_KEY, IDEM_KEY, IDEM_KEY, IDEM_KEY])
    expect(onPermanentFailure).toHaveBeenCalledTimes(1)

    // Masih tersimpan di sessionStorage bw:att:<attempt_id>
    const stored = window.sessionStorage.getItem(attemptQueueKey(ATTEMPT_ID))
    expect(stored).not.toBeNull()

    // Simulasi refresh halaman: buat instance SubmitQueue baru & kirim ulang manual dengan key identik
    mockRpc.mockResolvedValueOnce({
      data: {
        ok: true,
        data: {
          attempt_id: ATTEMPT_ID,
          status: 'submitted',
          skor_mentah: 100,
          max_score: 100,
          score_percent: 100,
          accuracy_percent: 100,
          duration_ms: 10000,
          verification_level: 'verified_full',
        },
      },
      error: null,
    } as never)

    const restoredQueue = new SubmitQueue(ATTEMPT_ID)
    expect(restoredQueue.getPending()).toHaveLength(1)
    expect(restoredQueue.getPending()[0]?.idempotencyKey).toBe(IDEM_KEY)

    const retryResults = await restoredQueue.retryManual()
    expect(retryResults).toHaveLength(1)
    expect(retryResults[0]?.result.ok).toBe(true)
    expect(restoredQueue.getPending()).toHaveLength(0)
    expect(window.sessionStorage.getItem(attemptQueueKey(ATTEMPT_ID))).toBeNull()
  })
})
