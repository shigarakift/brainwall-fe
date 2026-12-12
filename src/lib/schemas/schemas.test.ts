import { describe, expect, it } from 'vitest'
import {
  GroupsContentSchema,
  PairsContentSchema,
  QaContentSchema,
  getWhackAMoleWarnings,
  type QaItem,
} from '@/lib/schemas/content'
import {
  DEFAULT_SESSION_SETTINGS,
  SessionSettingsSchema,
  mergeSettings,
} from '@/lib/schemas/settings'

function makeQaItem(index: number, overrides: Partial<QaItem> = {}): QaItem {
  return {
    item_id: `q${index}`,
    pertanyaan: `Pertanyaan ke-${index}`,
    opsi: [
      { choice_id: `c${index}_1`, teks: 'Benar', is_correct: true },
      { choice_id: `c${index}_2`, teks: 'Salah', is_correct: false },
    ],
    gambar_url: null,
    ...overrides,
  }
}

describe('QaContentSchema', () => {
  it('menerima 2 soal valid dengan 2-6 opsi dan tepat 1 jawaban benar', () => {
    const valid = [
      makeQaItem(1),
      makeQaItem(2, {
        opsi: [
          { choice_id: 'a', teks: 'Opsi 1', is_correct: false },
          { choice_id: 'b', teks: 'Opsi 2', is_correct: true },
          { choice_id: 'c', teks: 'Opsi 3', is_correct: false },
          { choice_id: 'd', teks: 'Opsi 4', is_correct: false },
          { choice_id: 'e', teks: 'Opsi 5', is_correct: false },
          { choice_id: 'f', teks: 'Opsi 6', is_correct: false },
        ],
      }),
    ]

    expect(QaContentSchema.safeParse(valid).success).toBe(true)
  })

  it('menolak < 2 soal atau > 100 soal', () => {
    expect(QaContentSchema.safeParse([makeQaItem(1)]).success).toBe(false)
    const tooMany = Array.from({ length: 101 }, (_, i) => makeQaItem(i + 1))
    expect(QaContentSchema.safeParse(tooMany).success).toBe(false)
  })

  it('menolak opsi != 1 jawaban benar, > 6 opsi, pertanyaan > 300 char, dan ID duplikat', () => {
    const twoCorrect = [
      makeQaItem(1, {
        opsi: [
          { choice_id: 'c1', teks: 'A', is_correct: true },
          { choice_id: 'c2', teks: 'B', is_correct: true },
        ],
      }),
      makeQaItem(2),
    ]
    expect(QaContentSchema.safeParse(twoCorrect).success).toBe(false)

    const sevenOptions = [
      makeQaItem(1, {
        opsi: Array.from({ length: 7 }, (_, i) => ({
          choice_id: `c${i}`,
          teks: `Opsi ${i}`,
          is_correct: i === 0,
        })),
      }),
      makeQaItem(2),
    ]
    expect(QaContentSchema.safeParse(sevenOptions).success).toBe(false)

    const longQuestion = [makeQaItem(1, { pertanyaan: 'x'.repeat(301) }), makeQaItem(2)]
    expect(QaContentSchema.safeParse(longQuestion).success).toBe(false)

    const duplicateItemId = [makeQaItem(1), makeQaItem(1)]
    expect(QaContentSchema.safeParse(duplicateItemId).success).toBe(false)
  })

  it('menghasilkan peringatan (bukan error) bila opsi > 80 karakter untuk Whack-a-Mole', () => {
    const items = [
      makeQaItem(1, {
        opsi: [
          { choice_id: 'c1', teks: 'a'.repeat(81), is_correct: true },
          { choice_id: 'c2', teks: 'Pendek', is_correct: false },
        ],
      }),
      makeQaItem(2),
    ]

    expect(QaContentSchema.safeParse(items).success).toBe(true)
    const warnings = getWhackAMoleWarnings(items)
    expect(warnings).toHaveLength(1)
    expect(warnings[0]?.choiceId).toBe('c1')
    expect(warnings[0]?.length).toBe(81)
  })
})

