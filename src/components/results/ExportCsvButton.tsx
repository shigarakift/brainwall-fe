import { useEffect, useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import {
  buildExportCsvFilename,
  CSV_EXPORT_SUCCESS_MESSAGE,
  downloadSessionResultsCsv,
  filterSessionExportRows,
  type ExportCsvRow,
} from '@/lib/csv/export'
import { CTA_LABELS } from '@/lib/microcopy/labels'

export interface ExportCsvButtonProps {
  sessionId: string
  sessionKode: string
  rows: readonly ExportCsvRow[] | (() => Promise<readonly ExportCsvRow[]>)
  onSuccessToast?: (message: string) => void
  now?: () => Date
  className?: string
}

export function ExportCsvButton({
  sessionId,
  sessionKode,
  rows,
  onSuccessToast,
  now,
  className = '',
}: ExportCsvButtonProps) {
  const [isExporting, setIsExporting] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!toastMessage) return
    const timer = window.setTimeout(() => setToastMessage(null), 4000)
    return () => window.clearTimeout(timer)
  }, [toastMessage])

  const handleExport = async () => {
    if (isExporting) return
    setIsExporting(true)
    setErrorMessage(null)

    try {
      const rawRows = typeof rows === 'function' ? await rows() : rows
      const scopedRows = filterSessionExportRows(rawRows, sessionId)
      const filename = buildExportCsvFilename(sessionKode, now?.() ?? new Date())
      downloadSessionResultsCsv(sessionKode, scopedRows, filename)
      setToastMessage(CSV_EXPORT_SUCCESS_MESSAGE)
      onSuccessToast?.(CSV_EXPORT_SUCCESS_MESSAGE)
    } catch {
      setErrorMessage('Gagal mengekspor CSV nilai kelas. Silakan coba lagi.')
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="inline-flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={() => void handleExport()}
        disabled={isExporting}
        aria-busy={isExporting}
        className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-brand-border bg-surface px-4 py-2 text-sm font-bold text-brand shadow-bw-soft transition-colors hover:bg-brand-tint disabled:cursor-not-allowed disabled:opacity-60 ${className}`.trim()}
      >
        {isExporting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Mengekspor...</span>
          </>
        ) : (
          <>
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>{CTA_LABELS.EKSPOR_CSV}</span>
          </>
        )}
      </button>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-lg border border-brand-border bg-brand-tint px-3 py-1.5 text-xs font-semibold text-ink"
        >
          {toastMessage}
        </div>
      )}

      {errorMessage && (
        <div role="alert" className="text-xs font-semibold text-status-danger">
          {errorMessage}
        </div>
      )}
    </div>
  )
}
