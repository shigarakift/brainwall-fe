import { z } from 'zod'
import { SessionSettingsPatchSchema, TimerDetikSchema } from '@/lib/schemas/settings'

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
