import { z } from 'zod'
import { SessionSettingsPatchSchema, TimerDetikSchema } from '@/lib/schemas/settings'
import {
  GroupSortGroupPublicSchema,
  GroupSortItemPublicSchema,
  IntegrityCategorySchema,
  IntegrityEventTypeSchema,
  IntegrityEventsBatchSchema,
  MatchingCardSchema,
  QuizQuestionPublicSchema,
  StartAttemptDataSchema,
  SubmitAttemptPayloadSchema,
  WhackItemSchema,
  WhackRuntimeSettingsSchema,
} from '@/lib/rpc/gamePayloads'

export * from '@/lib/rpc/gamePayloads'

export const ErrorCodeSchema = z.enum([
  'SESSION_NOT_FOUND',
  'SESSION_CLOSED',
  'SESSION_ENDED',
  'INVALID_PARTICIPANT_TOKEN',
  'ATTEMPT_ALREADY_SUBMITTED',
  'MAX_ATTEMPTS_REACHED',
  'PROFANITY_DETECTED',
  'RATE_LIMIT_EXCEEDED',
  'VALIDATION_ERROR',
  'UNAUTHORIZED',
  'FORBIDDEN',
  'ACTIVITY_NOT_FOUND',
  'ACTIVITY_NOT_READY',
  'INVALID_TRANSITION',
  'ATTEMPT_NOT_FOUND',
  'ITEM_OUT_OF_ORDER',
  'INTERNAL_ERROR',
  'NETWORK_ERROR',
])
export type ErrorCode = z.infer<typeof ErrorCodeSchema>

export const FieldErrorSchema = z.object({
  field: z.string(),
  message: z.string(),
})
export type FieldError = z.infer<typeof FieldErrorSchema>

export const ErrorDetailsSchema = z
  .object({
    fields: z.array(FieldErrorSchema).optional(),
  })
  .catchall(z.unknown())
export type ErrorDetails = z.infer<typeof ErrorDetailsSchema>

export const RpcErrorEnvelopeSchema = z.object({
  ok: z.literal(false),
  error_code: ErrorCodeSchema,
  message_id: z.string(),
  details: ErrorDetailsSchema.optional(),
})
export type RpcErrorEnvelope = z.infer<typeof RpcErrorEnvelopeSchema>

export function envelope<T extends z.ZodTypeAny>(dataSchema: T) {
  return z.discriminatedUnion('ok', [
    z.object({
      ok: z.literal(true),
      data: dataSchema,
    }),
    RpcErrorEnvelopeSchema,
  ])
}

export type RpcEnvelope<TData> =
  | { ok: true; data: TData }
  | RpcErrorEnvelope

export const GameTypeSchema = z.enum(['quiz', 'matching', 'groupsort', 'whackamole'])
export type GameType = z.infer<typeof GameTypeSchema>

export const SessionStatusSchema = z.enum(['open', 'closed', 'ended'])
export type SessionStatus = z.infer<typeof SessionStatusSchema>

export const IntegrityLevelSchema = z.enum(['off', 'standar', 'ketat'])
export type IntegrityLevel = z.infer<typeof IntegrityLevelSchema>

export const CapabilityFlagSchema = z.enum(['no_fullscreen', 'lingkungan_terbatas'])
export type CapabilityFlag = z.infer<typeof CapabilityFlagSchema>

export const AttemptStatusSchema = z.enum([
  'in_progress',
  'submitted',
  'auto_submitted',
  'abandoned',
  'expired',
])
export type AttemptStatus = z.infer<typeof AttemptStatusSchema>

export const VerificationLevelSchema = z.enum(['verified_full', 'verified_partial'])
export type VerificationLevel = z.infer<typeof VerificationLevelSchema>

export const AttemptSummarySchema = z.object({
  attempt_id: z.string().uuid(),
  status: AttemptStatusSchema,
  skor_mentah: z.number().int().min(0),
  max_score: z.number().int().positive(),
  score_percent: z.number().min(0).max(100),
  accuracy_percent: z.number().min(0).max(100).nullable().optional(),
  duration_ms: z.number().int().min(0),
  verification_level: VerificationLevelSchema,
})
export type AttemptSummary = z.infer<typeof AttemptSummarySchema>

export const PublicSettingsSchema = z.object({
  timer_detik: TimerDetikSchema,
  izinkan_main_ulang: z.boolean(),
})
export type PublicSettings = z.infer<typeof PublicSettingsSchema>

const SessionKodeSchema = z
  .string()
  .regex(/^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}$/, 'Format kode sesi harus 6 karakter valid')

