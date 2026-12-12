import { z } from 'zod'
import { TimerDetikSchema } from '@/lib/schemas/settings'

export const ClientIntegrityEventTypeSchema = z.enum([
  'tab_tersembunyi',
  'keluar_fullscreen',
  'multi_tab',
  'fokus_hilang_singkat',
  'koneksi_terputus',
  'no_fullscreen',
  'lingkungan_terbatas',
  'grace_warning_shown',
])
export type ClientIntegrityEventType = z.infer<typeof ClientIntegrityEventTypeSchema>

export const IntegrityEventTypeSchema = z.enum([
  'tab_tersembunyi',
  'keluar_fullscreen',
  'multi_tab',
  'fokus_hilang_singkat',
  'koneksi_terputus',
  'no_fullscreen',
  'lingkungan_terbatas',
  'grace_warning_shown',
  'reaksi_tak_wajar',
  'dugaan_spoofing',
])
export type IntegrityEventType = z.infer<typeof IntegrityEventTypeSchema>

export const IntegrityCategorySchema = z.enum(['keras', 'lunak', 'info'])
export type IntegrityCategory = z.infer<typeof IntegrityCategorySchema>

const utf8Encoder = new TextEncoder()

export const IntegrityEventMetadataSchema = z
  .record(z.string(), z.unknown())
  .refine(
    (meta) => utf8Encoder.encode(JSON.stringify(meta)).length <= 256,
    'Metadata event integritas maksimal 256 byte',
  )

export const IntegrityEventSchema = z.object({
  jenis: ClientIntegrityEventTypeSchema,
  metadata: IntegrityEventMetadataSchema.optional().default({}),
})
export type IntegrityEvent = z.input<typeof IntegrityEventSchema>
export type NormalizedIntegrityEvent = z.infer<typeof IntegrityEventSchema>

export const IntegrityEventsBatchSchema = z
  .array(IntegrityEventSchema)
  .max(50, 'Maksimal 50 event integritas per panggilan')

// Quiz public payload (strict: tidak boleh memiliki is_correct)
export const QuizOptionPublicSchema = z
  .object({
    choice_id: z.string().min(1),
    teks: z.string(),
  })
  .strict()
export type QuizOptionPublic = z.infer<typeof QuizOptionPublicSchema>

export const QuizQuestionPublicSchema = z.object({
  item_id: z.string().min(1),
  pertanyaan: z.string(),
  opsi: z.array(QuizOptionPublicSchema).min(2).max(6),
  gambar_url: z.string().nullable(),
  timer_detik: TimerDetikSchema,
})
export type QuizQuestionPublic = z.infer<typeof QuizQuestionPublicSchema>

// Matching Pairs public payload
export const MatchingCardSchema = z.object({
  card_id: z.string().min(1),
  pair_id: z.string().min(1),
  side: z.enum(['left', 'right']),
  teks: z.string().nullable(),
  gambar_url: z.string().nullable(),
})
export type MatchingCard = z.infer<typeof MatchingCardSchema>

// Group Sort public payload
export const GroupSortGroupPublicSchema = z.object({
  group_id: z.string().min(1),
  nama_grup: z.string(),
})
export type GroupSortGroupPublic = z.infer<typeof GroupSortGroupPublicSchema>

export const GroupSortItemPublicSchema = z.object({
  item_id: z.string().min(1),
  teks: z.string(),
  group_id: z.string().min(1).optional(),
})
export type GroupSortItemPublic = z.infer<typeof GroupSortItemPublicSchema>

// Whack-a-Mole public payload
export const WhackOptionSchema = z.object({
  choice_id: z.string().min(1),
  teks: z.string(),
  is_correct: z.boolean(),
})
export type WhackOption = z.infer<typeof WhackOptionSchema>

export const WhackItemSchema = z.object({
  item_id: z.string().min(1),
  pertanyaan: z.string(),
  opsi: z.array(WhackOptionSchema).min(2).max(6),
})
export type WhackItem = z.infer<typeof WhackItemSchema>

export const WhackRuntimeSettingsSchema = z.object({
  jumlah_nyawa: z.number().int().min(1).max(5),
  ronde_detik: z.number().int().min(30).max(120),
  mole_ms: z.number().int().min(800).max(3000),
  spawn_ms: z.number().int().min(500).max(2000),
})
export type WhackRuntimeSettings = z.infer<typeof WhackRuntimeSettingsSchema>

