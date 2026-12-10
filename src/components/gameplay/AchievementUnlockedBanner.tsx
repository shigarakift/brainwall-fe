import { useEffect } from 'react'
import { X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import bottomLeftWavesSvg from '@/assets/gameplay/bottom-left-waves.svg'
import topRightWavesSvg from '@/assets/gameplay/top-right-waves.svg'
import trophySvg from '@/assets/gameplay/Trophy.svg'
import happyPng from '@/assets/gameplay/happy.png'
import sparkle1Svg from '@/assets/gameplay/sparkle-1.svg'
import sparkle2Svg from '@/assets/gameplay/sparkle-2.svg'
import type { AchievementUnlockedSpec } from '@/data/mockPart7'
import { playSoundEffect } from '@/utils/soundEngine'

interface AchievementUnlockedBannerProps {
  achievement: AchievementUnlockedSpec
  onClose?: () => void
  onAction?: () => void
  variant?: 'toast' | 'inline'
}

export function AchievementUnlockedBanner({
  achievement,
  onClose,
  onAction,
  variant = 'toast',
}: AchievementUnlockedBannerProps) {
  const navigate = useNavigate()

  useEffect(() => {
    if (variant === 'toast') {
      playSoundEffect('achievement')
    }
  }, [achievement.id, variant])

  const handleAction = () => {
    if (onAction) {
      onAction()
    } else {
      navigate('/portal/achievements')
    }
    onClose?.()
  }

  return (
    <div
      role={variant === 'toast' ? 'status' : undefined}
      className={
        variant === 'toast'
          ? 'fixed bottom-5 right-5 z-50 w-[min(392px,calc(100vw-2rem))] animate-in fade-in slide-in-from-bottom-4 duration-300'
          : 'w-full max-w-[392px]'
      }
    >
      <div className="relative overflow-hidden rounded-[20px] bg-[#EEF6FF] px-5 py-4 shadow-[0_18px_42px_rgba(9,36,119,0.26)] ring-1 ring-white/80">
        {/* Background Figma waves */}
        <img
          src={topRightWavesSvg}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-0 h-[140px] w-auto"
        />
        <img
          src={bottomLeftWavesSvg}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 h-[145px] w-auto"
        />
        <img
          src={sparkle1Svg}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-3.5 w-[20px]"
        />

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup notifikasi pencapaian"
            className="absolute right-3 top-3 z-20 flex size-7 items-center justify-center rounded-full bg-gradient-to-b from-[#ff5371] to-[#e9355d] text-white shadow-xs transition-transform hover:scale-105"
          >
            <X className="size-3.5 stroke-[2.6]" />
          </button>
        )}

        <div className="relative z-10 flex items-center gap-3.5">
          {/* Chibi Mascot */}
          <div className="relative shrink-0">
            <img
              src={happyPng}
              alt="Maskot Brainwall"
              className="h-[108px] w-[108px] object-contain"
            />
            <img
              src={sparkle2Svg}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -right-1 top-1 w-5"
            />
          </div>

          <div className="min-w-0 flex-1 pr-2">
            <div className="flex items-center gap-2">
              <img src={trophySvg} alt="" aria-hidden="true" className="h-8 w-8 shrink-0" />
              <span className="inline-flex items-center rounded-full bg-[#fff0b3] px-2.5 py-0.5 font-display text-[11px] font-extrabold text-[#76581a]">
                {achievement.xpReward}
              </span>
            </div>

            <h3 className="mt-1.5 font-display text-[18px] font-extrabold leading-tight text-[#172964]">
              {achievement.badgeTitle}
            </h3>
            <p className="mt-1 font-display text-[12px] font-semibold leading-snug text-[#172964]/85">
              {achievement.subtitle}
            </p>

            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={handleAction}
                className="inline-flex h-[36px] items-center justify-center rounded-[10px] bg-gradient-to-b from-[#2c80f9] to-[#105bfa] px-4 font-display text-[12px] font-extrabold text-white shadow-sm hover:brightness-105"
              >
                {achievement.actionLabel ?? 'Lihat Pencapaian'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
