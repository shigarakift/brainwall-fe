interface SubmitFailedModalProps {
  open: boolean
  retrying?: boolean
  onRetry: () => void
  onClose?: () => void
}

export function SubmitFailedModal({
  open,
  retrying = false,
  onRetry,
  onClose,
}: SubmitFailedModalProps) {
  if (!open) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="submit-failed-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="w-full max-w-md rounded-xl border border-border-subtle bg-surface p-6 shadow-bw-card">
        <h2 id="submit-failed-title" className="font-display text-lg font-bold text-ink">
          Gagal mengirim skor setelah 3x percobaan
        </h2>
        <p className="mt-2 text-sm text-ink-secondary">
          Progres dan jawabanmu tetap aman tersimpan di perangkat ini. Pastikan koneksi internet
          tersambung, lalu tekan tombol di bawah untuk mengirim ulang.
        </p>

        <div className="mt-5 flex flex-wrap justify-end gap-2">
          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              disabled={retrying}
              className="min-h-[44px] rounded-md border border-border-subtle px-4 text-sm font-semibold text-ink-secondary"
            >
              Tutup
            </button>
          ) : null}
          <button
            type="button"
            onClick={onRetry}
            disabled={retrying}
            className="min-h-[44px] rounded-md bg-brand px-4 text-sm font-bold text-white hover:bg-brand-hover disabled:opacity-60"
          >
            {retrying ? 'Mengirim Ulang...' : 'Kirim Ulang Manual'}
          </button>
        </div>
      </div>
    </div>
  )
}