// Discriminated union untuk start_attempt berdasarkan game_type
export const StartAttemptQuizDataSchema = z.object({
  attempt_id: z.string().uuid(),
  game_type: z.literal('quiz'),
  total_items: z.number().int().positive(),
  max_score: z.number().int().positive(),
  current: QuizQuestionPublicSchema,
})

export const StartAttemptMatchingDataSchema = z.object({
  attempt_id: z.string().uuid(),
  game_type: z.literal('matching'),
  total_items: z.number().int().positive(),
  max_score: z.number().int().positive(),
  cards: z.array(MatchingCardSchema).min(6),
})

export const StartAttemptGroupSortDataSchema = z.object({
  attempt_id: z.string().uuid(),
  game_type: z.literal('groupsort'),
  total_items: z.number().int().positive(),
  max_score: z.number().int().positive(),
  cek_instan: z.boolean().optional(),
  groups: z.array(GroupSortGroupPublicSchema).min(2).max(6),
  items: z.array(GroupSortItemPublicSchema).min(4).max(60),
})

export const StartAttemptWhackDataSchema = z.object({
  attempt_id: z.string().uuid(),
  game_type: z.literal('whackamole'),
  total_items: z.number().int().positive(),
  max_score: z.number().int().positive(),
  settings: WhackRuntimeSettingsSchema,
  items: z.array(WhackItemSchema).min(2),
})

export const StartAttemptDataSchema = z.discriminatedUnion('game_type', [
  StartAttemptQuizDataSchema,
  StartAttemptMatchingDataSchema,
  StartAttemptGroupSortDataSchema,
  StartAttemptWhackDataSchema,
])
export type StartAttemptData = z.infer<typeof StartAttemptDataSchema>

// Submit payloads per game (RPC-09 submit_attempt)
export const FrameSampleSchema = z.object({
  p95_ms: z.number().nonnegative(),
  frames: z.number().int().nonnegative(),
})
export type FrameSample = z.infer<typeof FrameSampleSchema>

export const MatchingFlipSchema = z.object({
  left: z.string().min(1),
  right: z.string().min(1),
  t: z.number().nonnegative(),
})
export type MatchingFlip = z.infer<typeof MatchingFlipSchema>

export const GroupSortPlacementSchema = z.object({
  item_id: z.string().min(1),
  group_id: z.string().min(1),
  t: z.number().nonnegative(),
})
export type GroupSortPlacement = z.infer<typeof GroupSortPlacementSchema>

export const WhackTapSchema = z
  .object({
    item_id: z.string().min(1),
    choice_id: z.string().min(1),
    spawn_t: z.number().nonnegative(),
    hit_t: z.number().nonnegative(),
  })
  .refine((tap) => tap.hit_t >= tap.spawn_t, 'hit_t tidak boleh lebih kecil dari spawn_t')
export type WhackTap = z.infer<typeof WhackTapSchema>

export const SubmitQuizPayloadSchema = z
  .object({
    client_duration_ms: z.number().nonnegative().optional(),
  })
  .strict()

export const SubmitMatchingPayloadSchema = z
  .object({
    flips: z.array(MatchingFlipSchema).max(1000),
    client_duration_ms: z.number().nonnegative(),
  })
  .strict()

export const SubmitGroupSortPayloadSchema = z
  .object({
    placements: z.array(GroupSortPlacementSchema).max(1000),
    client_duration_ms: z.number().nonnegative(),
  })
  .strict()

export const SubmitWhackPayloadSchema = z
  .object({
    taps: z.array(WhackTapSchema).max(1000),
    client_duration_ms: z.number().nonnegative(),
    frame_sample: FrameSampleSchema.optional(),
  })
  .strict()

export const SubmitAttemptPayloadSchema = z.union([
  SubmitMatchingPayloadSchema,
  SubmitGroupSortPayloadSchema,
  SubmitWhackPayloadSchema,
  SubmitQuizPayloadSchema,
])
export type SubmitAttemptPayload = z.infer<typeof SubmitAttemptPayloadSchema>