// RPC-01: create_session
export const CreateSessionArgsSchema = z.object({
  p_activity_id: z.string().uuid(),
  p_game_type: GameTypeSchema,
  p_pengaturan: SessionSettingsPatchSchema.optional().default({}),
  p_integrity_level: IntegrityLevelSchema.optional().default('standar'),
  p_expires_at: z.string().datetime({ offset: true }).nullable().optional().default(null),
})
export type CreateSessionArgs = z.input<typeof CreateSessionArgsSchema>

export const CreateSessionDataSchema = z.object({
  session_id: z.string().uuid(),
  kode: SessionKodeSchema,
  join_path: z.string().startsWith('/join/'),
})
export type CreateSessionData = z.infer<typeof CreateSessionDataSchema>
export const CreateSessionEnvelopeSchema = envelope(CreateSessionDataSchema)

// RPC-02: set_session_status
export const SetSessionStatusArgsSchema = z.object({
  p_session_id: z.string().uuid(),
  p_status: SessionStatusSchema,
})
export type SetSessionStatusArgs = z.infer<typeof SetSessionStatusArgsSchema>

export const SetSessionStatusDataSchema = z.object({
  session_id: z.string().uuid(),
  status: SessionStatusSchema,
  closed_at: z.string().nullable(),
  ended_at: z.string().nullable(),
  finalized_attempts: z.number().int().min(0),
})
export type SetSessionStatusData = z.infer<typeof SetSessionStatusDataSchema>
export const SetSessionStatusEnvelopeSchema = envelope(SetSessionStatusDataSchema)

// RPC-03: get_session_results
export const GetSessionResultsArgsSchema = z.object({
  p_session_id: z.string().uuid(),
})
export type GetSessionResultsArgs = z.infer<typeof GetSessionResultsArgsSchema>

export const SessionResultRowSchema = z.object({
  participant_id: z.string().uuid(),
  attempt_id: z.string().uuid().nullable(),
  nama_asli: z.string(),
  nickname: z.string(),
  skor_mentah: z.number().int().min(0),
  max_score: z.number().int().positive(),
  score_percent: z.number().min(0).max(100),
  accuracy_percent: z.number().min(0).max(100).nullable().optional(),
  duration_ms: z.number().int().min(0).nullable(),
  verification_level: VerificationLevelSchema,
  penalty_weight_total: z.number().int().min(0),
  status: AttemptStatusSchema,
  finished_at: z.string().nullable(),
  capability_flags: z.array(CapabilityFlagSchema),
  perlu_ditinjau: z.boolean(),
})
export type SessionResultRow = z.infer<typeof SessionResultRowSchema>

export const GetSessionResultsDataSchema = z.object({
  session: z.object({
    id: z.string().uuid().optional(),
    kode: SessionKodeSchema,
    game_type: GameTypeSchema,
    status: SessionStatusSchema,
    integrity_level: IntegrityLevelSchema,
    opened_at: z.string().optional(),
    participant_count: z.number().int().min(0).optional(),
  }),
  rows: z.array(SessionResultRowSchema),
})
export type GetSessionResultsData = z.infer<typeof GetSessionResultsDataSchema>
export const GetSessionResultsEnvelopeSchema = envelope(GetSessionResultsDataSchema)

// RPC-04: get_session_public
export const GetSessionPublicArgsSchema = z.object({
  p_code: z.string().trim().min(1),
})
export type GetSessionPublicArgs = z.infer<typeof GetSessionPublicArgsSchema>

export const GetSessionPublicDataSchema = z.object({
  status: SessionStatusSchema,
  game_type: GameTypeSchema,
  integrity_level: IntegrityLevelSchema,
  wajib_nama_asli: z.boolean(),
  pengaturan_publik: PublicSettingsSchema,
})
export type GetSessionPublicData = z.infer<typeof GetSessionPublicDataSchema>
export const GetSessionPublicEnvelopeSchema = envelope(GetSessionPublicDataSchema)

// RPC-05: join_session
export const JoinSessionArgsSchema = z.object({
  p_code: z.string().trim().min(1),
  p_nama_asli: z.string().max(60),
  p_nickname: z.string().trim().min(2).max(20),
  p_device_id: z.string().uuid(),
  p_consent: z.boolean(),
  p_capabilities: z.array(CapabilityFlagSchema).optional().default([]),
})
export type JoinSessionArgs = z.input<typeof JoinSessionArgsSchema>

export const JoinSessionDataSchema = z.object({
  participant_id: z.string().uuid(),
  participant_token: z.string().min(1),
  nickname: z.string().min(1).max(24),
  session: z.object({
    id: z.string().uuid(),
    kode: SessionKodeSchema,
    game_type: GameTypeSchema,
    integrity_level: IntegrityLevelSchema,
    pengaturan_publik: PublicSettingsSchema,
  }),
})
export type JoinSessionData = z.infer<typeof JoinSessionDataSchema>
export const JoinSessionEnvelopeSchema = envelope(JoinSessionDataSchema)

