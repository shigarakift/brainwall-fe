import { z } from 'zod'
import {
  AttemptSummarySchema,
  SubmitAnswerDataSchema,
} from '@/lib/rpc/contract'
import { rpc, type Result, type RpcError, type RpcOptions } from '@/lib/rpc/index'
import { safeStorage } from '@/lib/storage/session'

export type QueuedRpcName = 'submit_answer' | 'submit_attempt'

export interface QueuedSubmitCall {
  idempotencyKey: string
  rpcName: QueuedRpcName
  args: Record<string, unknown>
  createdAt: number
}

const QUEUE_KEY_PREFIX = 'bw:att:'

export function attemptQueueKey(attemptId: string): string {
  return `${QUEUE_KEY_PREFIX}${attemptId}`
}

function generateIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16)
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

function resolveSchema(rpcName: QueuedRpcName): z.ZodType<unknown> {
  return rpcName === 'submit_answer' ? SubmitAnswerDataSchema : AttemptSummarySchema
}

function isPermanentTransportError(code: RpcError['error_code']): boolean {
  return code === 'NETWORK_ERROR' || code === 'INTERNAL_ERROR'
}

export interface SubmitQueueOptions {
  rpcOptions?: RpcOptions
  onPermanentFailure?: (call: QueuedSubmitCall, error: RpcError) => void
  onQueueChange?: (pendingCount: number) => void
}

export class SubmitQueue {
  private readonly attemptId: string
  private readonly options: SubmitQueueOptions
  private items: QueuedSubmitCall[] = []
  private flushing = false
  private lastFailed: { call: QueuedSubmitCall; error: RpcError } | null = null

  constructor(attemptId: string, options: SubmitQueueOptions = {}) {
    this.attemptId = attemptId
    this.options = options
    this.restore()
  }

  private persist(): void {
    const storage = safeStorage('session')
    if (this.items.length === 0) {
      storage.removeItem(attemptQueueKey(this.attemptId))
    } else {
      storage.setItem(attemptQueueKey(this.attemptId), JSON.stringify(this.items))
    }
    this.options.onQueueChange?.(this.items.length)
  }

  restore(): QueuedSubmitCall[] {
    const raw = safeStorage('session').getItem(attemptQueueKey(this.attemptId))
    if (!raw) {
      this.items = []
      return this.items
    }
    try {
      const parsed: unknown = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        this.items = parsed.filter(
          (item): item is QueuedSubmitCall =>
            typeof item === 'object' &&
            item !== null &&
            typeof (item as QueuedSubmitCall).idempotencyKey === 'string' &&
            ((item as QueuedSubmitCall).rpcName === 'submit_answer' ||
              (item as QueuedSubmitCall).rpcName === 'submit_attempt'),
        )
      } else {
        this.items = []
      }
    } catch {
      this.items = []
    }
    this.options.onQueueChange?.(this.items.length)
    return this.items
  }

  getPending(): readonly QueuedSubmitCall[] {
    return this.items
  }

  getLastFailure(): { call: QueuedSubmitCall; error: RpcError } | null {
    return this.lastFailed
  }

  async enqueue<TData>(
    rpcName: QueuedRpcName,
    argsWithoutKey: Record<string, unknown>,
    existingKey?: string,
  ): Promise<Result<TData, RpcError>> {
    const idempotencyKey = existingKey ?? generateIdempotencyKey()
    const call: QueuedSubmitCall = {
      idempotencyKey,
      rpcName,
      args: {
        ...argsWithoutKey,
        p_idempotency_key: idempotencyKey,
      },
      createdAt: Date.now(),
    }

    this.items.push(call)
    this.persist()

    const results = await this.flush()
    const match = results.find((r) => r.key === idempotencyKey)
    if (match) {
      return match.result as Result<TData, RpcError>
    }

    return {
      ok: false,
      error: this.lastFailed?.error ?? {
        error_code: 'NETWORK_ERROR',
        message_id: 'Koneksi terputus. Jawabanmu disimpan dan menunggu pengiriman ulang.',
      },
    }
  }

  async flush(): Promise<Array<{ key: string; result: Result<unknown, RpcError> }>> {
    if (this.flushing) {
      return []
    }
    this.flushing = true
    const results: Array<{ key: string; result: Result<unknown, RpcError> }> = []

    try {
      while (this.items.length > 0) {
        const current = this.items[0]!
        const schema = resolveSchema(current.rpcName)
        const res = await rpc(current.rpcName, current.args, schema, {
          ...this.options.rpcOptions,
          idempotent: true,
        })

        if (res.ok) {
          this.lastFailed = null
          this.items.shift()
          this.persist()
          results.push({ key: current.idempotencyKey, result: res })
          continue
        }

        if (isPermanentTransportError(res.error.error_code)) {
          this.lastFailed = { call: current, error: res.error }
          this.options.onPermanentFailure?.(current, res.error)
          results.push({ key: current.idempotencyKey, result: res })
          break
        }

        // Error bisnis (mis. SESSION_ENDED, ATTEMPT_ALREADY_SUBMITTED): keluarkan dari antrean
        this.lastFailed = null
        this.items.shift()
        this.persist()
        results.push({ key: current.idempotencyKey, result: res })
      }
    } finally {
      this.flushing = false
    }

    return results
  }

  async retryManual(): Promise<Array<{ key: string; result: Result<unknown, RpcError> }>> {
    return this.flush()
  }
}
