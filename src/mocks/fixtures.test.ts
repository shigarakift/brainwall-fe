import { describe, expect, it } from 'vitest'
import {
  CreateSessionEnvelopeSchema,
  GetAttemptStateEnvelopeSchema,
  GetLeaderboardEnvelopeSchema,
  GetSessionPublicEnvelopeSchema,
  GetSessionResultsEnvelopeSchema,
  HealthPingEnvelopeSchema,
  JoinSessionEnvelopeSchema,
  LogEventEnvelopeSchema,
  SetSessionStatusEnvelopeSchema,
  StartAttemptEnvelopeSchema,
  SubmitAnswerEnvelopeSchema,
  SubmitAttemptEnvelopeSchema,
} from '@/lib/rpc/contract'
import {
  MOCK_CREATE_SESSION_OK,
  MOCK_ERRORS,
  MOCK_GET_ATTEMPT_STATE_OK,
  MOCK_GET_LEADERBOARD_OK,
  MOCK_GET_SESSION_PUBLIC_OK,
  MOCK_GET_SESSION_RESULTS_OK,
  MOCK_HEALTH_PING_OK,
  MOCK_JOIN_SESSION_OK,
  MOCK_LOG_EVENT_OK,
  MOCK_SET_SESSION_STATUS_OK,
  MOCK_START_ATTEMPT_GROUPSORT_OK,
  MOCK_START_ATTEMPT_MATCHING_OK,
  MOCK_START_ATTEMPT_QUIZ_OK,
  MOCK_START_ATTEMPT_WHACK_OK,
  MOCK_SUBMIT_ANSWER_FINAL_OK,
  MOCK_SUBMIT_ANSWER_NEXT_OK,
  MOCK_SUBMIT_ATTEMPT_OK,
} from '@/mocks/fixtures'

describe('MSW RPC fixtures vs Zod contract', () => {
  it('seluruh fixture sukses lolos validasi envelope contract.ts', () => {
    expect(HealthPingEnvelopeSchema.safeParse(MOCK_HEALTH_PING_OK).success).toBe(true)
    expect(LogEventEnvelopeSchema.safeParse(MOCK_LOG_EVENT_OK).success).toBe(true)
    expect(CreateSessionEnvelopeSchema.safeParse(MOCK_CREATE_SESSION_OK).success).toBe(true)
    expect(SetSessionStatusEnvelopeSchema.safeParse(MOCK_SET_SESSION_STATUS_OK).success).toBe(true)
    expect(GetSessionPublicEnvelopeSchema.safeParse(MOCK_GET_SESSION_PUBLIC_OK).success).toBe(true)
    expect(JoinSessionEnvelopeSchema.safeParse(MOCK_JOIN_SESSION_OK).success).toBe(true)

    expect(StartAttemptEnvelopeSchema.safeParse(MOCK_START_ATTEMPT_QUIZ_OK).success).toBe(true)
    expect(StartAttemptEnvelopeSchema.safeParse(MOCK_START_ATTEMPT_MATCHING_OK).success).toBe(true)
    expect(StartAttemptEnvelopeSchema.safeParse(MOCK_START_ATTEMPT_GROUPSORT_OK).success).toBe(true)
    expect(StartAttemptEnvelopeSchema.safeParse(MOCK_START_ATTEMPT_WHACK_OK).success).toBe(true)

    expect(GetAttemptStateEnvelopeSchema.safeParse(MOCK_GET_ATTEMPT_STATE_OK).success).toBe(true)
    expect(SubmitAnswerEnvelopeSchema.safeParse(MOCK_SUBMIT_ANSWER_NEXT_OK).success).toBe(true)
    expect(SubmitAnswerEnvelopeSchema.safeParse(MOCK_SUBMIT_ANSWER_FINAL_OK).success).toBe(true)
    expect(SubmitAttemptEnvelopeSchema.safeParse(MOCK_SUBMIT_ATTEMPT_OK).success).toBe(true)
    expect(GetLeaderboardEnvelopeSchema.safeParse(MOCK_GET_LEADERBOARD_OK).success).toBe(true)
    expect(GetSessionResultsEnvelopeSchema.safeParse(MOCK_GET_SESSION_RESULTS_OK).success).toBe(true)
  })

  it('seluruh fixture error lolos validasi envelope contract.ts', () => {
    expect(GetSessionPublicEnvelopeSchema.safeParse(MOCK_ERRORS.SESSION_NOT_FOUND).success).toBe(true)
    expect(JoinSessionEnvelopeSchema.safeParse(MOCK_ERRORS.SESSION_CLOSED).success).toBe(true)
    expect(JoinSessionEnvelopeSchema.safeParse(MOCK_ERRORS.SESSION_ENDED).success).toBe(true)
    expect(JoinSessionEnvelopeSchema.safeParse(MOCK_ERRORS.PROFANITY_DETECTED).success).toBe(true)
    expect(JoinSessionEnvelopeSchema.safeParse(MOCK_ERRORS.VALIDATION_ERROR).success).toBe(true)
  })
})