// RPC-06: start_attempt
export const StartAttemptArgsSchema = z.object({
  p_token: z.string().min(1),
})
export type StartAttemptArgs = z.infer<typeof StartAttemptArgsSchema>
export const StartAttemptEnvelopeSchema = envelope(StartAttemptDataSchema)

// RPC-07: get_attempt_state
export const GetAttemptStateArgsSchema = z.object({
  p_token: z.string().min(1),
  p_attempt_id: z.string().uuid(),
})
export type GetAttemptStateArgs = z.infer<typeof GetAttemptStateArgsSchema>

export const GetAttemptStateDataSchema = z.object({
  attempt_id: z.string().uuid(),
  game_type: GameTypeSchema,
  status: AttemptStatusSchema,
  answered_count: z.number().int().min(0),
  total_items: z.number().int().positive(),
  max_score: z.number().int().positive().optional(),
  current: QuizQuestionPublicSchema.nullable().optional(),
  cards: z.array(MatchingCardSchema).optional(),
  groups: z.array(GroupSortGroupPublicSchema).optional(),
  items: z.union([z.array(GroupSortItemPublicSchema), z.array(WhackItemSchema)]).optional(),
  cek_instan: z.boolean().optional(),
  settings: WhackRuntimeSettingsSchema.optional(),
  summary: AttemptSummarySchema.nullable().optional(),
})
export type GetAttemptStateData = z.infer<typeof GetAttemptStateDataSchema>
export const GetAttemptStateEnvelopeSchema = envelope(GetAttemptStateDataSchema)

// RPC-08: submit_answer (Kuis)
export const SubmitAnswerArgsSchema = z.object({
  p_token: z.string().min(1),
  p_attempt_id: z.string().uuid(),
  p_item_id: z.string().min(1),
  p_choice_id: z.string().min(1),
  p_idempotency_key: z.string().uuid(),
  p_integrity_events: IntegrityEventsBatchSchema.optional().default([]),
})
export type SubmitAnswerArgs = z.input<typeof SubmitAnswerArgsSchema>

export const SubmitAnswerDataSchema = z.object({
  is_correct: z.boolean(),
  poin: z.number().int().min(0),
  correct_choice_id: z.string().min(1),
  finished: z.boolean(),
  next: QuizQuestionPublicSchema.nullable(),
  summary: AttemptSummarySchema.nullable(),
})
export type SubmitAnswerData = z.infer<typeof SubmitAnswerDataSchema>
export const SubmitAnswerEnvelopeSchema = envelope(SubmitAnswerDataSchema)

// RPC-09: submit_attempt
export const SubmitReasonSchema = z.enum(['normal', 'auto_integrity'])
export type SubmitReason = z.infer<typeof SubmitReasonSchema>

export const SubmitAttemptArgsSchema = z.object({
  p_token: z.string().min(1),
  p_attempt_id: z.string().uuid(),
  p_payload: SubmitAttemptPayloadSchema,
  p_idempotency_key: z.string().uuid(),
  p_integrity_events: IntegrityEventsBatchSchema.optional().default([]),
  p_reason: SubmitReasonSchema.optional().default('normal'),
})
export type SubmitAttemptArgs = z.input<typeof SubmitAttemptArgsSchema>
export const SubmitAttemptEnvelopeSchema = envelope(AttemptSummarySchema)

// RPC-10: get_leaderboard (strict: tanpa nama_asli)
export const GetLeaderboardArgsSchema = z.object({
  p_session_id: z.string().uuid(),
  p_token: z.string().min(1),
})
export type GetLeaderboardArgs = z.infer<typeof GetLeaderboardArgsSchema>

export const LeaderboardEntrySchema = z
  .object({
    rank: z.number().int().positive(),
    nickname: z.string().min(1),
    best_score: z.number().int().min(0),
    best_duration_ms: z.number().int().min(0),
    is_current_player: z.boolean(),
  })
  .strict()
export type LeaderboardEntry = z.infer<typeof LeaderboardEntrySchema>

export const GetLeaderboardDataSchema = z.object({
  entries: z.array(LeaderboardEntrySchema),
})
export type GetLeaderboardData = z.infer<typeof GetLeaderboardDataSchema>
export const GetLeaderboardEnvelopeSchema = envelope(GetLeaderboardDataSchema)

// RPC-11: log_event
export const TelemetryEventNameSchema = z.enum([
  'student_landing',
  'web_vital_lcp',
  'teacher_flow_completed',
  'rpc_error',
])
export type TelemetryEventName = z.infer<typeof TelemetryEventNameSchema>

export const LogEventArgsSchema = z.object({
  p_event: TelemetryEventNameSchema,
  p_metadata: z.record(z.string(), z.unknown()).optional().default({}),
  p_code: z.string().nullable().optional().default(null),
  p_token: z.string().nullable().optional().default(null),
  p_device_id: z.string().nullable().optional().default(null),
})
export type LogEventArgs = z.input<typeof LogEventArgsSchema>

