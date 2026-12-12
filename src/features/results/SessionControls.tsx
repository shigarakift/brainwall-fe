import { useState } from 'react'
import {
  AlertTriangle,
  Check,
  Clock,
  Copy,
  Lock,
  Power,
  QrCode,
  Unlock,
  X,
} from 'lucide-react'
import { formatWib } from '@/lib/csv/export'
import { getErrorMessage } from '@/lib/microcopy/errors'
import {
  SetSessionStatusDataSchema,
  type SessionStatus,
  type SetSessionStatusData,
} from '@/lib/rpc/contract'
import { rpc } from '@/lib/rpc'

export interface SessionControlsProps {
  sessionId: string
  kode: string
  title?: string
  status: SessionStatus
  expiresAt?: string | null
  baseUrl?: string
  onStatusChanged?: (data: SetSessionStatusData) => void
  onOpenShare?: () => void
}

const STATUS_BADGE: Record<
  SessionStatus,
  { label: string; className: string }
> = {
  open: {
    label: 'Terbuka',
    className: 'border-brand-border bg-brand-tint text-brand',
  },
  closed: {
    label: 'Ditutup Sementara',
    className: 'border-border-subtle bg-surface-panel text-ink-secondary',
  },
  ended: {
    label: 'Selesai',
    className: 'border-status-danger/30 bg-status-danger/10 text-status-danger',
  },
}

