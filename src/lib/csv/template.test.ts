import { describe, expect, it, vi } from 'vitest'
import {
  CSV_CRLF,
  CSV_DELIMITER,
  CSV_UTF8_BOM,
  TEMPLATE_HEADERS,
  buildTemplateCsv,
  downloadTemplate,
  getTemplateFilename,
} from '@/lib/csv/template'

describe('CSV template generator', () => {
  it('menyertakan UTF-8 BOM, CRLF, pemisah titik koma, dan header tepat untuk qa', () => {
    const csv = buildTemplateCsv('qa')
    expect(csv.startsWith(CSV_UTF8_BOM)).toBe(true)

    const withoutBom = csv.slice(1)
    const lines = withoutBom.split(CSV_CRLF).filter(Boolean)

    expect(lines[0]).toBe('pertanyaan;jawaban_benar;salah_1;salah_2;salah_3;salah_4;salah_5')
    expect(lines[0]?.split(CSV_DELIMITER)).toEqual(TEMPLATE_HEADERS.qa)
    expect(lines.length).toBeGreaterThanOrEqual(3)
    expect(lines[1]?.split(CSV_DELIMITER)).toHaveLength(7)
  })

  it('menyertakan BOM, pemisah titik koma, dan header tepat untuk pairs dan groups', () => {
    const pairsCsv = buildTemplateCsv('pairs')
    expect(pairsCsv.startsWith(CSV_UTF8_BOM)).toBe(true)
    const pairsLines = pairsCsv.slice(1).split(CSV_CRLF).filter(Boolean)
    expect(pairsLines[0]).toBe('kiri;kanan')
    expect(pairsLines.length).toBeGreaterThanOrEqual(4)

    const groupsCsv = buildTemplateCsv('groups')
    expect(groupsCsv.startsWith(CSV_UTF8_BOM)).toBe(true)
    const groupsLines = groupsCsv.slice(1).split(CSV_CRLF).filter(Boolean)
    expect(groupsLines[0]).toBe('grup;item')
    expect(groupsLines.length).toBeGreaterThanOrEqual(5)
  })

  it('memicu unduhan Blob CSV dengan nama berkas sesuai jenis konten', () => {
    const createObjectURL = vi.fn(() => 'blob:mock-url')
    const revokeObjectURL = vi.fn()
    vi.stubGlobal('URL', { createObjectURL, revokeObjectURL })

    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    downloadTemplate('qa')

    expect(createObjectURL).toHaveBeenCalledTimes(1)
    expect(clickSpy).toHaveBeenCalledTimes(1)
    expect(getTemplateFilename('qa')).toBe('template-brainwall-qa.csv')

    vi.unstubAllGlobals()
    clickSpy.mockRestore()
  })
})
