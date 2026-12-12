import type { WhackItem, WhackRuntimeSettings, WhackTap } from '@/lib/rpc/contract'

export type WhackFinishReason = 'semua_benar' | 'nyawa_habis' | 'ronde_habis'

export interface WhackState {
  questionIndex: number
  totalQuestions: number
  score: number
  lives: number
  maxLives: number
  rondeDetik: number
  moleMs: number
  spawnMs: number
  status: 'playing' | 'finished'
  finishReason: WhackFinishReason | null
  taps: WhackTap[]
  correctCount: number
  wrongCount: number
}

export type WhackAction =
  | {
      type: 'HIT_MOLE'
      itemId: string
      choiceId: string
      isCorrect: boolean
      spawnT: number
      hitT: number
    }
  | {
      type: 'TIME_UP'
    }

export const DEFAULT_WHACK_SETTINGS: WhackRuntimeSettings = {
  jumlah_nyawa: 3,
  ronde_detik: 60,
  mole_ms: 1500,
  spawn_ms: 900,
}

export function createInitialWhackState(
  items: readonly WhackItem[],
  settings: Partial<WhackRuntimeSettings> = {},
): WhackState {
  const maxLives = settings.jumlah_nyawa ?? DEFAULT_WHACK_SETTINGS.jumlah_nyawa
  const rondeDetik = settings.ronde_detik ?? DEFAULT_WHACK_SETTINGS.ronde_detik
  const moleMs = settings.mole_ms ?? DEFAULT_WHACK_SETTINGS.mole_ms
  const spawnMs = settings.spawn_ms ?? DEFAULT_WHACK_SETTINGS.spawn_ms

  return {
    questionIndex: 0,
    totalQuestions: items.length,
    score: 0,
    lives: maxLives,
    maxLives,
    rondeDetik,
    moleMs,
    spawnMs,
    status: items.length === 0 ? 'finished' : 'playing',
    finishReason: items.length === 0 ? 'semua_benar' : null,
    taps: [],
    correctCount: 0,
    wrongCount: 0,
  }
}

export function whackReducer(state: WhackState, action: WhackAction): WhackState {
  if (state.status === 'finished') {
    return state
  }

  if (action.type === 'TIME_UP') {
    return {
      ...state,
      status: 'finished',
      finishReason: 'ronde_habis',
    }
  }

  const nextTap: WhackTap = {
    item_id: action.itemId,
    choice_id: action.choiceId,
    spawn_t: action.spawnT,
    hit_t: Math.max(action.spawnT, action.hitT),
  }

  const taps = [...state.taps, nextTap]

  if (action.isCorrect) {
    const nextScore = state.score + 100
    const nextCorrect = state.correctCount + 1
    const nextIndex = state.questionIndex + 1
    const completedAll = nextIndex >= state.totalQuestions

    return {
      ...state,
      score: nextScore,
      correctCount: nextCorrect,
      questionIndex: completedAll ? state.questionIndex : nextIndex,
      status: completedAll ? 'finished' : 'playing',
      finishReason: completedAll ? 'semua_benar' : null,
      taps,
    }
  }

  const nextLives = Math.max(0, state.lives - 1)
  const outOfLives = nextLives <= 0

  return {
    ...state,
    lives: nextLives,
    wrongCount: state.wrongCount + 1,
    status: outOfLives ? 'finished' : 'playing',
    finishReason: outOfLives ? 'nyawa_habis' : null,
    taps,
  }
}
