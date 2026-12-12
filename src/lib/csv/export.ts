import type { SessionResultRow } from '@/lib/rpc/contract'

export const EXPORT_CSV_BOM = '\uFEFF'
export const EXPORT_CSV_DELIMITER = ';'
export const EXPORT_CSV_CRLF = '\r\n'

const FORMULA_TRIGGER_CHARS = new Set(['=', '+', '-', '@', '\t', '\r'])

export const EXPORT_CSV_HEADERS = [
  'no',
  'nama_asli',
  'nickname',
  'skor_mentah',
  'max_score',
  'score_percent',
  'accuracy_percent',
  'durasi_detik',
  'verifikasi',
  'bobot_integritas',
  'status',
  'waktu_selesai',
] as const

export function sanitizeCell(value: string): string {
  if (value.length === 0) return ''
  const firstChar = value.charAt(0)
  if (FORMULA_TRIGGER_CHARS.has(firstChar)) {
    return `'${value}`
  }
  return value
}

export function formatNumberId(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '0'
  return value.toFixed(decimals).replace('.', ',')
}

export function formatWib(isoTimestamp: string | null): string {
  if (!isoTimestamp) return '-'
  const date = new Date(isoTimestamp)
  if (Number.isNaN(date.getTime())) return '-'

  // Konversi deterministik ke WIB (UTC+7) tanpa bergantung lokal OS
  const wib = new Date(date.getTime() + 7 * 60 * 60 * 1000)
  const pad = (n: number) => String(n).padStart(2, '0')
  const day = pad(wib.getUTCDate())
  const month = pad(wib.getUTCMonth() + 1)
  const year = wib.getUTCFullYear()
  const hours = pad(wib.getUTCHours())
  const minutes = pad(wib.getUTCMinutes())

  return `${day}/${month}/${year} ${hours}:${minutes}`
}

function quoteTextCell(raw: string): string {
  const safe = sanitizeCell(raw)
  return `"${safe.replace(/"/g, '""')}"`
}

function formatVerificationLabel(level: SessionResultRow['verification_level']): string {
  return level === 'verified_full' ? 'Penuh' : 'Sebagian'
}

export function buildCsv(rows: readonly SessionResultRow[]): string {
  const headerLine = EXPORT_CSV_HEADERS.map((h) => quoteTextCell(h)).join(EXPORT_CSV_DELIMITER)

  const dataLines = rows.map((row, index) => {
    const durasiDetik = row.duration_ms !== null ? formatNumberId(row.duration_ms / 1000, 1) : '0,0'
    const accuracy =
      row.accuracy_percent !== null && row.accuracy_percent !== undefined
        ? formatNumberId(row.accuracy_percent, 2)
        : formatNumberId(row.score_percent, 2)

    const cells = [
      String(index + 1),
      quoteTextCell(row.nama_asli),
      quoteTextCell(row.nickname),
      String(row.skor_mentah),
      String(row.max_score),
      formatNumberId(row.score_percent, 2),
      accuracy,
      durasiDetik,
      quoteTextCell(formatVerificationLabel(row.verification_level)),
      String(row.penalty_weight_total),
      quoteTextCell(row.status),
      quoteTextCell(formatWib(row.finished_at)),
    ]

    return cells.join(EXPORT_CSV_DELIMITER)
  })

  return `${EXPORT_CSV_BOM}${[headerLine, ...dataLines].join(EXPORT_CSV_CRLF)}${EXPORT_CSV_CRLF}`
}

export interface ExportCsvRow extends SessionResultRow {
  session_id?: string
  is_archived?: boolean
  archived_at?: string | null
}

export const CSV_EXPORT_SUCCESS_MESSAGE = 'Berkas CSV nilai kelas berhasil diunduh'

/**
 * Menyaring baris hasil agar hanya memuat peserta dari sesi terkait dan bukan attempt arsip.
 */
export function filterSessionExportRows(
  rows: readonly ExportCsvRow[],
  sessionId: string,
): ExportCsvRow[] {
  return rows.filter((row) => {
    if (row.session_id !== undefined && row.session_id !== sessionId) {
      return false
    }
    if (row.is_archived === true || Boolean(row.archived_at)) {
      return false
    }
    return true
  })
}

export function buildExportCsvFilename(kode: string, date: Date = new Date()): string {
  const wib = new Date(date.getTime() + 7 * 60 * 60 * 1000)
  const year = wib.getUTCFullYear()
  const month = String(wib.getUTCMonth() + 1).padStart(2, '0')
  const day = String(wib.getUTCDate()).padStart(2, '0')
  const cleanKode = kode.trim().toUpperCase() || 'SESI'
  return `hasil-${cleanKode}-${year}-${month}-${day}.csv`
}

export function downloadSessionResultsCsv(
  kode: string,
  rows: readonly SessionResultRow[],
  filename?: string,
): void {
  const csv = buildCsv(rows)
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename ?? `hasil-brainwall-${kode.toUpperCase()}.csv`
  document.body.appendChild(anchor)
  anchor.click()
  document.body.removeChild(anchor)
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
