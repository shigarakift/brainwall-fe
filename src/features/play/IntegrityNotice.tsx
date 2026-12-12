import { ShieldCheck } from 'lucide-react'
import type { IntegrityLevel } from '@/lib/rpc/contract'

interface IntegrityNoticeProps {
  level: IntegrityLevel
  onConfirm: () => void
}

export function IntegrityNotice({ level, onConfirm }: IntegrityNoticeProps) {
  if (level === 'off') {
    return null
  }

  return (
    <section
      aria-labelledby="integrity-notice-title"
      className="mx-auto my-6 w-full max-w-lg rounded-2xl border border-border-subtle bg-surface p-6 shadow-bw-card"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-tint text-brand">
          <ShieldCheck className="h-6 w-6" aria-hidden="true" />
        </div>
        <div>
          <h1 id="integrity-notice-title" className="font-display text-lg font-bold text-ink">
            Pemberitahuan Sebelum Bermain
          </h1>
          <p className="text-xs font-semibold text-ink-secondary">
            Mode Pemantauan: {level === 'ketat' ? 'Ketat' : 'Standar'}
          </p>
        </div>
      </div>

      <ul className="mt-4 space-y-2 text-sm text-ink-secondary">
        <li>
          • Selama aktivitas berlangsung, perpindahan tab atau jendela browser dicatat untuk
          diketahui guru.
        </li>
        {level === 'ketat' ? (
          <li>
            • Pada Mode Ketat, pelanggaran berulang setelah peringatan resmi dapat mengirim jawaban
            secara otomatis.
          </li>
        ) : null}
        <li>
          • Brainwall tidak pernah mengakses atau meminta izin kamera, mikrofon, lokasi, maupun
          rekaman layar perangkatmu.
        </li>
      </ul>

      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={onConfirm}
          className="min-h-[44px] w-full rounded-xl bg-brand px-5 text-sm font-bold text-white transition-colors hover:bg-brand-hover sm:w-auto"
        >
          Mengerti &amp; Mulai
        </button>
      </div>
    </section>
  )
}
