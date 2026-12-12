import { afterEach, describe, expect, it, vi } from 'vitest'
import { z } from 'zod'
import {
  AttemptSummarySchema,
  JoinSessionDataSchema,
  SubmitAnswerDataSchema,
} from '@/lib/rpc/contract'
import { isRpcIdempotent, rpc } from '@/lib/rpc/index'
import { supabase } from '@/lib/supabase/client'

vi.mock('@/lib/supabase/client', () => ({
  supabase: {
    rpc: vi.fn(),
  },
}))

const mockRpc = vi.mocked(supabase.rpc)

const UUID_1 = '5b0f6a52-1c0d-4c1e-9d5f-2f1f0b6a7c11'
const UUID_2 = '0c8e0b0a-7a52-4d1e-b1f4-8f3a6c9d2e10'

afterEach(() => {
  vi.clearAllMocks()
  vi.useRealTimers()
})

describe('isRpcIdempotent', () => {
  it('menandai RPC submit/start/get_* idempoten dan join_session tidak idempoten', () => {
    expect(isRpcIdempotent('submit_answer')).toBe(true)
    expect(isRpcIdempotent('submit_attempt')).toBe(true)
    expect(isRpcIdempotent('start_attempt')).toBe(true)
    expect(isRpcIdempotent('get_leaderboard')).toBe(true)
    expect(isRpcIdempotent('get_session_public')).toBe(true)
    expect(isRpcIdempotent('join_session')).toBe(false)
    expect(isRpcIdempotent('create_session')).toBe(false)
  })
})

describe('rpc() wrapper', () => {
  it('mengulang 3 kali dengan jeda 1, 2, 4 detik dan idempotency_key yang sama saat jaringan gagal', async () => {
    vi.useFakeTimers()

    const seenKeys: string[] = []
    mockRpc.mockImplementation(((_name: string, args: Record<string, unknown>) => {
      seenKeys.push(String(args.p_idempotency_key))
      return Promise.reject(new TypeError('Failed to fetch'))
    }) as never)

    const idempotencyKey = UUID_2
    const promise = rpc(
      'submit_attempt',
      {
        p_token: 'tok',
        p_attempt_id: UUID_1,
        p_payload: { client_duration_ms: 1000 },
        p_idempotency_key: idempotencyKey,
      },
      AttemptSummarySchema,
    )

    await vi.advanceTimersByTimeAsync(1000)
    await vi.advanceTimersByTimeAsync(2000)
    await vi.advanceTimersByTimeAsync(4000)

    const res = await promise
    expect(mockRpc).toHaveBeenCalledTimes(4)
    expect(seenKeys).toEqual([idempotencyKey, idempotencyKey, idempotencyKey, idempotencyKey])
    expect(res).toEqual({
      ok: false,
      error: {
        error_code: 'NETWORK_ERROR',
        message_id: expect.any(String),
      },
    })
  })

  it('berhasil pada percobaan ulang setelah gagal jaringan sementara', async () => {
    vi.useFakeTimers()

    mockRpc
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce({
        data: {
          ok: true,
          data: {
            is_correct: true,
            poin: 125,
            correct_choice_id: 'c2',
            finished: false,
            next: null,
            summary: null,
          },
        },
        error: null,
      } as never)

    const promise = rpc(
      'submit_answer',
      { p_idempotency_key: UUID_2 },
      SubmitAnswerDataSchema,
    )

    await vi.advanceTimersByTimeAsync(1000)
    const res = await promise

    expect(mockRpc).toHaveBeenCalledTimes(2)
    expect(res.ok).toBe(true)
    if (res.ok) {
      expect(res.data.poin).toBe(125)
    }
  })

  it('tidak pernah mengulang otomatis untuk join_session', async () => {
    vi.useFakeTimers()
    mockRpc.mockRejectedValue(new TypeError('Failed to fetch'))

    const res = await rpc(
      'join_session',
      { p_code: 'K7M2QX' },
      JoinSessionDataSchema,
      { idempotent: true },
    )

    expect(mockRpc).toHaveBeenCalledTimes(1)
    expect(res.ok).toBe(false)
    if (!res.ok) {
      expect(res.error.error_code).toBe('NETWORK_ERROR')
    }
  })

  it('tidak mengulang error bisnis (ok:false) dan meneruskan details.fields', async () => {
    mockRpc.mockResolvedValueOnce({
      data: {
        ok: false,
        error_code: 'VALIDATION_ERROR',
        message_id: 'Data belum sesuai',
        details: {
          fields: [{ field: 'nickname', message: 'Minimal 2 karakter' }],
        },
      },
      error: null,
    } as never)

    const res = await rpc('submit_answer', { p_idempotency_key: UUID_1 }, SubmitAnswerDataSchema)

    expect(mockRpc).toHaveBeenCalledTimes(1)
    expect(res).toEqual({
      ok: false,
      error: {
        error_code: 'VALIDATION_ERROR',
        message_id: 'Data belum sesuai',
        details: {
          fields: [{ field: 'nickname', message: 'Minimal 2 karakter' }],
        },
      },
    })
  })

  it('memetakan HTTP >= 400 PostgREST ke INTERNAL_ERROR tanpa membocorkan pesan SQL', async () => {
    mockRpc.mockResolvedValue({
      data: null,
      error: {
        code: '42703',
        message: 'column "secret_sql_col" does not exist',
        details: null,
        hint: null,
      },
    } as never)

    const res = await rpc(
      'get_session_public',
      { p_code: 'K7M2QX' },
      z.object({ status: z.string() }),
      { idempotent: false },
    )

    expect(res.ok).toBe(false)
    if (!res.ok) {
      expect(res.error.error_code).toBe('INTERNAL_ERROR')
      expect(res.error.message_id).not.toContain('secret_sql_col')
    }
  })
})
