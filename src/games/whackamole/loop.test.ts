import { describe, expect, it, vi } from 'vitest'
import type { WhackItem } from '@/lib/rpc/contract'
import {
  MOLE_MAX_CHARS,
  WhackLoopController,
  computeFrameSample,
  truncateMoleText,
} from '@/games/whackamole/loop'

const ITEM: WhackItem = {
  item_id: 'q1',
  pertanyaan: '2 + 2 = ?',
  opsi: [
    { choice_id: 'c1', teks: '4', is_correct: true },
    { choice_id: 'c2', teks: '5', is_correct: false },
  ],
}

describe('WhackLoopController (TASK-142)', () => {
  it('memotong teks mole > 80 karakter dan menghitung frame sample P95', () => {
    const long = 'a'.repeat(95)
    const truncated = truncateMoleText(long)
    expect(truncated.length).toBe(MOLE_MAX_CHARS)
    expect(truncated.endsWith('…')).toBe(true)

    const sample = computeFrameSample([10, 12, 14, 16, 18, 20, 22])
    expect(sample.frames).toBe(7)
    expect(sample.p95_ms).toBeGreaterThanOrEqual(20)
  })

  it('memunculkan mole dengan transform translate3d dan mengakhiri saat ronde habis', () => {
    let clock = 1000
    const onTimeUp = vi.fn()
    const onTickSecond = vi.fn()

    const ctrl = new WhackLoopController({
      holeCount: 6,
      spawnMs: 900,
      moleMs: 1500,
      rondeDetik: 10,
      getCurrentItem: () => ITEM,
      onTimeUp,
      onTickSecond,
      now: () => clock,
      scheduleRaf: () => 1,
      cancelRaf: vi.fn(),
    })

    const buttons = Array.from({ length: 6 }, () => {
      const btn = document.createElement('button')
      const span = document.createElement('span')
      btn.appendChild(span)
      return { button: btn, label: span }
    })
    buttons.forEach((b, idx) => ctrl.bindHole(idx, b))

    ctrl.start()
    ctrl.step(1000)

    const anySpawned = buttons.some(
      (b) =>
        b.button.style.transform.includes('translate3d(0') &&
        b.button.style.pointerEvents === 'auto' &&
        !b.button.disabled,
    )
    expect(anySpawned).toBe(true)

    // Lewati 10 detik -> onTimeUp dipanggil
    clock = 11_050
    ctrl.step(11_050)
    expect(onTimeUp).toHaveBeenCalledTimes(1)
  })
})
