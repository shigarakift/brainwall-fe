import type {
  AttemptSummary,
  CreateSessionData,
  GetAttemptStateData,
  GetLeaderboardData,
  GetSessionPublicData,
  GetSessionResultsData,
  HealthPingData,
  JoinSessionData,
  LogEventData,
  RpcEnvelope,
  SetSessionStatusData,
  StartAttemptData,
  SubmitAnswerData,
} from '@/lib/rpc/contract'

type RpcSuccessEnvelope<T> = Extract<RpcEnvelope<T>, { ok: true }>

const MOCK_SESSION_ID = '0c8e0b0a-7a52-4d1e-b1f4-8f3a6c9d2e10'
const MOCK_PARTICIPANT_ID = '5b0f6a52-1c0d-4c1e-9d5f-2f1f0b6a7c11'
const MOCK_ATTEMPT_ID = '7a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d'

export const MOCK_HEALTH_PING_OK: RpcSuccessEnvelope<HealthPingData> = {
  ok: true,
  data: {
    db: true,
    now: '2026-12-12T00:00:00.000Z',
    server_time: '2026-12-12T00:00:00Z',
  },
}

export const MOCK_LOG_EVENT_OK: RpcSuccessEnvelope<LogEventData> = {
  ok: true,
  data: { logged: true },
}

export const MOCK_CREATE_SESSION_OK: RpcSuccessEnvelope<CreateSessionData> = {
  ok: true,
  data: {
    session_id: MOCK_SESSION_ID,
    kode: 'K7M2QX',
    join_path: '/join/K7M2QX',
  },
}

export const MOCK_SET_SESSION_STATUS_OK: RpcSuccessEnvelope<SetSessionStatusData> = {
  ok: true,
  data: {
    session_id: MOCK_SESSION_ID,
    status: 'closed',
    closed_at: '2026-12-12T00:10:00Z',
    ended_at: null,
    finalized_attempts: 0,
  },
}

export const MOCK_GET_SESSION_PUBLIC_OK: RpcSuccessEnvelope<GetSessionPublicData> = {
  ok: true,
  data: {
    status: 'open',
    game_type: 'quiz',
    integrity_level: 'standar',
    wajib_nama_asli: true,
    pengaturan_publik: {
      timer_detik: 20,
      izinkan_main_ulang: false,
    },
  },
}

export const MOCK_JOIN_SESSION_OK: RpcEnvelope<JoinSessionData> = {
  ok: true,
  data: {
    participant_id: MOCK_PARTICIPANT_ID,
    participant_token: 'mock-participant-token-32bytes-base64url',
    nickname: 'Dimas #2',
    session: {
      id: MOCK_SESSION_ID,
      kode: 'K7M2QX',
      game_type: 'quiz',
      integrity_level: 'standar',
      pengaturan_publik: {
        timer_detik: 20,
        izinkan_main_ulang: false,
      },
    },
  },
}

export const MOCK_START_ATTEMPT_QUIZ_OK: RpcEnvelope<StartAttemptData> = {
  ok: true,
  data: {
    attempt_id: MOCK_ATTEMPT_ID,
    game_type: 'quiz',
    total_items: 2,
    max_score: 300,
    current: {
      item_id: 'q1',
      pertanyaan: 'Ibu kota Provinsi Jawa Barat adalah...',
      opsi: [
        { choice_id: 'c1', teks: 'Bogor' },
        { choice_id: 'c2', teks: 'Bandung' },
        { choice_id: 'c3', teks: 'Cirebon' },
        { choice_id: 'c4', teks: 'Bekasi' },
      ],
      gambar_url: null,
      timer_detik: 20,
    },
  },
}

export const MOCK_START_ATTEMPT_MATCHING_OK: RpcEnvelope<StartAttemptData> = {
  ok: true,
  data: {
    attempt_id: MOCK_ATTEMPT_ID,
    game_type: 'matching',
    total_items: 3,
    max_score: 300,
    cards: [
      { card_id: 'p1:L', pair_id: 'p1', side: 'left', teks: 'Indonesia', gambar_url: null },
      { card_id: 'p1:R', pair_id: 'p1', side: 'right', teks: 'Jakarta', gambar_url: null },
      { card_id: 'p2:L', pair_id: 'p2', side: 'left', teks: 'Jepang', gambar_url: null },
      { card_id: 'p2:R', pair_id: 'p2', side: 'right', teks: 'Tokyo', gambar_url: null },
      { card_id: 'p3:L', pair_id: 'p3', side: 'left', teks: 'Malaysia', gambar_url: null },
      { card_id: 'p3:R', pair_id: 'p3', side: 'right', teks: 'Kuala Lumpur', gambar_url: null },
    ],
  },
}

export const MOCK_START_ATTEMPT_GROUPSORT_OK: RpcEnvelope<StartAttemptData> = {
  ok: true,
  data: {
    attempt_id: MOCK_ATTEMPT_ID,
    game_type: 'groupsort',
    total_items: 4,
    max_score: 400,
    cek_instan: false,
    groups: [
      { group_id: 'g1', nama_grup: 'Karnivora' },
      { group_id: 'g2', nama_grup: 'Herbivora' },
    ],
    items: [
      { item_id: 'i1', teks: 'Harimau' },
      { item_id: 'i2', teks: 'Elang' },
      { item_id: 'i3', teks: 'Sapi' },
      { item_id: 'i4', teks: 'Kelinci' },
    ],
  },
}

