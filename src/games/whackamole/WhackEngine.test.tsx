import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_SESSION_SETTINGS } from '@/lib/schemas/settings'
import { FrameSampler, percentile } from './frameSampler'
import WhackEngine from './WhackEngine'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('FrameSampler & WhackEngine (TASK-144)', () => {
  it('menghitung P95 interval frame dan mengabaikan delta >= 500 ms', () => {
    expect(percentile([10, 12, 14, 16, 18, 20], 0.95)).toBe(18)

    const sampler = new FrameSampler()
    sampler.recordTimestamp(1000)
    sampler.recordTimestamp(1016)
    sampler.recordTimestamp(1032)
    sampler.recordTimestamp(1052)
    sampler.recordTimestamp(1800) // Diabaikan (> 500 ms)

    const sample = sampler.getSample()
    expect(sample.frames).toBe(3)
    expect(sample.p95_ms).toBe(16)
  })

  it('mengirim payload taps, client_duration_ms, dan frame_sample lalu memanggil onFinish', async () => {
    vi.useFakeTimers()

    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) =>
      window.setTimeout(() => cb(performance.now()), 16),
    )
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation((id) => {
      window.clearTimeout(id)
    })

    const submit = vi.fn().mockResolvedValue({
      ok: true,
      data: {
        attempt_id: 'att-whack-1',
        status: 'submitted',
        skor_mentah: 100,
        max_score: 200,
        score_percent: 50,
        accuracy_percent: 100,
        duration_ms: 4000,
        verification_level: 'verified_full',
        penalty_weight_total: 0,
      },
    })
    const onFinish = vi.fn()

    render(
      <WhackEngine
        attemptId="att-whack-1"
        settings={{
          ...DEFAULT_SESSION_SETTINGS,
          jumlah_nyawa: 1,
          ronde_detik: 30,
          mole_ms: 1500,
          spawn_ms: 900,
        }}
        payload={{
          attempt_id: 'att-whack-1',
          game_type: 'whackamole',
          total_items: 2,
          max_score: 200,
          settings: {
            jumlah_nyawa: 1,
            ronde_detik: 30,
            mole_ms: 1500,
            spawn_ms: 900,
          },
          items: [
            {
              item_id: 'q1',
              pertanyaan: '1 + 1 = ?',
              opsi: [
                { choice_id: 'c1', teks: '2', is_correct: true },
                { choice_id: 'c2', teks: '3', is_correct: false },
              ],
            },
            {
              item_id: 'q2',
              pertanyaan: '2 + 2 = ?',
              opsi: [
                { choice_id: 'c3', teks: '4', is_correct: true },
                { choice_id: 'c4', teks: '5', is_correct: false },
              ],
            },
          ],
        }}
        submit={submit}
        onIntegrityEvent={vi.fn()}
        onFinish={onFinish}
      />,
    )

    // Majukan beberapa frame agar mole muncul dan terekam delta rAF
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000)
    })

    const btn3 = screen.queryByRole('button', { name: '3' })
    const btn2 = screen.queryByRole('button', { name: '2' })
    if (btn3) {
      fireEvent.click(btn3)
    } else if (btn2) {
      fireEvent.click(btn2)
      await act(async () => {
        await vi.advanceTimersByTimeAsync(1000)
      })
      const nextBtn =
        screen.queryByRole('button', { name: '5' }) ??
        screen.queryByRole('button', { name: '4' })
      if (nextBtn) {
        fireEvent.click(nextBtn)
      }
    }

    // Jika ronde belum selesai, habiskan sisa timer ronde 30 detik
    if (submit.mock.calls.length === 0) {
      await act(async () => {
        await vi.advanceTimersByTimeAsync(30_000)
      })
    }

    expect(submit).toHaveBeenCalledTimes(1)

    const submittedPayload = submit.mock.calls[0]?.[0] as {
      taps: unknown[]
      client_duration_ms: number
      frame_sample?: { p95_ms: number; frames: number }
    }
    expect(submittedPayload.taps.length).toBeGreaterThanOrEqual(1)
    expect(submittedPayload.client_duration_ms).toBeGreaterThanOrEqual(0)
    expect(submittedPayload.frame_sample).toEqual({
      p95_ms: expect.any(Number),
      frames: expect.any(Number),
    })

    await act(async () => {
      await Promise.resolve()
    })
    expect(onFinish).toHaveBeenCalledWith(
      expect.objectContaining({ attempt_id: 'att-whack-1' }),
    )
  })
})
