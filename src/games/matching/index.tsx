import type { GameEngineProps } from '@/games/types'

export default function MatchingEnginePlaceholder({
  payload,
}: GameEngineProps<unknown, unknown>) {
  void payload
  return (
    <div className="mx-auto max-w-md rounded-xl border border-border-subtle bg-surface p-6 text-center shadow-bw-card">
      <p className="font-display text-base font-bold text-ink">
        Engine Matching Pairs siap disambungkan
      </p>
      <p className="mt-1 text-sm text-ink-secondary">
        Modul permainan akan dimuat di kerangka arena ini.
      </p>
    </div>
  )
}
