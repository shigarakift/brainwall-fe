import { describe, expect, it } from 'vitest'
import {
  ArchiveAttemptEnvelopeSchema,
  CreateSessionArgsSchema,
  CreateSessionEnvelopeSchema,
  DeleteSessionDataEnvelopeSchema,
  ErrorCodeSchema,
  GetAttemptStateEnvelopeSchema,
  GetIntegrityDetailEnvelopeSchema,
  GetItemAnalysisEnvelopeSchema,
  GetLeaderboardEnvelopeSchema,
  GetSessionPublicEnvelopeSchema,
  GetSessionResultsEnvelopeSchema,
  HealthPingEnvelopeSchema,
  IntegrityEventSchema,
  JoinSessionArgsSchema,
  JoinSessionEnvelopeSchema,
  LogEventArgsSchema,
  LogEventEnvelopeSchema,
  SetSessionStatusEnvelopeSchema,
  StartAttemptEnvelopeSchema,
  SubmitAnswerArgsSchema,
  SubmitAnswerEnvelopeSchema,
  SubmitAttemptArgsSchema,
  SubmitAttemptEnvelopeSchema,
  UpdateParticipantEnvelopeSchema,
} from '@/lib/rpc/contract'

const UUID_1 = '5b0f6a52-1c0d-4c1e-9d5f-2f1f0b6a7c11'
const UUID_2 = '0c8e0b0a-7a52-4d1e-b1f4-8f3a6c9d2e10'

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
      p_activity_id: UUID_1,
      p_game_type: 'quiz',
      p_pengaturan: { timer_detik: 20 },
    })
    expect(args.p_integrity_level).toBe('standar')
    expect(args.p_expires_at).toBeNull()

    const res = CreateSessionEnvelopeSchema.safeParse({
      ok: true,
      data: {
        session_id: UUID_2,
        kode: 'K7M2QX',
        join_path: '/join/K7M2QX',
      },
    })
    expect(res.success).toBe(true)

    const badRes = CreateSessionEnvelopeSchema.safeParse({
      ok: true,
      data: {
        session_id: UUID_2,
        kode: 'O01ILX',
        join_path: '/join/O01ILX',
      },
    })
    expect(badRes.success).toBe(false)
  })

  it('validates set_session_status response fixture', () => {
    const res = SetSessionStatusEnvelopeSchema.safeParse({
      ok: true,
      data: {
        session_id: UUID_2,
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

    expect(
      GetSessionPublicEnvelopeSchema.safeParse({
        ok: true,
        data: { status: 'unknown', game_type: 'quiz' },
      }).success,
    ).toBe(false)
  })

  it('validates join_session args and TECH_SPEC §4.3 response fixture', () => {
    const args = JoinSessionArgsSchema.parse({
      p_code: 'K7M2QX',
      p_nama_asli: 'Dimas Pratama',
      p_nickname: 'Dimas',
      p_device_id: UUID_1,
      p_consent: true,
    })
    expect(args.p_capabilities).toEqual([])

    const res = JoinSessionEnvelopeSchema.safeParse({
      ok: true,
      data: {
        participant_id: UUID_1,
        participant_token: 'Qk3mRandomTokenBase64UrlExample1234567890abc',
        nickname: 'Dimas #2',
        session: {
          id: UUID_2,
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

    expect(
      JoinSessionEnvelopeSchema.safeParse({
        ok: true,
        data: { participant_id: UUID_1, nickname: 'Dimas' },
      }).success,
    ).toBe(false)
  })

  it('validates log_event and health_ping fixtures', () => {
    const logArgs = LogEventArgsSchema.parse({
      p_event: 'student_landing',
      p_code: 'K7M2QX',
    })
    expect(logArgs.p_metadata).toEqual({})
    expect(LogEventEnvelopeSchema.safeParse({ ok: true, data: { logged: true } }).success).toBe(true)

    expect(
      HealthPingEnvelopeSchema.safeParse({
        ok: true,
        data: {
          db: true,
          now: '2026-12-11T13:37:17.054877+00:00',
          server_time: '2026-12-11T13:37:17Z',
        },
      }).success,
    ).toBe(true)
  })
})

describe('RPC bermain, payload 4 game, hasil, dan integritas', () => {
  it('validates IntegrityEvent allowlist klien dan batas metadata <= 256 byte', () => {
    expect(
      IntegrityEventSchema.safeParse({
        jenis: 'tab_tersembunyi',
        metadata: { durasi_ms: 4200 },
      }).success,
    ).toBe(true)

    // Event server-only ditolak dari payload klien
    expect(
      IntegrityEventSchema.safeParse({
        jenis: 'reaksi_tak_wajar',
        metadata: {},
      }).success,
    ).toBe(false)

    // Metadata > 256 byte ditolak
    expect(
      IntegrityEventSchema.safeParse({
        jenis: 'fokus_hilang_singkat',
        metadata: { catatan: 'a'.repeat(260) },
      }).success,
    ).toBe(false)
  })

  it('validates start_attempt discriminated union 4 game & menolak is_correct di Kuis', () => {
    const quizRes = StartAttemptEnvelopeSchema.safeParse({
      ok: true,
      data: {
        attempt_id: UUID_1,
        game_type: 'quiz',
        total_items: 10,
        max_score: 1500,
        current: {
          item_id: 'q1',
          pertanyaan: 'Ibu kota Jawa Barat adalah...',
          opsi: [
            { choice_id: 'c1', teks: 'Bogor' },
            { choice_id: 'c2', teks: 'Bandung' },
          ],
          gambar_url: null,
          timer_detik: 20,
        },
      },
    })
    expect(quizRes.success).toBe(true)

    // Bocor is_correct di Kuis wajib ditolak
    const leakedQuiz = StartAttemptEnvelopeSchema.safeParse({
      ok: true,
      data: {
        attempt_id: UUID_1,
        game_type: 'quiz',
        total_items: 10,
        max_score: 1500,
        current: {
          item_id: 'q1',
          pertanyaan: 'Ibu kota Jawa Barat adalah...',
          opsi: [
            { choice_id: 'c1', teks: 'Bogor', is_correct: false },
            { choice_id: 'c2', teks: 'Bandung', is_correct: true },
          ],
          gambar_url: null,
          timer_detik: 20,
        },
      },
    })
    expect(leakedQuiz.success).toBe(false)

    const matchingRes = StartAttemptEnvelopeSchema.safeParse({
      ok: true,
      data: {
        attempt_id: UUID_1,
        game_type: 'matching',
        total_items: 3,
        max_score: 300,
        cards: [
          { card_id: 'p1:L', pair_id: 'p1', side: 'left', teks: 'ID', gambar_url: null },
          { card_id: 'p1:R', pair_id: 'p1', side: 'right', teks: 'Jakarta', gambar_url: null },
          { card_id: 'p2:L', pair_id: 'p2', side: 'left', teks: 'JP', gambar_url: null },
          { card_id: 'p2:R', pair_id: 'p2', side: 'right', teks: 'Tokyo', gambar_url: null },
          { card_id: 'p3:L', pair_id: 'p3', side: 'left', teks: 'MY', gambar_url: null },
          { card_id: 'p3:R', pair_id: 'p3', side: 'right', teks: 'Kuala Lumpur', gambar_url: null },
        ],
      },
    })
    expect(matchingRes.success).toBe(true)

    const groupsortRes = StartAttemptEnvelopeSchema.safeParse({
      ok: true,
      data: {
        attempt_id: UUID_1,
        game_type: 'groupsort',
        total_items: 4,
        max_score: 400,
        groups: [
          { group_id: 'g1', nama_grup: 'Buah' },
          { group_id: 'g2', nama_grup: 'Sayur' },
        ],
        items: [
          { item_id: 'i1', teks: 'Apel' },
          { item_id: 'i2', teks: 'Jeruk' },
          { item_id: 'i3', teks: 'Bayam' },
          { item_id: 'i4', teks: 'Wortel' },
        ],
      },
    })
    expect(groupsortRes.success).toBe(true)

    const whackRes = StartAttemptEnvelopeSchema.safeParse({
      ok: true,
      data: {
        attempt_id: UUID_1,
        game_type: 'whackamole',
        total_items: 2,
        max_score: 200,
        settings: {
          jumlah_nyawa: 3,
          ronde_detik: 60,
          mole_ms: 1500,
          spawn_ms: 900,
        },
        items: [
          {
            item_id: 'q1',
            pertanyaan: '2 + 2 = ?',
            opsi: [
              { choice_id: 'c1', teks: '4', is_correct: true },
              { choice_id: 'c2', teks: '5', is_correct: false },
            ],
          },
          {
            item_id: 'q2',
            pertanyaan: '3 + 3 = ?',
            opsi: [
              { choice_id: 'c1', teks: '6', is_correct: true },
              { choice_id: 'c2', teks: '7', is_correct: false },
            ],
          },
        ],
      },
    })
    expect(whackRes.success).toBe(true)
  })

  it('validates submit_answer, submit_attempt (whack/matching/groupsort), dan get_attempt_state', () => {
    const ansArgs = SubmitAnswerArgsSchema.parse({
      p_token: 'tok',
      p_attempt_id: UUID_1,
      p_item_id: 'q5',
      p_choice_id: 'c2',
      p_idempotency_key: UUID_2,
    })
    expect(ansArgs.p_integrity_events).toEqual([])

    const ansRes = SubmitAnswerEnvelopeSchema.safeParse({
      ok: true,
      data: {
        is_correct: true,
        poin: 125,
        correct_choice_id: 'c2',
        finished: false,
        next: {
          item_id: 'q6',
          pertanyaan: 'Ibu kota Jawa Barat adalah ...',
          opsi: [
            { choice_id: 'c1', teks: 'Bogor' },
            { choice_id: 'c2', teks: 'Bandung' },
          ],
          gambar_url: null,
          timer_detik: 20,
        },
        summary: null,
      },
    })
    expect(ansRes.success).toBe(true)

    const whackSubmitArgs = SubmitAttemptArgsSchema.safeParse({
      p_token: 'tok',
      p_attempt_id: UUID_1,
      p_idempotency_key: UUID_2,
      p_payload: {
        taps: [{ item_id: 'q1', choice_id: 'c1', spawn_t: 1000, hit_t: 1450 }],
        client_duration_ms: 15000,
        frame_sample: { p95_ms: 16.7, frames: 900 },
      },
      p_integrity_events: [{ jenis: 'grace_warning_shown' }],
      p_reason: 'normal',
    })
    expect(whackSubmitArgs.success).toBe(true)

    const badTap = SubmitAttemptArgsSchema.safeParse({
      p_token: 'tok',
      p_attempt_id: UUID_1,
      p_idempotency_key: UUID_2,
      p_payload: {
        taps: [{ item_id: 'q1', choice_id: 'c1', spawn_t: 1500, hit_t: 1200 }],
        client_duration_ms: 5000,
      },
    })
    expect(badTap.success).toBe(false)

    expect(
      SubmitAttemptEnvelopeSchema.safeParse({
        ok: true,
        data: {
          attempt_id: UUID_1,
          status: 'submitted',
          skor_mentah: 570,
          max_score: 600,
          score_percent: 95,
          accuracy_percent: 100,
          duration_ms: 25000,
          verification_level: 'verified_partial',
        },
      }).success,
    ).toBe(true)

    expect(
      GetAttemptStateEnvelopeSchema.safeParse({
        ok: true,
        data: {
          attempt_id: UUID_1,
          game_type: 'quiz',
          status: 'in_progress',
          answered_count: 4,
          total_items: 10,
        },
      }).success,
    ).toBe(true)
  })

  it('validates get_leaderboard dan menolak field nama_asli', () => {
    const validLeaderboard = GetLeaderboardEnvelopeSchema.safeParse({
      ok: true,
      data: {
        entries: [
          {
            rank: 1,
            nickname: 'Dimas #2',
            best_score: 800,
            best_duration_ms: 38000,
            is_current_player: true,
          },
        ],
      },
    })
    expect(validLeaderboard.success).toBe(true)

    const leakedLeaderboard = GetLeaderboardEnvelopeSchema.safeParse({
      ok: true,
      data: {
        entries: [
          {
            rank: 1,
            nickname: 'Dimas',
            nama_asli: 'Dimas Pratama',
            best_score: 800,
            best_duration_ms: 38000,
            is_current_player: true,
          },
        ],
      },
    })
    expect(leakedLeaderboard.success).toBe(false)
  })

  it('validates get_session_results dan RPC-13 s/d RPC-17', () => {
    expect(
      GetSessionResultsEnvelopeSchema.safeParse({
        ok: true,
        data: {
          session: {
            kode: 'K7M2QX',
            game_type: 'quiz',
            status: 'open',
            integrity_level: 'standar',
          },
          rows: [
            {
              participant_id: UUID_1,
              attempt_id: UUID_2,
              nama_asli: 'Dimas Pratama',
              nickname: 'Dimas',
              skor_mentah: 800,
              max_score: 1000,
              score_percent: 80,
              accuracy_percent: 80,
              duration_ms: 45000,
              verification_level: 'verified_full',
              penalty_weight_total: 1,
              status: 'submitted',
              finished_at: '2026-12-11T13:40:00Z',
              capability_flags: ['no_fullscreen'],
              perlu_ditinjau: false,
            },
          ],
        },
      }).success,
    ).toBe(true)

    expect(
      GetIntegrityDetailEnvelopeSchema.safeParse({
        ok: true,
        data: {
          attempt_id: UUID_2,
          events: [
            {
              jenis: 'reaksi_tak_wajar',
              kategori: 'keras',
              bobot: 2,
              metadata: { cepat_count: 3 },
              occurred_at: '2026-12-11T13:39:00Z',
            },
          ],
        },
      }).success,
    ).toBe(true)

    expect(
      UpdateParticipantEnvelopeSchema.safeParse({
        ok: true,
        data: {
          participant_id: UUID_1,
          nama_asli: 'Dimas Pratama',
          nickname: 'Dimas',
        },
      }).success,
    ).toBe(true)

    expect(
      DeleteSessionDataEnvelopeSchema.safeParse({
        ok: true,
        data: { deleted_participants: 32 },
      }).success,
    ).toBe(true)

    expect(
      GetItemAnalysisEnvelopeSchema.safeParse({
        ok: true,
        data: {
          available: true,
          items: [
            {
              item_id: 'q1',
              pertanyaan: '2 + 2 = ?',
              persen_benar: 65.5,
              distribusi_opsi: [
                { choice_id: 'c1', teks: '4', jumlah: 20 },
                { choice_id: 'c2', teks: '5', jumlah: 10 },
              ],
              rata_waktu_ms: 4200,
            },
          ],
        },
      }).success,
    ).toBe(true)

    expect(
      ArchiveAttemptEnvelopeSchema.safeParse({
        ok: true,
        data: { attempt_id: UUID_2, archived_at: '2026-12-11T13:45:00Z' },
      }).success,
    ).toBe(true)
  })
})
