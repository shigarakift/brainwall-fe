import { AlertTriangle, ShieldAlert } from 'lucide-react'

interface IntegrityBannerProps {
  message: string | null
  iosLimitedBadge?: boolean
}

export function IntegrityBanner({ message, iosLimitedBadge = false }: IntegrityBannerProps) {
  if (!message && !iosLimitedBadge) return null

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-wrap items-center justify-between gap-2 rounded-lg border border-brand-border bg-brand-tint px-3 py-2 text-xs font-semibold text-ink">
      <div className="flex items-center gap-2">
        {message ? (
          <>
            <AlertTriangle className="h-4 w-4 shrink-0 text-status-danger" aria-hidden="true" />
            <span>{message}</span>
          </>
        ) : (
          <span>Pemantauan aktivitas aktif</span>
        )}
      </div>

      {iosLimitedBadge ? (
        <span className="rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-bold text-ink-secondary">
          Ketat terbatas (iOS)
        </span>
      ) : null}
    </div>
  )
}

interface IntegrityWarningModalProps {
  open: boolean
  hardWeight: number
  onAcknowledge: () => void
}

export function IntegrityWarningModal({
  open,
  hardWeight,
  onAcknowledge,
}: IntegrityWarningModalProps) {
  if (!open) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="integrity-warning-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="w-full max-w-md rounded-xl border border-border-subtle bg-surface p-6 shadow-bw-card">
        <div className="flex items-center gap-2.5">
          <ShieldAlert className="h-6 w-6 shrink-0 text-status-danger" aria-hidden="true" />
          <h2 id="integrity-warning-title" className="font-display text-lg font-bold text-ink">
            Peringatan Pemantauan Aktivitas
          </h2>
        </div>

        <p className="mt-2 text-sm text-ink-secondary">
          Sistem mendeteksi perpindahan tab atau jendela saat mode ketat aktif (bobot pelanggaran
          saat ini: <strong className="tabular text-ink">{hardWeight}</strong> dari batas 5).
          Jika batas tercapai, aktivitas akan otomatis dikirimkan.
        </p>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onAcknowledge}
            className="min-h-[44px] rounded-md bg-brand px-4 text-sm font-bold text-white hover:bg-brand-hover"
          >
            Saya Mengerti, Lanjutkan
          </button>
        </div>
      </div>
    </div>
  )
}
