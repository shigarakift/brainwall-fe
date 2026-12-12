import { describe, expect, it } from 'vitest'
import {
  CreateSessionArgsSchema,
  CreateSessionEnvelopeSchema,
  ErrorCodeSchema,
  GetSessionPublicEnvelopeSchema,
  HealthPingEnvelopeSchema,
  JoinSessionArgsSchema,
  JoinSessionEnvelopeSchema,
  LogEventArgsSchema,
  LogEventEnvelopeSchema,
  SetSessionStatusEnvelopeSchema,
} from '@/lib/rpc/contract'

describe('RPC contract envelope & error codes', () => {
  it('menerima seluruh 18 kode error standar termasuk INTERNAL_ERROR dan NETWORK_ERROR', () => {
    const codes = [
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
    ]

    for (const code of codes) {
      expect(ErrorCodeSchema.safeParse(code).success).toBe(true)
    }
    expect(ErrorCodeSchema.safeParse('UNKNOWN_CODE').success).toBe(false)
  })

  it('menerima envelope gagal dengan details.fields', () => {
    const errRes = JoinSessionEnvelopeSchema.safeParse({
      ok: false,
      error_code: 'VALIDATION_ERROR',
      message_id: 'Data tidak valid',
      details: {
        fields: [{ field: 'nickname', message: 'Minimal 2 karakter' }],
      },
    })

    expect(errRes.success).toBe(true)
  })
})

describe('RPC guru & join schemas', () => {
  it('validates create_session args and response fixture', () => {
    const args = CreateSessionArgsSchema.parse({
      p_activity_id: '5b0f6a52-1c0d-4c1e-9d5f-2f1f0b6a7c11',
      p_game_type: 'quiz',
      p_pengaturan: { timer_detik: 20 },
    })
    expect(args.p_integrity_level).toBe('standar')
    expect(args.p_expires_at).toBeNull()

    const res = CreateSessionEnvelopeSchema.safeParse({
      ok: true,
      data: {
        session_id: '0c8e0b0a-7a52-4d1e-b1f4-8f3a6c9d2e10',
        kode: 'K7M2QX',
        join_path: '/join/K7M2QX',
      },
    })
    expect(res.success).toBe(true)

    const badRes = CreateSessionEnvelopeSchema.safeParse({
      ok: true,
      data: {
        session_id: '0c8e0b0a-7a52-4d1e-b1f4-8f3a6c9d2e10',
        kode: 'O01ILX', // mengandung karakter terlarang O/0/1/I/L
        join_path: '/join/O01ILX',
      },
    })
    expect(badRes.success).toBe(false)
  })

  it('validates set_session_status response fixture', () => {
    const res = SetSessionStatusEnvelopeSchema.safeParse({
      ok: true,
      data: {
        session_id: '0c8e0b0a-7a52-4d1e-b1f4-8f3a6c9d2e10',
        status: 'closed',
        closed_at: '2026-12-11T13:37:17Z',
        ended_at: null,
        finalized_attempts: 0,
      },
    })
    expect(res.success).toBe(true)
  })

  it('validates get_session_public live response fixture', () => {
    const res = GetSessionPublicEnvelopeSchema.safeParse({
      ok: true,
      data: {
        status: 'ended',
        game_type: 'quiz',
        integrity_level: 'standar',
        wajib_nama_asli: true,
        pengaturan_publik: {
          timer_detik: null,
          izinkan_main_ulang: false,
        },
      },
    })
    expect(res.success).toBe(true)

    const badRes = GetSessionPublicEnvelopeSchema.safeParse({
      ok: true,
      data: {
        status: 'unknown',
        game_type: 'quiz',
      },
    })
    expect(badRes.success).toBe(false)
  })

  it('validates join_session args and TECH_SPEC §4.3 response fixture', () => {
    const args = JoinSessionArgsSchema.parse({
      p_code: 'K7M2QX',
      p_nama_asli: 'Dimas Pratama',
      p_nickname: 'Dimas',
      p_device_id: '5b0f6a52-1c0d-4c1e-9d5f-2f1f0b6a7c11',
      p_consent: true,
    })
    expect(args.p_capabilities).toEqual([])

    const res = JoinSessionEnvelopeSchema.safeParse({
      ok: true,
      data: {
        participant_id: '5b0f6a52-1c0d-4c1e-9d5f-2f1f0b6a7c11',
        participant_token: 'Qk3mRandomTokenBase64UrlExample1234567890abc',
        nickname: 'Dimas #2',
        session: {
          id: '0c8e0b0a-7a52-4d1e-b1f4-8f3a6c9d2e10',
          kode: 'K7M2QX',
          game_type: 'quiz',
          integrity_level: 'standar',
          pengaturan_publik: {
            timer_detik: 20,
            izinkan_main_ulang: false,
          },
        },
      },
    })
    expect(res.success).toBe(true)

    const missingToken = JoinSessionEnvelopeSchema.safeParse({
      ok: true,
      data: {
        participant_id: '5b0f6a52-1c0d-4c1e-9d5f-2f1f0b6a7c11',
        nickname: 'Dimas',
      },
    })
    expect(missingToken.success).toBe(false)
  })

  it('validates log_event and health_ping fixtures', () => {
    const logArgs = LogEventArgsSchema.parse({
      p_event: 'student_landing',
      p_code: 'K7M2QX',
    })
    expect(logArgs.p_metadata).toEqual({})

    expect(LogEventEnvelopeSchema.safeParse({ ok: true, data: { logged: true } }).success).toBe(true)

    const pingRes = HealthPingEnvelopeSchema.safeParse({
      ok: true,
      data: {
        db: true,
        now: '2026-12-11T13:37:17.054877+00:00',
        server_time: '2026-12-11T13:37:17Z',
      },
    })
    expect(pingRes.success).toBe(true)
  })
})
