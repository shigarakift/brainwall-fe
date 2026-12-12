import { useState, type FormEvent } from 'react'
import { AlertTriangle, Loader2, Trash2, X } from 'lucide-react'
import { getErrorMessage } from '@/lib/microcopy/errors'
import { DeleteSessionDataResultSchema } from '@/lib/rpc/contract'
import { rpc } from '@/lib/rpc'

export interface DeleteSessionModalProps {
  open: boolean
  sessionId: string
  kode: string
  sessionTitle?: string
  onClose: () => void
  onDeleted?: (info: {
    sessionId: string
    kode: string
    deletedParticipants: number
  }) => void
}

export function DeleteSessionModal({
  open,
  sessionId,
  kode,
  sessionTitle,
  onClose,
  onDeleted,
}: DeleteSessionModalProps) {
  const [step, setStep] = useState<1 | 2>(1)
  const [confirmCode, setConfirmCode] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  if (!open) return null

  const normalizedExpected = kode.trim().toUpperCase()
  const isCodeMatched = confirmCode.trim().toUpperCase() === normalizedExpected

  const handleClose = () => {
    if (isDeleting) return
    setStep(1)
    setConfirmCode('')
    setErrorMessage(null)
    onClose()
  }

  const handleSubmitDelete = async (event: FormEvent) => {
    event.preventDefault()
    if (!isCodeMatched || isDeleting) return

    setIsDeleting(true)
    setErrorMessage(null)

    try {
      const res = await rpc(
        'delete_session_data',
        { p_session_id: sessionId },
        DeleteSessionDataResultSchema,
      )

      if (!res.ok) {
        setErrorMessage(
          res.error.message_id || getErrorMessage(res.error.error_code, 'guru'),
        )
        return
      }

      const deletedCount = res.data.deleted_participants
      setStep(1)
      setConfirmCode('')
      onDeleted?.({
        sessionId,
        kode: normalizedExpected,
        deletedParticipants: deletedCount,
      })
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-session-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="w-full max-w-md rounded-2xl border border-border-subtle bg-surface p-6 shadow-bw-card">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-status-danger/10 text-status-danger">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="delete-session-title"
                className="font-display text-base font-bold text-ink"
              >
                Hapus Permanen Data Sesi
              </h2>
              {sessionTitle ? (
                <p className="text-xs font-semibold text-ink-secondary">{sessionTitle}</p>
              ) : null}
            </div>
          </div>

          <button
            type="button"
            aria-label="Tutup modal hapus sesi"
            onClick={handleClose}
            disabled={isDeleting}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border-subtle text-ink-secondary hover:bg-surface-panel"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {step === 1 ? (
          <div className="mt-4 space-y-4">
            <div className="rounded-xl border border-status-danger/30 bg-status-danger/10 p-3.5 text-sm text-ink">
              <p className="font-bold text-status-danger">
                Langkah 1 dari 2 — Baca Peringatan
              </p>
              <ul className="mt-1.5 space-y-1 text-xs text-ink-secondary">
                <li>
                  • Seluruh data peserta, nilai, jawaban, dan log integritas sesi{' '}
                  <strong className="text-ink">{normalizedExpected}</strong> akan dihapus permanen.
                </li>
                <li>• Sesi ini tidak dapat dipulihkan atau dibuka kembali setelah dihapus.</li>
                <li>• Aktivitas sumber di Creator Studio tetap aman dan tidak ikut terhapus.</li>
              </ul>
            </div>

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={handleClose}
                className="min-h-[44px] rounded-xl border border-border-subtle bg-surface px-4 text-sm font-bold text-ink-secondary hover:bg-surface-panel"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="min-h-[44px] rounded-xl bg-status-danger px-4 text-sm font-bold text-white hover:opacity-90"
              >
                Lanjut ke Konfirmasi
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmitDelete(e)} className="mt-4 space-y-4">
            <p className="text-xs font-semibold text-ink-secondary">
              Langkah 2 dari 2 — Ketik Kode Aktivitas{' '}
              <strong className="font-display text-ink">{normalizedExpected}</strong> untuk
              mengonfirmasi penghapusan permanen.
            </p>

            <div>
              <label
                htmlFor="confirm-delete-code"
                className="block text-xs font-bold text-ink"
              >
                Konfirmasi Kode Aktivitas
              </label>
              <input
                id="confirm-delete-code"
                type="text"
                value={confirmCode}
                onChange={(e) => setConfirmCode(e.target.value)}
                placeholder={normalizedExpected}
                autoComplete="off"
                className="mt-1 h-11 w-full rounded-xl border border-border-subtle bg-surface-panel px-3 font-display text-sm font-bold uppercase tracking-wider text-ink"
              />
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="rounded-xl border border-status-danger/30 bg-status-danger/10 px-3 py-2 text-xs font-semibold text-status-danger"
              >
                {errorMessage}
              </div>
            )}

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => {
                  setStep(1)
                  setConfirmCode('')
                  setErrorMessage(null)
                }}
                className="min-h-[44px] rounded-xl border border-border-subtle bg-surface px-4 text-sm font-bold text-ink-secondary hover:bg-surface-panel"
              >
                Kembali
              </button>
              <button
                type="submit"
                disabled={!isCodeMatched || isDeleting}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-status-danger px-4 text-sm font-bold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Menghapus...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    <span>Hapus Permanen Data Sesi</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
