import type { ContentKind } from '@/lib/schemas/content'

export const CSV_UTF8_BOM = '\uFEFF'
export const CSV_DELIMITER = ';'
export const CSV_CRLF = '\r\n'

export const TEMPLATE_HEADERS: Record<ContentKind, readonly string[]> = {
  qa: [
    'pertanyaan',
    'jawaban_benar',
    'salah_1',
    'salah_2',
    'salah_3',
    'salah_4',
    'salah_5',
  ],
  pairs: ['kiri', 'kanan'],
  groups: ['grup', 'item'],
}

const TEMPLATE_SAMPLE_ROWS: Record<ContentKind, readonly (readonly string[])[]> = {
  qa: [
    [
      'Ibu kota Provinsi Jawa Barat adalah...',
      'Bandung',
      'Bogor',
      'Bekasi',
      'Cirebon',
      '',
      '',
    ],
    [
      'Matahari terbit dari arah barat.',
      'Salah',
      'Benar',
      '',
      '',
      '',
      '',
    ],
  ],
  pairs: [
    ['Indonesia', 'Jakarta'],
    ['Jepang', 'Tokyo'],
    ['Malaysia', 'Kuala Lumpur'],
  ],
  groups: [
    ['Karnivora', 'Harimau'],
    ['Karnivora', 'Elang'],
    ['Herbivora', 'Sapi'],
    ['Herbivora', 'Kelinci'],
  ],
}

function escapeTemplateCell(value: string): string {
  if (/[";\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`
  }
  return value
}

export function buildTemplateCsv(jenis: ContentKind): string {
  const headerLine = TEMPLATE_HEADERS[jenis].join(CSV_DELIMITER)
  const rowLines = TEMPLATE_SAMPLE_ROWS[jenis].map((row) =>
    row.map(escapeTemplateCell).join(CSV_DELIMITER),
  )

  return `${CSV_UTF8_BOM}${[headerLine, ...rowLines].join(CSV_CRLF)}${CSV_CRLF}`
}

export function getTemplateFilename(jenis: ContentKind): string {
  return `template-brainwall-${jenis}.csv`
}

export function downloadTemplate(jenis: ContentKind): void {
  const content = buildTemplateCsv(jenis)
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = getTemplateFilename(jenis)
  document.body.appendChild(anchor)
  anchor.click()
  document.body.removeChild(anchor)
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
