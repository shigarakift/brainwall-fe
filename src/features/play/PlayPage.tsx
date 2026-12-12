import { Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { GameShell } from '@/components/gameplay/GameShell'
import { MultiTabBlockedModal } from '@/components/gameplay/MultiTabBlockedModal'
import { GAME_ENGINE_REGISTRY } from '@/games/registry'
import { IntegrityNotice } from '@/features/play/IntegrityNotice'
import { ModeIntegrityProvider } from '@/features/play/IntegrityProvider'
import { LeaveConfirmModal } from '@/features/play/LeaveConfirmModal'
import { useLeaveGuard } from '@/features/play/useLeaveGuard'
import { useIntegrity } from '@/lib/integrity/IntegrityContext'
import { startMultiTabGuard } from '@/lib/integrity/multiTab'
import { getErrorMessage } from '@/lib/microcopy/errors'
import {
  AttemptSummarySchema,
  GetAttemptStateDataSchema,
  StartAttemptDataSchema,
  type AttemptSummary,
  type ErrorCode,
  type GetAttemptStateData,
  type IntegrityEvent,
  type StartAttemptData,
} from '@/lib/rpc/contract'
import { rpc, type Result, type RpcError } from '@/lib/rpc'
import { SubmitQueue } from '@/lib/rpc/queue'
import { mergeSettings } from '@/lib/schemas/settings'
import {
  clearParticipantToken,
  getParticipantToken,
  getSessionMeta,
  getStoredAttemptId,
  setStoredAttemptId,
} from '@/lib/storage/session'

type PlayScreenState =
  | { kind: 'loading' }
  | { kind: 'notice' }
  | { kind: 'playing'; startPayload: StartAttemptData }
  | { kind: 'finished'; summary: AttemptSummary | null; message?: string }
  | { kind: 'ended'; message: string }
  | { kind: 'max_attempts'; message: string }
  | { kind: 'error'; code: ErrorCode; message: string }

function toStartAttemptData(state: GetAttemptStateData): StartAttemptData | null {
  const maxScore = state.max_score ?? Math.max(100, state.total_items * 100)
  switch (state.game_type) {
    case 'quiz':
      if (!state.current) return null
      return {
        attempt_id: state.attempt_id,
        game_type: 'quiz',
        total_items: state.total_items,
        max_score: maxScore,
        current: state.current,
      }
    case 'matching':
      if (!state.cards) return null
      return {
        attempt_id: state.attempt_id,
        game_type: 'matching',
        total_items: state.total_items,
        max_score: maxScore,
        cards: state.cards,
      }
    case 'groupsort':
      if (!state.groups || !state.items) return null
      return {
        attempt_id: state.attempt_id,
        game_type: 'groupsort',
        total_items: state.total_items,
        max_score: maxScore,
        cek_instan: state.cek_instan,
        groups: state.groups,
        items: state.items as Extract<StartAttemptData, { game_type: 'groupsort' }>['items'],
      }
    case 'whackamole':
      if (!state.items || !state.settings) return null
      return {
        attempt_id: state.attempt_id,
        game_type: 'whackamole',
        total_items: state.total_items,
        max_score: maxScore,
        settings: state.settings,
        items: state.items as Extract<StartAttemptData, { game_type: 'whackamole' }>['items'],
      }
  }
}

interface ActiveArenaStageProps {
  kode: string
  token: string
  startPayload: StartAttemptData
  settings: ReturnType<typeof mergeSettings>
  onFinish: (summary: AttemptSummary) => void
  onLeaveHome: () => void
}

function ActiveArenaStage({
  kode,
  token,
  startPayload,
  settings,
  onFinish,
  onLeaveHome,
}: ActiveArenaStageProps) {
  const { emit, drain } = useIntegrity()
  const [progress, setProgress] = useState({
    current: 1,
    total: startPayload.total_items,
  })
  const [isMultiTabBlocked, setIsMultiTabBlocked] = useState(false)
  const { isConfirmOpen, openLeaveConfirm, cancelLeave, confirmLeave } = useLeaveGuard({
    enabled: true,
    onConfirmLeave: onLeaveHome,
  })

  useEffect(() => {
    if (!kode) return
    return startMultiTabGuard(kode, {
      onConflict: () => setIsMultiTabBlocked(true),
      onIntegrityEvent: emit,
    })
  }, [emit, kode])

  const submitQueue = useMemo(
    () => new SubmitQueue(startPayload.attempt_id),
    [startPayload.attempt_id],
  )

  const handleEngineSubmit = useCallback(
    async (
      body: Record<string, unknown>,
      idempotencyKey: string,
    ): Promise<Result<AttemptSummary, RpcError>> => {
      const integrityEvents = drain()
      return submitQueue.enqueue<AttemptSummary>(
        'submit_attempt',
        {
          p_token: token,
          p_attempt_id: startPayload.attempt_id,
          p_payload: body,
          p_integrity_events: integrityEvents,
          p_reason: 'normal',
        },
        idempotencyKey,
      )
    },
    [drain, startPayload.attempt_id, submitQueue, token],
  )

  const handleProgress = useCallback((current: number, total: number) => {
    setProgress({ current, total })
  }, [])

  const handleIntegrityEvent = useCallback(
    (event: IntegrityEvent) => {
      emit(event)
    },
    [emit],
  )

  const engineProps = {
    attemptId: startPayload.attempt_id,
    settings,
    payload: startPayload as never,
    submit: handleEngineSubmit as never,
    onIntegrityEvent: handleIntegrityEvent,
    onFinish,
    onProgress: handleProgress,
  }

  return (
    <>
      <GameShell
        currentItem={progress.current}
        totalItems={progress.total}
        onExit={openLeaveConfirm}
      >
        <Suspense
          fallback={
            <div className="flex flex-1 items-center justify-center py-12 text-sm font-semibold text-ink-secondary">
              Memuat arena permainan...
            </div>
          }
        >
          {startPayload.game_type === 'quiz' ? (
            <GAME_ENGINE_REGISTRY.quiz {...engineProps} />
          ) : startPayload.game_type === 'matching' ? (
            <GAME_ENGINE_REGISTRY.matching {...engineProps} />
          ) : startPayload.game_type === 'groupsort' ? (
            <GAME_ENGINE_REGISTRY.groupsort {...engineProps} />
          ) : (
            <GAME_ENGINE_REGISTRY.whackamole {...engineProps} />
          )}
        </Suspense>
      </GameShell>

      <MultiTabBlockedModal open={isMultiTabBlocked} onBack={onLeaveHome} />
      <LeaveConfirmModal
        open={isConfirmOpen}
        onCancel={cancelLeave}
        onConfirm={confirmLeave}
      />
    </>
  )
}

export function PlayPage() {
  const { sessionId = '' } = useParams<{ sessionId: string }>()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const meta = useMemo(() => (sessionId ? getSessionMeta(sessionId) : null), [sessionId])
  const kode = meta?.kode ?? searchParams.get('kode') ?? ''
  const token = useMemo(() => (kode ? getParticipantToken(kode) : null), [kode])

  const [screenState, setScreenState] = useState<PlayScreenState>({ kind: 'loading' })
  const [reloadSeq, setReloadSeq] = useState(0)

  const startFreshAttempt = useCallback(
    async (activeToken: string, activeSessionId: string) => {
      setScreenState({ kind: 'loading' })
      const res = await rpc(
        'start_attempt',
        { p_token: activeToken },
        StartAttemptDataSchema,
      )

      if (!res.ok) {
        if (res.error.error_code === 'MAX_ATTEMPTS_REACHED') {
          setScreenState({
            kind: 'max_attempts',
            message: res.error.message_id || getErrorMessage('MAX_ATTEMPTS_REACHED', 'siswa'),
          })
          return
        }
        if (res.error.error_code === 'SESSION_ENDED') {
          setScreenState({
            kind: 'ended',
            message: res.error.message_id || getErrorMessage('SESSION_ENDED', 'siswa'),
          })
          return
        }
        if (res.error.error_code === 'INVALID_PARTICIPANT_TOKEN') {
          if (kode) clearParticipantToken(kode)
        }
        setScreenState({
          kind: 'error',
          code: res.error.error_code,
          message: res.error.message_id || getErrorMessage(res.error.error_code, 'siswa'),
        })
        return
      }

      setStoredAttemptId(activeSessionId, res.data.attempt_id)
      setScreenState({ kind: 'playing', startPayload: res.data })
    },
    [kode],
  )

  useEffect(() => {
    if (!sessionId || !meta || !token) return

    let cancelled = false
    const storedAttemptId = getStoredAttemptId(sessionId)

    async function hydrate() {
      if (storedAttemptId && token) {
        const res = await rpc(
          'get_attempt_state',
          { p_token: token, p_attempt_id: storedAttemptId },
          GetAttemptStateDataSchema,
        )
        if (cancelled) return

        if (res.ok) {
          if (res.data.status === 'submitted' || res.data.status === 'auto_submitted') {
            const parsedSummary = res.data.summary
              ? AttemptSummarySchema.safeParse(res.data.summary)
              : null
            setScreenState({
              kind: 'finished',
              summary: parsedSummary?.success ? parsedSummary.data : null,
            })
            return
          }

          if (res.data.status === 'in_progress') {
            const restored = toStartAttemptData(res.data)
            if (restored) {
              setScreenState({ kind: 'playing', startPayload: restored })
              return
            }
          }
        } else if (res.error.error_code === 'SESSION_ENDED') {
          setScreenState({
            kind: 'ended',
            message: res.error.message_id || getErrorMessage('SESSION_ENDED', 'siswa'),
          })
          return
        } else if (res.error.error_code === 'MAX_ATTEMPTS_REACHED') {
          setScreenState({
            kind: 'max_attempts',
            message: res.error.message_id || getErrorMessage('MAX_ATTEMPTS_REACHED', 'siswa'),
          })
          return
        }
      }

      if (cancelled) return
      if (meta && meta.integrity_level !== 'off') {
        setScreenState({ kind: 'notice' })
      } else if (token) {
        await startFreshAttempt(token, sessionId)
      }
    }

    void hydrate()
    return () => {
      cancelled = true
    }
  }, [meta, reloadSeq, sessionId, startFreshAttempt, token])

  // Tanpa token atau meta sesi -> arahkan ke /join/:kode
  if (!sessionId || !meta || !token) {
    return <Navigate to={kode ? `/join/${kode.toUpperCase()}` : '/join'} replace />
  }

  if (screenState.kind === 'loading') {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-surface-landing p-6 text-sm font-semibold text-ink-secondary">
        Menyiapkan permainan...
      </div>
    )
  }

  if (screenState.kind === 'notice') {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-surface-landing p-4">
        <IntegrityNotice
          level={meta.integrity_level}
          onConfirm={() => void startFreshAttempt(token, sessionId)}
        />
      </main>
    )
  }

  if (screenState.kind === 'max_attempts' || screenState.kind === 'ended') {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-surface-landing p-4">
        <section className="w-full max-w-md rounded-2xl border border-border-subtle bg-surface p-6 text-center shadow-bw-card">
          <h1 className="font-display text-lg font-bold text-ink">
            {screenState.kind === 'max_attempts'
              ? 'Percobaan Sudah Selesai'
              : 'Sesi Telah Berakhir'}
          </h1>
          <p className="mt-2 text-sm text-ink-secondary">{screenState.message}</p>
          <div className="mt-5 flex justify-center gap-2">
            <button
              type="button"
              onClick={() => navigate(`/results/${sessionId}`)}
              className="min-h-[44px] rounded-xl bg-brand px-5 text-sm font-bold text-white hover:bg-brand-hover"
            >
              Lihat Papan Akhir
            </button>
          </div>
        </section>
      </main>
    )
  }

  if (screenState.kind === 'finished') {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-surface-landing p-4">
        <section className="w-full max-w-md rounded-2xl border border-border-subtle bg-surface p-6 text-center shadow-bw-card">
          <h1 className="font-display text-lg font-bold text-ink">Permainan Selesai</h1>
          {screenState.summary ? (
            <p className="mt-2 text-sm font-semibold text-ink-secondary">
              Skor akhir: <strong className="text-ink">{screenState.summary.skor_mentah}</strong> (
              {screenState.summary.score_percent}%)
            </p>
          ) : (
            <p className="mt-2 text-sm text-ink-secondary">
              {screenState.message ?? 'Jawabanmu sudah tersimpan.'}
            </p>
          )}
          <div className="mt-5 flex justify-center gap-2">
            <button
              type="button"
              onClick={() => navigate(`/results/${sessionId}`)}
              className="min-h-[44px] rounded-xl bg-brand px-5 text-sm font-bold text-white hover:bg-brand-hover"
            >
              Lihat Hasil Sesi
            </button>
          </div>
        </section>
      </main>
    )
  }

  if (screenState.kind === 'error') {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-surface-landing p-4">
        <section
          role="alert"
          className="w-full max-w-md rounded-2xl border border-status-danger/30 bg-surface p-6 text-center shadow-bw-card"
        >
          <h1 className="font-display text-lg font-bold text-status-danger">
            Tidak Dapat Memuat Permainan
          </h1>
          <p className="mt-2 text-sm text-ink-secondary">{screenState.message}</p>
          <div className="mt-5 flex justify-center gap-2">
            {screenState.code === 'INVALID_PARTICIPANT_TOKEN' ? (
              <button
                type="button"
                onClick={() => navigate(`/join/${kode.toUpperCase()}`)}
                className="min-h-[44px] rounded-xl bg-brand px-5 text-sm font-bold text-white hover:bg-brand-hover"
              >
                Gabung Ulang
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setScreenState({ kind: 'loading' })
                  setReloadSeq((n) => n + 1)
                }}
                className="min-h-[44px] rounded-xl bg-brand px-5 text-sm font-bold text-white hover:bg-brand-hover"
              >
                Coba Lagi
              </button>
            )}
          </div>
        </section>
      </main>
    )
  }

  const effectiveSettings = mergeSettings(meta.pengaturan_publik)
  const handleAutoIntegritySubmit = () => {
    setScreenState({
      kind: 'finished',
      summary: null,
      message: 'Aktivitas dikirim otomatis karena batas peringatan mode ketat tercapai.',
    })
  }

  return (
    <ModeIntegrityProvider
      attemptId={screenState.startPayload.attempt_id}
      level={meta.integrity_level}
      capabilities={meta.capabilities}
      onAutoIntegritySubmit={handleAutoIntegritySubmit}
    >
      <ActiveArenaStage
        kode={kode}
        token={token}
        startPayload={screenState.startPayload}
        settings={effectiveSettings}
        onFinish={(summary) => setScreenState({ kind: 'finished', summary })}
        onLeaveHome={() => navigate('/')}
      />
    </ModeIntegrityProvider>
  )
}
