import Papa from 'papaparse'

export const MAX_IMPORT_BYTES = 256 * 1024
export const MAX_IMPORT_ROWS = 100
const CANDIDATE_DELIMITERS = [';', ',', '\t'] as const

export interface CsvParseSuccess {
  ok: true
  delimiter: string
  rows: string[][]
}

export interface CsvParseFailure {
  ok: false
  error: string
}

export type CsvParseResult = CsvParseSuccess | CsvParseFailure

const utf8Encoder = new TextEncoder()

function stripBom(text: string): string {
  return text.startsWith('\uFEFF') ? text.slice(1) : text
}

const KNOWN_HEADER_FIRST_CELLS = new Set(['pertanyaan', 'kiri', 'grup'])

function countDataRowsQuick(normalizedText: string): number {
  const nonEmptyLines = normalizedText
    .split(/\r\n|\n|\r/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)

  if (nonEmptyLines.length === 0) return 0

  const firstLineLower = (nonEmptyLines[0] ?? '').toLowerCase()
  const firstToken = firstLineLower.split(/[;,\t]/)[0]?.replace(/^"+|"+$/g, '').trim() ?? ''
  if (KNOWN_HEADER_FIRST_CELLS.has(firstToken)) {
    return nonEmptyLines.length - 1
  }
  return nonEmptyLines.length
}

function detectDelimiter(text: string): string {
  const sampleLines = text
    .split(/\r\n|\n|\r/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .slice(0, 5)
    .join('\n')

  let bestDelimiter = ';'
  let bestScore = -1

  for (const delimiter of CANDIDATE_DELIMITERS) {
    const res = Papa.parse<string[]>(sampleLines, {
      delimiter,
      skipEmptyLines: 'greedy',
    })
    const widths = res.data.map((row) => row.length)
    const maxWidth = widths.length > 0 ? Math.max(...widths) : 0
    if (maxWidth > bestScore) {
      bestScore = maxWidth
      bestDelimiter = delimiter
    }
  }

  return bestScore > 1 ? bestDelimiter : ';'
}

export function parseCsvText(
  rawText: string,
  options: { byteLength?: number } = {},
): CsvParseResult {
  const byteLength = options.byteLength ?? utf8Encoder.encode(rawText).length
  if (byteLength > MAX_IMPORT_BYTES) {
    return {
      ok: false,
      error: 'Ukuran berkas melebihi batas maksimum 256 KB.',
    }
  }

  const cleaned = stripBom(rawText).normalize('NFC')
  const quickCount = countDataRowsQuick(cleaned)
  if (quickCount > MAX_IMPORT_ROWS) {
    return {
      ok: false,
      error: `Maksimal ${MAX_IMPORT_ROWS} baris per impor (file Anda memiliki ${quickCount} baris)`,
    }
  }

  if (cleaned.trim().length === 0) {
    return {
      ok: false,
      error: 'Data impor kosong. Tempel teks atau unggah berkas CSV terlebih dahulu.',
    }
  }

  const delimiter = detectDelimiter(cleaned)
  const parsed = Papa.parse<string[]>(cleaned, {
    delimiter,
    skipEmptyLines: 'greedy',
  })

  const rows = parsed.data
    .map((row) => row.map((cell) => String(cell ?? '').normalize('NFC').trim()))
    .filter((row) => row.some((cell) => cell.length > 0))

  const firstCell = (rows[0]?.[0] ?? '').toLowerCase()
  const hasHeader = KNOWN_HEADER_FIRST_CELLS.has(firstCell)
  const dataRowCount = hasHeader ? Math.max(0, rows.length - 1) : rows.length

  if (dataRowCount > MAX_IMPORT_ROWS) {
    return {
      ok: false,
      error: `Maksimal ${MAX_IMPORT_ROWS} baris per impor (file Anda memiliki ${dataRowCount} baris)`,
    }
  }

  return {
    ok: true,
    delimiter,
    rows,
  }
}

export async function parseCsvFile(file: File): Promise<CsvParseResult> {
  if (file.size > MAX_IMPORT_BYTES) {
    return {
      ok: false,
      error: 'Ukuran berkas melebihi batas maksimum 256 KB.',
    }
  }
  const text = await file.text()
  return parseCsvText(text, { byteLength: file.size })
}
