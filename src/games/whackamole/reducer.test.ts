import { describe, expect, it } from 'vitest'
import type { WhackItem } from '@/lib/rpc/contract'
import { createInitialWhackState, whackReducer } from '@/games/whackamole/reducer'

const ITEMS: WhackItem[] = [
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
]

describe('whackReducer (TASK-143)', () => {
  it('memakai pengaturan default nyawa 3, mole 1500, spawn 900, ronde 60 serta mengizinkan override sesi', () => {
    const def = createInitialWhackState(ITEMS)
    expect(def.lives).toBe(3)
    expect(def.moleMs).toBe(1500)
    expect(def.spawnMs).toBe(900)
    expect(def.rondeDetik).toBe(60)

    const overridden = createInitialWhackState(ITEMS, {
      jumlah_nyawa: 5,
      ronde_detik: 45,
      mole_ms: 1200,
      spawn_ms: 700,
    })
    expect(overridden.lives).toBe(5)
    expect(overridden.rondeDetik).toBe(45)
  })

  it('menambah +100 dan lanjut soal saat benar, lalu selesai semua_benar', () => {
    let state = createInitialWhackState(ITEMS)
    state = whackReducer(state, {
      type: 'HIT_MOLE',
      itemId: 'q1',
      choiceId: 'c1',
      isCorrect: true,
      spawnT: 100,
      hitT: 520,
    })

    expect(state.score).toBe(100)
    expect(state.questionIndex).toBe(1)
    expect(state.status).toBe('playing')
    expect(state.taps).toEqual([{ item_id: 'q1', choice_id: 'c1', spawn_t: 100, hit_t: 520 }])

    state = whackReducer(state, {
      type: 'HIT_MOLE',
      itemId: 'q2',
      choiceId: 'c1',
      isCorrect: true,
      spawnT: 1000,
      hitT: 1450,
    })
    expect(state.score).toBe(200)
    expect(state.status).toBe('finished')
    expect(state.finishReason).toBe('semua_benar')
  })

  it('mengurangi nyawa saat salah dan berakhir nyawa_habis bila nyawa mencapai 0', () => {
    let state = createInitialWhackState(ITEMS, { jumlah_nyawa: 2 })
    state = whackReducer(state, {
      type: 'HIT_MOLE',
      itemId: 'q1',
      choiceId: 'c2',
      isCorrect: false,
      spawnT: 200,
      hitT: 600,
    })
    expect(state.lives).toBe(1)
    expect(state.status).toBe('playing')

    state = whackReducer(state, {
      type: 'HIT_MOLE',
      itemId: 'q1',
      choiceId: 'c2',
      isCorrect: false,
      spawnT: 900,
      hitT: 1300,
    })
    expect(state.lives).toBe(0)
    expect(state.status).toBe('finished')
    expect(state.finishReason).toBe('nyawa_habis')
  })

  it('berakhir ronde_habis saat TIME_UP dan mengabaikan aksi setelah selesai', () => {
    let state = createInitialWhackState(ITEMS)
    state = whackReducer(state, { type: 'TIME_UP' })
    expect(state.status).toBe('finished')
    expect(state.finishReason).toBe('ronde_habis')

    const after = whackReducer(state, {
      type: 'HIT_MOLE',
      itemId: 'q1',
      choiceId: 'c1',
      isCorrect: true,
      spawnT: 100,
      hitT: 500,
    })
    expect(after).toEqual(state)
  })
})
