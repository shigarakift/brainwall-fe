import { HttpResponse, http } from 'msw'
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
  MOCK_START_ATTEMPT_QUIZ_OK,
  MOCK_SUBMIT_ANSWER_FINAL_OK,
  MOCK_SUBMIT_ANSWER_NEXT_OK,
  MOCK_SUBMIT_ATTEMPT_OK,
} from '@/mocks/fixtures'

async function readJsonBody(request: Request): Promise<Record<string, unknown>> {
  try {
    const parsed: unknown = await request.json()
    return typeof parsed === 'object' && parsed !== null
      ? (parsed as Record<string, unknown>)
      : {}
  } catch {
    return {}
  }
}

export const handlers = [
  http.post('*/rest/v1/rpc/:rpcName', async ({ params, request }) => {
    const rpcName = String(params.rpcName ?? '')
    const body = await readJsonBody(request)

    switch (rpcName) {
      case 'health_ping':
        return HttpResponse.json(MOCK_HEALTH_PING_OK)

      case 'log_event':
        return HttpResponse.json(MOCK_LOG_EVENT_OK)

      case 'create_session':
        return HttpResponse.json(MOCK_CREATE_SESSION_OK)

      case 'set_session_status': {
        const status = body.p_status
        if (status === 'open' || status === 'closed' || status === 'ended') {
          return HttpResponse.json({
            ok: true,
            data: {
              ...MOCK_SET_SESSION_STATUS_OK.data,
              status,
            },
          })
        }
        return HttpResponse.json(MOCK_SET_SESSION_STATUS_OK)
      }

      case 'get_session_public': {
        const code = String(body.p_code ?? '').trim().toUpperCase()
        if (code === 'NOFILE') {
          return HttpResponse.json(MOCK_ERRORS.SESSION_NOT_FOUND)
        }
        if (code === 'CLOSED') {
          return HttpResponse.json({
            ok: true,
            data: { ...MOCK_GET_SESSION_PUBLIC_OK.data, status: 'closed' },
          })
        }
        if (code === 'ENDED9') {
          return HttpResponse.json({
            ok: true,
            data: { ...MOCK_GET_SESSION_PUBLIC_OK.data, status: 'ended' },
          })
        }
        return HttpResponse.json(MOCK_GET_SESSION_PUBLIC_OK)
      }

      case 'join_session': {
        const code = String(body.p_code ?? '').trim().toUpperCase()
        const nickname = String(body.p_nickname ?? '').trim().toLowerCase()
        if (code === 'CLOSED') {
          return HttpResponse.json(MOCK_ERRORS.SESSION_CLOSED)
        }
        if (code === 'ENDED9') {
          return HttpResponse.json(MOCK_ERRORS.SESSION_ENDED)
        }
        if (code === 'NOFILE') {
          return HttpResponse.json(MOCK_ERRORS.SESSION_NOT_FOUND)
        }
        if (nickname.includes('kasar') || nickname.includes('anjing')) {
          return HttpResponse.json(MOCK_ERRORS.PROFANITY_DETECTED)
        }
        if (nickname.length < 2) {
          return HttpResponse.json(MOCK_ERRORS.VALIDATION_ERROR)
        }
        return HttpResponse.json(MOCK_JOIN_SESSION_OK)
      }

      case 'start_attempt':
        return HttpResponse.json(MOCK_START_ATTEMPT_QUIZ_OK)

      case 'get_attempt_state':
        return HttpResponse.json(MOCK_GET_ATTEMPT_STATE_OK)

      case 'submit_answer': {
        const itemId = String(body.p_item_id ?? '')
        if (itemId === 'q2') {
          return HttpResponse.json(MOCK_SUBMIT_ANSWER_FINAL_OK)
        }
        return HttpResponse.json(MOCK_SUBMIT_ANSWER_NEXT_OK)
      }

      case 'submit_attempt':
        return HttpResponse.json(MOCK_SUBMIT_ATTEMPT_OK)

      case 'get_leaderboard':
        return HttpResponse.json(MOCK_GET_LEADERBOARD_OK)

      case 'get_session_results':
        return HttpResponse.json(MOCK_GET_SESSION_RESULTS_OK)

      default:
        return HttpResponse.json(
          {
            ok: false,
            error_code: 'INTERNAL_ERROR',
            message_id: `Mock handler untuk RPC "${rpcName}" belum tersedia.`,
          },
          { status: 404 },
        )
    }
  }),
]
