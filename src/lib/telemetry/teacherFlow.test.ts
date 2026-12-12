import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  clearTeacherFlowTimer,
  completeTeacherFlow,
  readTeacherFlowTimer,
  startTeacherFlowTimer,
} from './teacherFlow'

afterEach(() => {
  vi.restoreAllMocks()
  window.sessionStorage.clear()
})

describe('telemetry/teacherFlow (TASK-119)', () => {
  it('menyimpan waktu mulai, menghitung elapsed_ms, mengirim teacher_flow_completed, dan menghapus kunci', async () => {
    const sendEvent = vi.fn(async () => true)

    startTeacherFlowTimer('act-123', () => 10_000)
    expect(readTeacherFlowTimer('act-123')).toBe(10_000)

    const sent = await completeTeacherFlow({
      flowKey: 'act-123',
      viaImport: true,
      itemCount: 8,
      now: () => 25_450,
      sendEvent,
    })

    expect(sent).toBe(true)
    expect(readTeacherFlowTimer('act-123')).toBeNull()
    expect(sendEvent).toHaveBeenCalledTimes(1)
    expect(sendEvent).toHaveBeenCalledWith('teacher_flow_completed', {
      elapsed_ms: 15_450,
      via_import: true,
      item_count: 8,
    })
  })

  it('tidak melempar error bila stopwatch tidak ada atau telemetri gagal', async () => {
    const missing = await completeTeacherFlow({
      flowKey: 'missing',
      viaImport: false,
      itemCount: 3,
    })
    expect(missing).toBe(false)

    startTeacherFlowTimer('act-err', () => 5000)
    const failingSend = vi.fn().mockRejectedValue(new Error('network error'))

    const ok = await completeTeacherFlow({
      flowKey: 'act-err',
      viaImport: false,
      itemCount: 5,
      now: () => 8000,
      sendEvent: failingSend,
    })

    expect(ok).toBe(true)
    expect(readTeacherFlowTimer('act-err')).toBeNull()

    startTeacherFlowTimer('act-clear', () => 1000)
    clearTeacherFlowTimer('act-clear')
    expect(readTeacherFlowTimer('act-clear')).toBeNull()
  })
})
