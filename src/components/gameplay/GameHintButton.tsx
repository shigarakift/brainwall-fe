import { Lightbulb } from 'lucide-react'
import { playSoundEffect } from '@/utils/soundEngine'

interface GameHintButtonProps {
  onClick?: () => void
  label?: string
  count?: number
  disabled?: boolean
  size?: 'sm' | 'md'
  className?: string
}

export function GameHintButton({
  onClick,
  label = 'Hint',
  count,
  disabled = false,
  size = 'md',
  className = '',
}: GameHintButtonProps) {
  const isSmall = size === 'sm'
  const isDepleted = disabled || (count !== undefined && count <= 0)

  return (
    <button
      type="button"
      disabled={isDepleted}
      onClick={() => {
        playSoundEffect('tips')
        onClick?.()
      }}
      className={`group inline-flex items-center justify-between gap-3 rounded-[14px] border border-[#fff2b2] bg-gradient-to-b from-[#ffe476] via-[#ffd13b] to-[#f4b100] font-display font-extrabold text-[#5c3600] shadow-[0_6px_16px_rgba(229,154,0,0.28),inset_0_1px_0_rgba(255,255,255,0.65)] transition-all hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-55 ${
        isSmall ? 'h-[44px] px-3.5 text-[14px]' : 'h-[52px] px-4 text-[16px]'
      } ${className}`}
    >
      <span className="flex items-center gap-2.5">
        <span
          className={`flex shrink-0 items-center justify-center rounded-[10px] bg-white/85 text-[#c77700] shadow-xs transition-transform group-hover:scale-105 ${
            isSmall ? 'size-7' : 'size-8'
          }`}
        >
          <Lightbulb className={isSmall ? 'size-4 stroke-[2.5]' : 'size-[18px] stroke-[2.5]'} aria-hidden="true" />
        </span>
        <span className="tracking-tight">{label}</span>
      </span>

      {count !== undefined && (
        <span
          className={`flex shrink-0 items-center justify-center rounded-[9px] bg-white/95 font-display font-extrabold text-[#a15e00] shadow-xs ${
            isSmall ? 'h-[26px] min-w-[28px] px-1.5 text-[13px]' : 'h-[30px] min-w-[34px] px-2 text-[14px]'
          }`}
        >
          {count}
        </span>
      )}
    </button>
  )
}

