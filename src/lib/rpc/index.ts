import { z } from 'zod'
import {
  envelope,
  type ErrorCode,
  type ErrorDetails,
} from '@/lib/rpc/contract'
import { supabase } from '@/lib/supabase/client'

export interface RpcError {
  error_code: ErrorCode
  message_id: string
  details?: ErrorDetails
}

export type Result<T, E = RpcError> =
  | { ok: true; data: T }
  | { ok: false; error: E }

export const RETRY_DELAYS_MS = [1000, 2000, 4000] as const

const NON_IDEMPOTENT_RPCS = new Set([
  'join_session',
  'create_session',
  'set_session_status',
  'update_participant',
  'delete_session_data',
  'archive_attempt',
  'log_event',
])

const IDEMPOTENT_RPCS = new Set([
  'submit_answer',
  'submit_attempt',
  'start_attempt',
  'health_ping',
])

export function isRpcIdempotent(name: string): boolean {
  if (NON_IDEMPOTENT_RPCS.has(name)) {
    return false
  }
  if (name.startsWith('get_') || IDEMPOTENT_RPCS.has(name)) {
    return true
  }
  return false
}

export interface RpcOptions {
  idempotent?: boolean
  sleep?: (ms: number) => Promise<void>
}

const defaultSleep = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms)
  })

function isNetworkFailure(err: unknown): boolean {
  if (err instanceof TypeError) {
    return true
  }
  if (typeof err === 'object' && err !== null) {
    const maybeMessage = 'message' in err ? String((err as { message?: unknown }).message ?? '') : ''
    const lower = maybeMessage.toLowerCase()
    if (
      lower.includes('failed to fetch') ||
      lower.includes('networkerror') ||
      lower.includes('network request failed') ||
      lower.includes('load failed') ||
      lower.includes('fetch')
    ) {
      return true
    }
  }
  return false
}

function makeTransportError(code: 'NETWORK_ERROR' | 'INTERNAL_ERROR'): RpcError {
  return {
    error_code: code,
    message_id:
      code === 'NETWORK_ERROR'
        ? 'Koneksi terputus. Periksa jaringan internetmu lalu coba lagi.'
        : 'Terjadi gangguan pada server. Silakan coba beberapa saat lagi.',
  }
}

export async function rpc<TData, TArgs extends Record<string, unknown> | undefined = undefined>(
  name: string,
  args: TArgs,
  dataSchema: z.ZodType<TData>,
  options: RpcOptions = {},
): Promise<Result<TData, RpcError>> {
  const canRetry =
    name === 'join_session' ? false : (options.idempotent ?? isRpcIdempotent(name))
  const sleep = options.sleep ?? defaultSleep
  const envelopeSchema = envelope(dataSchema)

  const maxAttempts = canRetry ? 1 + RETRY_DELAYS_MS.length : 1

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    let transportFailure: 'NETWORK_ERROR' | 'INTERNAL_ERROR' | null = null

    try {
      const response = await supabase.rpc(name, args as Record<string, unknown> | undefined)

      if (response.error) {
        transportFailure = isNetworkFailure(response.error) ? 'NETWORK_ERROR' : 'INTERNAL_ERROR'
      } else {
        const parsed = envelopeSchema.safeParse(response.data)
        if (!parsed.success) {
          transportFailure = 'INTERNAL_ERROR'
        } else if (!parsed.data.ok) {
          return {
            ok: false,
            error: {
              error_code: parsed.data.error_code,
              message_id: parsed.data.message_id,
              ...(parsed.data.details ? { details: parsed.data.details } : {}),
            },
          }
        } else {
          return {
            ok: true,
            data: parsed.data.data,
          }
        }
      }
    } catch (caught) {
      transportFailure = isNetworkFailure(caught) ? 'NETWORK_ERROR' : 'INTERNAL_ERROR'
    }

    const delayMs = RETRY_DELAYS_MS[attempt]
    if (canRetry && attempt < maxAttempts - 1 && delayMs !== undefined) {
      await sleep(delayMs)
      continue
    }

    return {
      ok: false,
      error: makeTransportError(transportFailure ?? 'INTERNAL_ERROR'),
    }
  }

  return {
    ok: false,
    error: makeTransportError('INTERNAL_ERROR'),
  }
}
