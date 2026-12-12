interface MultiTabBlockedModalProps {
  open: boolean
  onBack: () => void
}

export function MultiTabBlockedModal({ open, onBack }: MultiTabBlockedModalProps) {
  if (!open) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="multitab-blocked-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="w-full max-w-md rounded-xl border border-border-subtle bg-surface p-6 shadow-bw-card">
        <h2 id="multitab-blocked-title" className="font-display text-lg font-bold text-ink">
          Aktivitas sedang dibuka di tab lain
        </h2>
        <p className="mt-2 text-sm text-ink-secondary">
          Untuk menjaga keadilan penilaian, kamu hanya bisa memainkan aktivitas ini di satu tab
          browser dalam waktu yang sama. Silakan lanjutkan di tab sebelumnya atau kembali.
        </p>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] rounded-md bg-brand px-4 text-sm font-bold text-white hover:bg-brand-hover"
          >
            Kembali
          </button>
        </div>
      </div>
    </div>
  )
}
