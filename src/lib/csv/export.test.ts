import { describe, expect, it } from 'vitest'
import type { SessionResultRow } from '@/lib/rpc/contract'
import {
  EXPORT_CSV_BOM,
  EXPORT_CSV_CRLF,
  buildCsv,
  formatNumberId,
  formatWib,
  sanitizeCell,
} from '@/lib/csv/export'

function makeRow(overrides: Partial<SessionResultRow> = {}): SessionResultRow {
  return {
    participant_id: '5b0f6a52-1c0d-4c1e-9d5f-2f1f0b6a7c11',
    attempt_id: '0c8e0b0a-7a52-4d1e-b1f4-8f3a6c9d2e10',
    nama_asli: 'Dimas Pratama',
    nickname: 'Dimas',
    skor_mentah: 800,
    max_score: 1000,
    score_percent: 80,
    accuracy_percent: 80,
    duration_ms: 45200,
    verification_level: 'verified_full',
    penalty_weight_total: 1,
    status: 'submitted',
    finished_at: '2026-12-11T13:30:00Z',
    capability_flags: [],
    perlu_ditinjau: false,
    ...overrides,
  }
}

describe('CSV export library (TASK-155)', () => {
  it('sanitizeCell memberi awalan petik tunggal untuk =, +, -, @, tab, dan CR', () => {
    expect(sanitizeCell('=1+1')).toBe("'=1+1")
    expect(sanitizeCell('@SUM(A1:A2)')).toBe("'@SUM(A1:A2)")
    expect(sanitizeCell("=cmd|'/C calc'!A0")).toBe("'=cmd|'/C calc'!A0")
    expect(sanitizeCell('+42')).toBe("'+42")
    expect(sanitizeCell('-10')).toBe("'-10")
    expect(sanitizeCell('\t=1')).toBe("'\t=1")
    expect(sanitizeCell('\r=1')).toBe("'\r=1")
    expect(sanitizeCell('Dimas Pratama')).toBe('Dimas Pratama')
  })

  it('formatNumberId memakai koma desimal dan formatWib memformat UTC ke WIB dd/MM/yyyy HH:mm', () => {
    expect(formatNumberId(80, 2)).toBe('80,00')
    expect(formatNumberId(66.67, 2)).toBe('66,67')
    expect(formatWib('2026-12-11T13:30:00Z')).toBe('11/12/2026 20:30')
    expect(formatWib(null)).toBe('-')
  })

  it('buildCsv menghasilkan UTF-8 BOM, pemisah titik koma, CRLF, kolom tepat, dan angka tanpa awalan kutip tunggal', () => {
    const csv = buildCsv([
      makeRow({
        nama_asli: '=1+1',
        nickname: '@SUM(A1:A2)',
      }),
    ])

    expect(csv.startsWith(EXPORT_CSV_BOM)).toBe(true)
    expect(csv.includes(EXPORT_CSV_CRLF)).toBe(true)

    const lines = csv.slice(1).split(EXPORT_CSV_CRLF).filter(Boolean)
    expect(lines).toHaveLength(2)

    const headers = lines[0]?.split(';')
    expect(headers).toEqual([
      '"no"',
      '"nama_asli"',
      '"nickname"',
      '"skor_mentah"',
      '"max_score"',
      '"score_percent"',
      '"accuracy_percent"',
      '"durasi_detik"',
      '"verifikasi"',
      '"bobot_integritas"',
      '"status"',
      '"waktu_selesai"',
    ])

    const cells = lines[1]?.split(';')
    expect(cells?.[0]).toBe('1')
    expect(cells?.[1]).toBe(`"'=1+1"`)
    expect(cells?.[2]).toBe(`"'@SUM(A1:A2)"`)
    expect(cells?.[3]).toBe('800')
    expect(cells?.[4]).toBe('1000')
    expect(cells?.[5]).toBe('80,00')
    expect(cells?.[6]).toBe('80,00')
    expect(cells?.[7]).toBe('45,2')
    expect(cells?.[8]).toBe('"Penuh"')
    expect(cells?.[9]).toBe('1')
    expect(cells?.[10]).toBe('"submitted"')
    expect(cells?.[11]).toBe('"11/12/2026 20:30"')
  })
})