describe('PairsContentSchema', () => {
  it('menerima 3 pasang valid dan menolak < 3 pasang atau sisi kosong', () => {
    const valid = [
      { pair_id: 'p1', kiri_teks: 'ID', kanan_teks: 'Jakarta' },
      { pair_id: 'p2', kiri_teks: 'JP', kanan_teks: 'Tokyo' },
      { pair_id: 'p3', kiri_gambar_url: 'https://cdn.example.com/a.webp', kanan_teks: 'Bendera' },
    ]
    expect(PairsContentSchema.safeParse(valid).success).toBe(true)
    expect(PairsContentSchema.safeParse(valid.slice(0, 2)).success).toBe(false)
    expect(
      PairsContentSchema.safeParse([
        ...valid.slice(0, 2),
        { pair_id: 'p3', kiri_teks: '   ', kanan_teks: 'Kosong kiri' },
      ]).success,
    ).toBe(false)
  })
})

describe('GroupsContentSchema', () => {
  it('menerima 2-6 grup dengan total 4-60 item dan menolak pelanggaran batas', () => {
    const valid = [
      {
        group_id: 'g1',
        nama_grup: 'Buah',
        items: [
          { item_id: 'i1', teks: 'Apel' },
          { item_id: 'i2', teks: 'Jeruk' },
        ],
      },
      {
        group_id: 'g2',
        nama_grup: 'Sayur',
        items: [
          { item_id: 'i3', teks: 'Bayam' },
          { item_id: 'i4', teks: 'Wortel' },
        ],
      },
    ]
    expect(GroupsContentSchema.safeParse(valid).success).toBe(true)

    const tooFewItems = [
      { group_id: 'g1', nama_grup: 'A', items: [{ item_id: 'i1', teks: '1' }] },
      { group_id: 'g2', nama_grup: 'B', items: [{ item_id: 'i2', teks: '2' }] },
    ]
    expect(GroupsContentSchema.safeParse(tooFewItems).success).toBe(false)

    const tooManyGroups = Array.from({ length: 7 }, (_, i) => ({
      group_id: `g${i}`,
      nama_grup: `Grup ${i}`,
      items: [{ item_id: `i${i}`, teks: `Item ${i}` }],
    }))
    expect(GroupsContentSchema.safeParse(tooManyGroups).success).toBe(false)
  })
})

describe('SessionSettingsSchema dan mergeSettings', () => {
  it('memiliki nilai default sesuai TECH_SPEC §3.2', () => {
    expect(DEFAULT_SESSION_SETTINGS).toEqual({
      timer_detik: null,
      acak_soal: false,
      acak_opsi: false,
      jumlah_nyawa: 3,
      ronde_detik: 60,
      mole_ms: 1500,
      spawn_ms: 900,
      cek_instan: false,
      izinkan_main_ulang: false,
      wajib_nama_asli: true,
    })
  })

  it('menolak nilai di luar rentang atau kunci asing', () => {
    expect(SessionSettingsSchema.safeParse({ timer_detik: 15 }).success).toBe(false)
    expect(SessionSettingsSchema.safeParse({ jumlah_nyawa: 6 }).success).toBe(false)
    expect(SessionSettingsSchema.safeParse({ ronde_detik: 25 }).success).toBe(false)
    expect(SessionSettingsSchema.safeParse({ mole_ms: 4000 }).success).toBe(false)
    expect(SessionSettingsSchema.safeParse({ spawn_ms: 100 }).success).toBe(false)
    expect(SessionSettingsSchema.safeParse({ asing: true }).success).toBe(false)
  })

  it('mergeSettings menerapkan presedensi sesi menimpa template (FR-GAME-05)', () => {
    const merged = mergeSettings(
      { jumlah_nyawa: 3, timer_detik: 20, acak_soal: true },
      { jumlah_nyawa: 5, timer_detik: null },
    )

    expect(merged.jumlah_nyawa).toBe(5)
    expect(merged.timer_detik).toBeNull()
    expect(merged.acak_soal).toBe(true)
    expect(merged.wajib_nama_asli).toBe(true)
  })
})
