import type { ReactNode } from 'react'
import { LogOut } from 'lucide-react'

interface GameShellProps {
  currentItem: number
  totalItems: number
  onExit: () => void
  timerSlot?: ReactNode
  bannerSlot?: ReactNode
  children: ReactNode
}

export function GameShell({
  currentItem,
  totalItems,
  onExit,
  timerSlot,
  bannerSlot,
  children,
}: GameShellProps) {
  const safeTotal = Math.max(1, totalItems)
  const clampedCurrent = Math.min(Math.max(0, currentItem), safeTotal)
  const percent = Math.round((clampedCurrent / safeTotal) * 100)

  return (
    <div
      data-arena-shell="true"
      className="flex min-h-dvh w-full flex-col bg-surface-landing text-ink"
    >
      <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between gap-3 border-b border-border-subtle bg-surface px-3 sm:px-6">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 rounded-md px-2.5 text-sm font-semibold text-ink-secondary transition-colors hover:bg-surface-landing hover:text-ink"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>Keluar</span>
        </button>

        <div className="flex min-w-0 flex-1 flex-col items-center gap-1">
          <span className="tabular text-xs font-bold text-ink-secondary sm:text-sm">
            Soal {clampedCurrent} dari {safeTotal}
          </span>
          <div
            role="progressbar"
            aria-valuenow={clampedCurrent}
            aria-valuemin={0}
            aria-valuemax={safeTotal}
            aria-label={`Progres soal ${clampedCurrent} dari ${safeTotal}`}
            className="h-2 w-full max-w-xs overflow-hidden rounded-full bg-border-subtle"
          >
            <div
              className="h-full rounded-full bg-brand transition-all duration-200"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>

        <div className="flex min-w-[44px] items-center justify-end">{timerSlot}</div>
      </header>

      {bannerSlot ? <div className="w-full px-3 pt-2 sm:px-6">{bannerSlot}</div> : null}

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-3 py-4 sm:px-6">
        {children}
      </main>
    </div>
  )
}
