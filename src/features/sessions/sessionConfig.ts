import type { GameType } from '@/lib/rpc/contract'
import type { ContentKind } from '@/lib/schemas/content'
import {
  mergeSettings,
  SessionSettingsPatchSchema,
  type SessionSettings,
  type SessionSettingsPatch,
} from '@/lib/schemas/settings'

export interface ActivitySummaryForSession {
  id: string
  judul: string
  tipe: ContentKind
  status?: 'draft' | 'ready'
  templateSettings?: SessionSettingsPatch
  itemCount?: number
}

export interface GameChoiceMeta {
  gameType: GameType
  label: string
  description: string
  compatible: boolean
  disabledReason: string | null
}

const COMPATIBLE_GAMES: Record<ContentKind, readonly GameType[]> = {
  qa: ['quiz', 'whackamole'],
  pairs: ['matching'],
  groups: ['groupsort'],
}

const GAME_LABELS: Record<GameType, { label: string; description: string }> = {
  quiz: {
    label: 'Kuis',
    description: 'Pertanyaan pilihan ganda berurutan dengan timer opsional.',
  },
  whackamole: {
    label: 'Whack-a-Mole',
    description: 'Ketuk jawaban benar yang muncul cepat di papan 6 lubang.',
  },
  matching: {
    label: 'Matching Pairs',
    description: 'Cocokkan kartu pasangan yang saling berpasangan.',
  },
  groupsort: {
    label: 'Group Sort',
    description: 'Kelompokkan item ke kategori atau grup yang tepat.',
  },
}

function getIncompatibleReason(gameType: GameType): string {
  switch (gameType) {
    case 'quiz':
    case 'whackamole':
      return 'Hanya tersedia untuk aktivitas Tanya Jawab'
    case 'matching':
      return 'Hanya tersedia untuk aktivitas Pairs'
    case 'groupsort':
      return 'Hanya tersedia untuk aktivitas Groups'
  }
}

export function getGameOptionsForActivity(tipe: ContentKind): GameChoiceMeta[] {
  const allowed = COMPATIBLE_GAMES[tipe]
  const order: readonly GameType[] = ['quiz', 'whackamole', 'matching', 'groupsort']
  return order.map((gameType) => {
    const compatible = allowed.includes(gameType)
    return {
      gameType,
      label: GAME_LABELS[gameType].label,
      description: GAME_LABELS[gameType].description,
      compatible,
      disabledReason: compatible ? null : getIncompatibleReason(gameType),
    }
  })
}

export function getDefaultGameForActivity(tipe: ContentKind): GameType {
  return COMPATIBLE_GAMES[tipe][0] ?? 'quiz'
}

/**
 * Hanya mengambil properti pengaturan yang nilainya berbeda dari setelan template.
 */
export function buildSettingsOverrides(
  templateSettings: SessionSettingsPatch | undefined,
  draftSettings: SessionSettings,
): SessionSettingsPatch {
  const baseline = mergeSettings(templateSettings)
  const patch: Record<string, unknown> = {}

  const keys = Object.keys(baseline) as Array<keyof SessionSettings>
  for (const key of keys) {
    if (draftSettings[key] !== baseline[key]) {
      patch[key] = draftSettings[key]
    }
  }

  return SessionSettingsPatchSchema.parse(patch)
}

/**
 * Mengonversi nilai input `datetime-local` (`YYYY-MM-DDTHH:mm`) dalam WIB (UTC+7) ke ISO UTC (`...Z`).
 */
export function wibLocalInputToUtcIso(value: string): string | null {
  const trimmed = value.trim()
  if (!trimmed) return null

  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(trimmed)
  if (!match) {
    throw new Error('Format waktu kedaluwarsa tidak valid.')
  }

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const hour = Number(match[4])
  const minute = Number(match[5])

  const utcMs = Date.UTC(year, month - 1, day, hour - 7, minute, 0, 0)
  if (Number.isNaN(utcMs)) {
    throw new Error('Waktu kedaluwarsa tidak valid.')
  }

  return new Date(utcMs).toISOString().replace('.000Z', 'Z')
}
