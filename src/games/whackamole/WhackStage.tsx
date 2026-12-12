import { useEffect, useMemo, useState } from 'react'
import { Heart, Timer } from 'lucide-react'
import type { WhackItem, WhackRuntimeSettings } from '@/lib/rpc/contract'
import { WhackLoopController } from '@/games/whackamole/loop'
import type { WhackAction, WhackState } from '@/games/whackamole/reducer'

interface WhackStageProps {
  items: readonly WhackItem[]
  settings: WhackRuntimeSettings
  state: WhackState
  dispatch: (action: WhackAction) => void
  onControllerReady?: (controller: WhackLoopController) => void
}

const HOLE_COUNT = 6

export function WhackStage({
  items,
  settings,
  state,
  dispatch,
  onControllerReady,
}: WhackStageProps) {
  const [secondsLeft, setSecondsLeft] = useState(state.rondeDetik)

  const controller = useMemo(
    () =>
      new WhackLoopController({
        holeCount: HOLE_COUNT,
        spawnMs: settings.spawn_ms,
        moleMs: settings.mole_ms,
        rondeDetik: settings.ronde_detik,
        onTimeUp: () => dispatch({ type: 'TIME_UP' }),
        onTickSecond: (sec) => setSecondsLeft(sec),
      }),
    [dispatch, settings.mole_ms, settings.ronde_detik, settings.spawn_ms],
  )

  useEffect(() => {
    controller.setCurrentItem(items[state.questionIndex])
  }, [controller, items, state.questionIndex])

  useEffect(() => {
    onControllerReady?.(controller)
  }, [controller, onControllerReady])

  useEffect(() => {
    controller.start()
    return () => {
      controller.stop()
    }
  }, [controller])

  useEffect(() => {
    if (state.status === 'finished') {
      controller.stop()
    }
  }, [controller, state.status])

  const activeQuestion = items[state.questionIndex]

  const handleTap = (holeIndex: number) => {
    if (state.status === 'finished') return
    const slot = controller.consumeSlot(holeIndex)
    if (!slot) return

    const hitT = Math.round(controller.getElapsedMs())
    dispatch({
      type: 'HIT_MOLE',
      itemId: slot.itemId,
      choiceId: slot.option.choice_id,
      isCorrect: slot.option.is_correct,
      spawnT: slot.spawnT,
      hitT,
    })
  }

  return (
    <section className="flex flex-1 flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-subtle bg-surface px-4 py-3 shadow-bw-card">
        <div className="flex items-center gap-2" aria-label={`Nyawa tersisa ${state.lives}`}>
          <Heart className="h-5 w-5 text-status-danger" aria-hidden="true" />
          <span className="tabular font-display text-base font-bold text-ink">
            {state.lives} / {state.maxLives}
          </span>
        </div>

        <div className="tabular rounded-full bg-brand-tint px-3 py-1 text-sm font-bold text-brand">
          Skor: {state.score}
        </div>

        <div className="flex items-center gap-1.5 text-sm font-bold text-ink-secondary">
          <Timer className="h-4 w-4" aria-hidden="true" />
          <span className="tabular">{secondsLeft} dtk</span>
        </div>
      </div>

      <div className="rounded-xl border border-brand-border bg-surface p-4 text-center shadow-bw-card">
        <p className="text-xs font-bold uppercase tracking-wide text-ink-secondary">
          Soal {Math.min(state.questionIndex + 1, state.totalQuestions)} dari{' '}
          {state.totalQuestions}
        </p>
        <h2 className="mt-1 font-display text-lg font-bold text-ink sm:text-xl">
          {activeQuestion?.pertanyaan ?? 'Permainan selesai!'}
        </h2>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        {Array.from({ length: HOLE_COUNT }, (_, holeIndex) => (
          <div
            key={holeIndex}
            className="relative flex h-32 items-end justify-center overflow-hidden rounded-2xl border border-border-subtle bg-surface-panel p-2 shadow-bw-soft sm:h-36"
          >
            <button
              type="button"
              ref={(button) => {
                const label = button?.querySelector('span') ?? null
                controller.bindHole(holeIndex, button ? { button, label } : null)
              }}
              onClick={() => handleTap(holeIndex)}
              style={{ transform: 'translate3d(0, 105%, 0)', willChange: 'transform' }}
              className="flex min-h-[72px] w-full items-center justify-center rounded-xl border-2 border-brand-border bg-brand px-2.5 py-2 text-center text-sm font-bold text-white shadow-bw-float transition-transform duration-150 active:scale-95"
            >
              <span className="line-clamp-3 break-words leading-snug" />
            </button>
          </div>
        ))}
      </div>
    </section>
  )
}
