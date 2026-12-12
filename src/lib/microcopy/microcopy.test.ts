import { describe, expect, it } from 'vitest'
import { ErrorCodeSchema } from '@/lib/rpc/contract'
import {
  ANSWER_FEEDBACK_COPY,
  ERROR_MESSAGES,
  getErrorMessage,
} from '@/lib/microcopy/errors'
import { CTA_LABELS, OFFICIAL_TERMS } from '@/lib/microcopy/labels'

const FORBIDDEN_PATTERNS = [
  /\bpin\b/i,
  /\btoken\b/i,
  /kode\s+room/i,
  /studio\s+kuis/i,
  /mode\s+ujian/i,
  /\bkuis\b/i,
  /\bgame\b/i,
  /\bujian\b/i,
]

describe('Microcopy errors & labels', () => {
  it('memetakan seluruh ErrorCode ke pesan siswa dan guru tanpa istilah terlarang', () => {
    for (const code of ErrorCodeSchema.options) {
      const entry = ERROR_MESSAGES[code]
      expect(entry).toBeDefined()
      expect(entry.siswa.trim().length).toBeGreaterThan(0)
      expect(entry.guru.trim().length).toBeGreaterThan(0)
      expect(getErrorMessage(code, 'siswa')).toBe(entry.siswa)
      expect(getErrorMessage(code, 'guru')).toBe(entry.guru)

      for (const pattern of FORBIDDEN_PATTERNS) {
        expect(entry.siswa).not.toMatch(pattern)
        expect(entry.guru).not.toMatch(pattern)
      }
    }
  })

  it('menyediakan konstanta CTA baku dan istilah resmi sesuai DESIGN §1.3', () => {
    expect(CTA_LABELS).toEqual({
      MULAI_BERMAIN: 'Mulai Bermain',
      LANJUT: 'Lanjut',
      BUAT_AKTIVITAS: 'Buat Aktivitas',
      SIMPAN_PERUBAHAN: 'Simpan Perubahan',
      TERBITKAN_AKTIVITAS: 'Terbitkan Aktivitas',
      EKSPOR_CSV: 'Ekspor CSV',
    })

    expect(OFFICIAL_TERMS).toEqual({
      AKTIVITAS: 'Aktivitas',
      TEMPLATE: 'Template',
      CREATOR_STUDIO: 'Creator Studio',
      HASIL: 'Hasil',
      KODE_AKTIVITAS: 'Kode Aktivitas',
    })

    expect(ANSWER_FEEDBACK_COPY.incorrect).toBe(
      'Belum tepat, yuk perhatikan petunjuknya dan lanjut ke soal berikutnya!',
    )

    const allLabels = [
      ...Object.values(CTA_LABELS),
      ...Object.values(OFFICIAL_TERMS),
      ...Object.values(ANSWER_FEEDBACK_COPY),
    ]
    for (const text of allLabels) {
      for (const pattern of FORBIDDEN_PATTERNS) {
        expect(text).not.toMatch(pattern)
      }
    }
  })
})
