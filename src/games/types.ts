import type {
  AttemptSummary,
  IntegrityEvent,
} from '@/lib/rpc/contract'
import type { Result, RpcError } from '@/lib/rpc/index'
import type { SessionSettings } from '@/lib/schemas/settings'

export interface GameEngineProps<TStart, TSubmit> {
  attemptId: string
  settings: SessionSettings
  payload: TStart
  submit: (body: TSubmit, key: string) => Promise<Result<AttemptSummary, RpcError>>
  onIntegrityEvent: (e: IntegrityEvent) => void
  onFinish: (r: AttemptSummary) => void
  onProgress?: (current: number, total: number) => void
}
