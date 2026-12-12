export interface LeaveConfirmModalProps {
  open: boolean
  onCancel: () => void
  onConfirm: () => void
}

export function LeaveConfirmModal({
  open,
  onCancel,
  onConfirm,
}: LeaveConfirmModalProps) {
  if (!open) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="leave-game-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="w-full max-w-sm rounded-2xl border border-border-subtle bg-surface p-6 shadow-bw-card">
        <h2
          id="leave-game-title"
          className="font-display text-base font-bold text-ink"
        >
          Tinggalkan permainan?
        </h2>
        <p className="mt-1.5 text-sm text-ink-secondary">
          Tinggalkan permainan? Progres saat ini akan disimpan dan kamu bisa kembali ke beranda.
        </p>

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] rounded-xl border border-border-subtle bg-surface px-4 text-sm font-bold text-ink-secondary hover:bg-surface-panel"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="min-h-[44px] rounded-xl bg-brand px-4 text-sm font-bold text-white hover:bg-brand-hover"
          >
            Keluar
          </button>
        </div>
      </div>
    </div>
  )
}