export const MOCK_START_ATTEMPT_WHACK_OK: RpcEnvelope<StartAttemptData> = {
  ok: true,
  data: {
    attempt_id: MOCK_ATTEMPT_ID,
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
        pertanyaan: 'Hasil dari 6 x 7 adalah...',
        opsi: [
          { choice_id: 'c1', teks: '42', is_correct: true },
          { choice_id: 'c2', teks: '36', is_correct: false },
          { choice_id: 'c3', teks: '48', is_correct: false },
        ],
      },
      {
        item_id: 'q2',
        pertanyaan: 'Planet terdekat dari Matahari adalah...',
        opsi: [
          { choice_id: 'c1', teks: 'Merkurius', is_correct: true },
          { choice_id: 'c2', teks: 'Venus', is_correct: false },
          { choice_id: 'c3', teks: 'Mars', is_correct: false },
        ],
      },
    ],
  },
}

export const MOCK_GET_ATTEMPT_STATE_OK: RpcEnvelope<GetAttemptStateData> = {
  ok: true,
  data: {
    attempt_id: MOCK_ATTEMPT_ID,
    game_type: 'quiz',
    status: 'in_progress',
    answered_count: 1,
    total_items: 2,
    max_score: 300,
    current: {
      item_id: 'q2',
      pertanyaan: 'Gunung tertinggi di Pulau Jawa adalah...',
      opsi: [
        { choice_id: 'c1', teks: 'Merapi' },
        { choice_id: 'c2', teks: 'Semeru' },
      ],
      gambar_url: null,
      timer_detik: 20,
    },
    summary: null,
  },
}

export const MOCK_SUBMIT_ANSWER_NEXT_OK: RpcEnvelope<SubmitAnswerData> = {
  ok: true,
  data: {
    is_correct: true,
    poin: 125,
    correct_choice_id: 'c2',
    finished: false,
    next: {
      item_id: 'q2',
      pertanyaan: 'Gunung tertinggi di Pulau Jawa adalah...',
      opsi: [
        { choice_id: 'c1', teks: 'Merapi' },
        { choice_id: 'c2', teks: 'Semeru' },
      ],
      gambar_url: null,
      timer_detik: 20,
    },
    summary: null,
  },
}

export const MOCK_SUBMIT_ANSWER_FINAL_OK: RpcEnvelope<SubmitAnswerData> = {
  ok: true,
  data: {
    is_correct: true,
    poin: 130,
    correct_choice_id: 'c2',
    finished: true,
    next: null,
    summary: {
      attempt_id: MOCK_ATTEMPT_ID,
      status: 'submitted',
      skor_mentah: 255,
      max_score: 300,
      score_percent: 85,
      accuracy_percent: 100,
      duration_ms: 24500,
      verification_level: 'verified_full',
    },
  },
}

export const MOCK_SUBMIT_ATTEMPT_OK: RpcEnvelope<AttemptSummary> = {
  ok: true,
  data: {
    attempt_id: MOCK_ATTEMPT_ID,
    status: 'submitted',
    skor_mentah: 570,
    max_score: 600,
    score_percent: 95,
    accuracy_percent: 100,
    duration_ms: 25000,
    verification_level: 'verified_partial',
  },
}

export const MOCK_GET_LEADERBOARD_OK: RpcEnvelope<GetLeaderboardData> = {
  ok: true,
  data: {
    entries: [
      {
        rank: 1,
        nickname: 'Siti',
        best_score: 280,
        best_duration_ms: 19500,
        is_current_player: false,
      },
      {
        rank: 2,
        nickname: 'Dimas #2',
        best_score: 255,
        best_duration_ms: 24500,
        is_current_player: true,
      },
    ],
  },
}

export const MOCK_GET_SESSION_RESULTS_OK: RpcEnvelope<GetSessionResultsData> = {
  ok: true,
  data: {
    session: {
      id: MOCK_SESSION_ID,
      kode: 'K7M2QX',
      game_type: 'quiz',
      status: 'open',
      integrity_level: 'standar',
      opened_at: '2026-12-12T00:00:00Z',
      participant_count: 2,
    },
    rows: [
      {
        participant_id: MOCK_PARTICIPANT_ID,
        attempt_id: MOCK_ATTEMPT_ID,
        nama_asli: 'Dimas Pratama',
        nickname: 'Dimas #2',
        skor_mentah: 255,
        max_score: 300,
        score_percent: 85,
        accuracy_percent: 100,
        duration_ms: 24500,
        verification_level: 'verified_full',
        penalty_weight_total: 0,
        status: 'submitted',
        finished_at: '2026-12-12T00:05:00Z',
        capability_flags: [],
        perlu_ditinjau: false,
      },
    ],
  },
}

export const MOCK_ERRORS = {
  SESSION_NOT_FOUND: {
    ok: false as const,
    error_code: 'SESSION_NOT_FOUND' as const,
    message_id: 'Kode sesi tidak ditemukan. Periksa kembali kode dari gurumu.',
  },
  SESSION_CLOSED: {
    ok: false as const,
    error_code: 'SESSION_CLOSED' as const,
    message_id: 'Sesi ini sudah ditutup untuk peserta baru.',
  },
  SESSION_ENDED: {
    ok: false as const,
    error_code: 'SESSION_ENDED' as const,
    message_id: 'Sesi sudah berakhir.',
  },
  PROFANITY_DETECTED: {
    ok: false as const,
    error_code: 'PROFANITY_DETECTED' as const,
    message_id: 'Nama atau panggilan mengandung kata yang tidak diizinkan.',
    details: {
      fields: [
        {
          field: 'nickname',
          message: 'Gunakan nama panggilan yang sopan.',
        },
      ],
    },
  },
  VALIDATION_ERROR: {
    ok: false as const,
    error_code: 'VALIDATION_ERROR' as const,
    message_id: 'Data yang dikirim belum sesuai. Periksa kembali isianmu.',
    details: {
      fields: [{ field: 'nickname', message: 'Minimal 2 karakter.' }],
    },
  },
}