export const LogEventDataSchema = z.object({
  logged: z.boolean(),
})
export type LogEventData = z.infer<typeof LogEventDataSchema>
export const LogEventEnvelopeSchema = envelope(LogEventDataSchema)

// RPC-12: health_ping
export const HealthPingArgsSchema = z.object({}).optional()
export type HealthPingArgs = z.infer<typeof HealthPingArgsSchema>

export const HealthPingDataSchema = z.object({
  db: z.literal(true),
  now: z.string(),
  server_time: z.string(),
})
export type HealthPingData = z.infer<typeof HealthPingDataSchema>
export const HealthPingEnvelopeSchema = envelope(HealthPingDataSchema)

// RPC-13: get_integrity_detail
export const GetIntegrityDetailArgsSchema = z.object({
  p_attempt_id: z.string().uuid(),
})
export type GetIntegrityDetailArgs = z.infer<typeof GetIntegrityDetailArgsSchema>

export const IntegrityDetailEventSchema = z.object({
  jenis: IntegrityEventTypeSchema,
  kategori: IntegrityCategorySchema,
  bobot: z.number().int().min(0).max(2),
  metadata: z.record(z.string(), z.unknown()),
  occurred_at: z.string(),
})
export type IntegrityDetailEvent = z.infer<typeof IntegrityDetailEventSchema>

export const GetIntegrityDetailDataSchema = z.object({
  attempt_id: z.string().uuid().optional(),
  events: z.array(IntegrityDetailEventSchema),
})
export type GetIntegrityDetailData = z.infer<typeof GetIntegrityDetailDataSchema>
export const GetIntegrityDetailEnvelopeSchema = envelope(GetIntegrityDetailDataSchema)

// RPC-14: update_participant
export const UpdateParticipantArgsSchema = z.object({
  p_participant_id: z.string().uuid(),
  p_nama_asli: z.string().trim().min(1).max(60).nullable().optional().default(null),
  p_nickname: z.string().trim().min(2).max(20).nullable().optional().default(null),
})
export type UpdateParticipantArgs = z.input<typeof UpdateParticipantArgsSchema>

export const UpdateParticipantDataSchema = z.object({
  participant_id: z.string().uuid(),
  nama_asli: z.string(),
  nickname: z.string(),
})
export type UpdateParticipantData = z.infer<typeof UpdateParticipantDataSchema>
export const UpdateParticipantEnvelopeSchema = envelope(UpdateParticipantDataSchema)

// RPC-15: delete_session_data
export const DeleteSessionDataArgsSchema = z.object({
  p_session_id: z.string().uuid(),
})
export type DeleteSessionDataArgs = z.infer<typeof DeleteSessionDataArgsSchema>

export const DeleteSessionDataResultSchema = z.object({
  deleted_participants: z.number().int().min(0),
})
export type DeleteSessionDataResult = z.infer<typeof DeleteSessionDataResultSchema>
export const DeleteSessionDataEnvelopeSchema = envelope(DeleteSessionDataResultSchema)

// RPC-16: get_item_analysis (Should)
export const GetItemAnalysisArgsSchema = z.object({
  p_session_id: z.string().uuid(),
})
export type GetItemAnalysisArgs = z.infer<typeof GetItemAnalysisArgsSchema>

export const ItemAnalysisOptionDistSchema = z.object({
  choice_id: z.string().min(1),
  teks: z.string(),
  jumlah: z.number().int().min(0),
})

export const ItemAnalysisEntrySchema = z.object({
  item_id: z.string().min(1),
  pertanyaan: z.string(),
  persen_benar: z.number().min(0).max(100),
  distribusi_opsi: z.array(ItemAnalysisOptionDistSchema),
  rata_waktu_ms: z.number().min(0).nullable(),
})

export const GetItemAnalysisDataSchema = z.object({
  available: z.boolean(),
  items: z.array(ItemAnalysisEntrySchema),
})
export type GetItemAnalysisData = z.infer<typeof GetItemAnalysisDataSchema>
export const GetItemAnalysisEnvelopeSchema = envelope(GetItemAnalysisDataSchema)

// RPC-17: archive_attempt (Should)
export const ArchiveAttemptArgsSchema = z.object({
  p_attempt_id: z.string().uuid(),
  p_archived: z.boolean().optional().default(true),
})
export type ArchiveAttemptArgs = z.input<typeof ArchiveAttemptArgsSchema>

export const ArchiveAttemptDataSchema = z.object({
  attempt_id: z.string().uuid(),
  archived_at: z.string().nullable(),
})
export type ArchiveAttemptData = z.infer<typeof ArchiveAttemptDataSchema>
export const ArchiveAttemptEnvelopeSchema = envelope(ArchiveAttemptDataSchema)
