import { describe, expect, it } from 'vitest'
import { mapGroups, mapPairs, mapQa } from '@/features/import/mapper'

describe('CSV import mappers', () => {
  it('memetakan kasus FR-IMP-04: 15 baris, baris ke-4 error merah, baris ke-9 peringatan kuning >80 char', () => {
    const rawRows: string[][] = [
      ['pertanyaan', 'jawaban_benar', 'salah_1', 'salah_2', 'salah_3'],
    ]

    for (let i = 1; i <= 15; i++) {
      if (i === 3) {
        // i=3 berada pada index 3 (baris ke-4 termasuk header) tanpa jawaban_benar
        rawRows.push([`Soal ke-${i}`, '', 'Salah A', 'Salah B', ''])
      } else if (i === 8) {
        // i=8 berada pada index 8 (baris ke-9 termasuk header) dengan opsi > 80 karakter
        rawRows.push([`Soal ke-${i}`, 'x'.repeat(85), 'Salah A', '', ''])
      } else {
        rawRows.push([`Soal ke-${i}`, 'Benar', 'Salah 1', 'Salah 2', ''])
      }
    }

    const result = mapQa(rawRows)
    expect(result.rows).toHaveLength(15)
    expect(result.validCount).toBe(14)
    expect(result.errorCount).toBe(1)
    expect(result.warningCount).toBe(1)

    const row4 = result.rows.find((r) => r.row === 4)
    expect(row4?.errors.length).toBeGreaterThan(0)
    expect(row4?.item).toBeUndefined()

    const row9 = result.rows.find((r) => r.row === 9)
    expect(row9?.errors).toHaveLength(0)
    expect(row9?.warnings.length).toBe(1)
    expect(row9?.item?.opsi).toHaveLength(2)
  })

  it('mendukung 2-6 opsi kuis dengan mengabaikan sel kosong dan menghasilkan ID unik', () => {
    const res = mapQa([
      ['pertanyaan', 'jawaban_benar', 'salah_1', 'salah_2', 'salah_3', 'salah_4', 'salah_5'],
      ['Benar/Salah?', 'Benar', 'Salah', '', '', '', ''],
      ['6 opsi?', 'A', 'B', 'C', 'D', 'E', 'F'],
    ])

    expect(res.errorCount).toBe(0)
    expect(res.items[0]?.opsi).toHaveLength(2)
    expect(res.items[1]?.opsi).toHaveLength(6)
    expect(res.items[0]?.item_id).not.toBe(res.items[1]?.item_id)
  })

  it('memetakan pairs dengan validasi kiri & kanan wajib terisi', () => {
    const res = mapPairs([
      ['kiri', 'kanan'],
      ['ID', 'Jakarta'],
      ['JP', ''],
      ['MY', 'Kuala Lumpur'],
      ['TH', 'Bangkok'],
    ])

    expect(res.validCount).toBe(3)
    expect(res.errorCount).toBe(1)
    expect(res.rows[1]?.row).toBe(3)
    expect(res.globalErrors).toHaveLength(0)
  })

  it('memetakan groups menjadi 2-6 grup dan memvalidasi total 4-60 item', () => {
    const res = mapGroups([
      ['grup', 'item'],
      ['Karnivora', 'Harimau'],
      ['Karnivora', 'Elang'],
      ['Herbivora', 'Sapi'],
      ['Herbivora', 'Kelinci'],
    ])

    expect(res.errorCount).toBe(0)
    expect(res.globalErrors).toHaveLength(0)
    expect(res.items).toHaveLength(2)
    expect(res.validCount).toBe(4)

    const oneGroup = mapGroups([
      ['grup', 'item'],
      ['Satu', 'A'],
      ['Satu', 'B'],
    ])
    expect(oneGroup.globalErrors.length).toBeGreaterThanOrEqual(2)
  })
})
