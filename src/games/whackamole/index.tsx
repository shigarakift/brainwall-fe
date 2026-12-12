import { useEffect, useReducer, useRef } from 'react'
import type { z } from 'zod'
import type {
  StartAttemptData,
  SubmitWhackPayloadSchema,
  WhackRuntimeSettings,
} from '@/lib/rpc/contract'
import type { GameEngineProps } from '@/games/types'
import type { WhackLoopController } from '@/games/whackamole/loop'
import {
  DEFAULT_WHACK_SETTINGS,
  createInitialWhackState,
  whackReducer,
} from '@/games/whackamole/reducer'
import { WhackStage } from '@/games/whackamole/WhackStage'

type WhackStartPayload = Extract<StartAttemptData, { game_type: 'whackamole' }>
type WhackSubmitPayload = z.infer<typeof SubmitWhackPayloadSchema>

function generateSubmitKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `whack-${Date.now()}`
}

export default function WhackAMoleEngine({
  settings,
  payload,
  submit,
  onFinish,
  onProgress,
}: GameEngineProps<WhackStartPayload, WhackSubmitPayload>) {
  const runtimeSettings: WhackRuntimeSettings = {
    jumlah_nyawa: settings.jumlah_nyawa ?? payload.settings.jumlah_nyawa ?? DEFAULT_WHACK_SETTINGS.jumlah_nyawa,
    ronde_detik: settings.ronde_detik ?? payload.settings.ronde_detik ?? DEFAULT_WHACK_SETTINGS.ronde_detik,
    mole_ms: settings.mole_ms ?? payload.settings.mole_ms ?? DEFAULT_WHACK_SETTINGS.mole_ms,
    spawn_ms: settings.spawn_ms ?? payload.settings.spawn_ms ?? DEFAULT_WHACK_SETTINGS.spawn_ms,
  }

  const [state, dispatch] = useReducer(
    whackReducer,
    undefined,
    () => createInitialWhackState(payload.items, runtimeSettings),
  )

  const controllerRef = useRef<WhackLoopController | null>(null)
  const submittedRef = useRef(false)
  const submitKeyRef = useRef(generateSubmitKey())

  useEffect(() => {
    onProgress?.(state.questionIndex + 1, state.totalQuestions)
  }, [onProgress, state.questionIndex, state.totalQuestions])

  useEffect(() => {
    if (state.status !== 'finished' || submittedRef.current) {
      return
    }
    submittedRef.current = true

    const loop = controllerRef.current
    const clientDurationMs = Math.round(loop?.getElapsedMs() ?? 0)
    const frameSample = loop?.getFrameSample()

    const body: WhackSubmitPayload = {
      taps: state.taps,
      client_duration_ms: clientDurationMs,
      ...(frameSample ? { frame_sample: frameSample } : {}),
    }

    void submit(body, submitKeyRef.current).then((res) => {
      if (res.ok) {
        onFinish(res.data)
      }
    })
  }, [onFinish, state.status, state.taps, submit])

  return (
    <WhackStage
      items={payload.items}
      settings={runtimeSettings}
      state={state}
      dispatch={dispatch}
      onControllerReady={(ctrl) => {
        controllerRef.current = ctrl
      }}
    />
  )
}