export function SessionControls({
  sessionId,
  kode,
  title = 'Sesi Aktivitas',
  status,
  expiresAt = null,
  baseUrl,
  onStatusChanged,
  onOpenShare,
}: SessionControlsProps) {
  const [busyAction, setBusyAction] = useState<SessionStatus | null>(null)
  const [confirmEndOpen, setConfirmEndOpen] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const badge = STATUS_BADGE[status]
  const isEnded = status === 'ended'
  const isSubmitting = busyAction !== null

  const origin =
    baseUrl ??
    (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173')
  const normalizedCode = kode.trim().toUpperCase()
  const joinUrl = `${origin.replace(/\/$/, '')}/join/${normalizedCode}`

  const handleTransition = async (nextStatus: SessionStatus) => {
    if (isSubmitting) return
    setErrorMessage(null)
    setBusyAction(nextStatus)

    try {
      const result = await rpc(
        'set_session_status',
        {
          p_session_id: sessionId,
          p_status: nextStatus,
        },
        SetSessionStatusDataSchema,
      )

      if (!result.ok) {
        const msg =
          result.error.error_code === 'INVALID_TRANSITION'
            ? result.error.message_id || getErrorMessage('INVALID_TRANSITION', 'guru')
            : result.error.message_id || getErrorMessage(result.error.error_code, 'guru')
        setErrorMessage(msg)
        return
      }

      setConfirmEndOpen(false)
      onStatusChanged?.(result.data)
    } finally {
      setBusyAction(null)
    }
  }

  const handleShareClick = () => {
    if (onOpenShare) {
      onOpenShare()
      return
    }
    setShareOpen(true)
  }

  const handleCopyJoinLink = async () => {
    try {
      await navigator.clipboard?.writeText(joinUrl)
      setCopiedLink(true)
      window.setTimeout(() => setCopiedLink(false), 2000)
    } catch {
      setCopiedLink(false)
    }
  }

  return (
    <section
      aria-label="Kontrol Status Sesi"
      className="rounded-2xl border border-border-subtle bg-surface p-4 shadow-bw-card"
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${badge.className}`}
            >
              Status: {badge.label}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink-secondary">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                Kedaluwarsa: {expiresAt ? `${formatWib(expiresAt)} WIB` : 'Tidak dibatasi'}
              </span>
            </span>
          </div>

          <p className="text-xs text-ink-secondary">
            {isEnded
              ? 'Sesi telah berakhir permanen dan tidak dapat dibuka kembali.'
              : 'Menutup sesi memberi masa tenggang (grace 10 menit) bagi peserta yang masih mengerjakan agar dapat menyelesaikan pengumpulan.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {status === 'open' && (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => void handleTransition('closed')}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border-subtle bg-surface px-3.5 text-sm font-bold text-ink hover:bg-surface-panel disabled:opacity-60"
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
              <span>{busyAction === 'closed' ? 'Menutup...' : 'Tutup Sesi'}</span>
            </button>
          )}

          {status === 'closed' && (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => void handleTransition('open')}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-brand-border bg-brand-tint px-3.5 text-sm font-bold text-brand hover:bg-brand/15 disabled:opacity-60"
            >
              <Unlock className="h-4 w-4" aria-hidden="true" />
              <span>{busyAction === 'open' ? 'Membuka...' : 'Buka Kembali'}</span>
            </button>
          )}

          <button
            type="button"
            disabled={isEnded || isSubmitting}
            onClick={() => setConfirmEndOpen(true)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-status-danger/30 bg-status-danger/10 px-3.5 text-sm font-bold text-status-danger hover:bg-status-danger/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Power className="h-4 w-4" aria-hidden="true" />
            <span>Akhiri Sesi Sekarang</span>
          </button>

          <button
            type="button"
            onClick={handleShareClick}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-brand px-4 text-sm font-bold text-white hover:bg-brand-hover"
          >
            <QrCode className="h-4 w-4" aria-hidden="true" />
            <span>Bagikan &amp; QR</span>
          </button>
        </div>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="mt-3 rounded-xl border border-status-danger/30 bg-status-danger/10 px-3.5 py-2 text-sm font-semibold text-status-danger"
        >
          {errorMessage}
        </div>
      )}

      {/* Modal Konfirmasi Akhiri Sesi */}
      {confirmEndOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="end-session-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-border-subtle bg-surface p-6 shadow-bw-card">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-status-danger/10 text-status-danger">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3
                  id="end-session-dialog-title"
                  className="font-display text-base font-bold text-ink"
                >
                  Akhiri Sesi Sekarang?
                </h3>
                <p className="mt-1 text-sm text-ink-secondary">
                  Tindakan ini bersifat permanen. Semua attempt aktif yang masih berjalan akan
                  langsung ditutup sebagai <strong>auto_submitted</strong> dan sesi tidak bisa
                  dibuka kembali.
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setConfirmEndOpen(false)}
                className="min-h-[44px] rounded-xl border border-border-subtle bg-surface px-4 text-sm font-bold text-ink-secondary hover:bg-surface-panel"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => void handleTransition('ended')}
                className="min-h-[44px] rounded-xl bg-status-danger px-4 text-sm font-bold text-white hover:opacity-90 disabled:opacity-60"
              >
                {busyAction === 'ended' ? 'Mengakhiri...' : 'Ya, Akhiri Sesi'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SharePanel & QR Bawaan (bila tidak memakai modal eksternal) */}
      {shareOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="share-session-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-border-subtle bg-surface p-6 shadow-bw-card">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 id="share-session-title" className="font-display text-lg font-bold text-ink">
                  Bagikan Kode &amp; Tautan Sesi
                </h3>
                <p className="text-xs font-semibold text-ink-secondary">{title}</p>
              </div>
              <button
                type="button"
                aria-label="Tutup panel bagikan"
                onClick={() => setShareOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border-subtle text-ink-secondary hover:bg-surface-panel"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 rounded-xl border border-brand-border bg-brand-tint p-4 text-center">
              <p className="text-xs font-bold uppercase tracking-wide text-ink-secondary">
                Kode Aktivitas
              </p>
              <p className="mt-1 font-display text-3xl font-extrabold tracking-widest text-brand">
                {normalizedCode}
              </p>
            </div>

            <div className="mt-4 flex items-center gap-2">
              <input
                type="text"
                readOnly
                aria-label="Tautan bergabung sesi"
                value={joinUrl}
                className="h-11 flex-1 rounded-xl border border-border-subtle bg-surface-panel px-3 text-xs font-semibold text-ink"
              />
              <button
                type="button"
                onClick={() => void handleCopyJoinLink()}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-brand px-3.5 text-xs font-bold text-white hover:bg-brand-hover"
              >
                {copiedLink ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Salin</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
