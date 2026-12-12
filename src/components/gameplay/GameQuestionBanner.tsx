import type { ReactNode } from 'react'
import { ArrowRight, Flag } from 'lucide-react'
import lightGameSvg from '@/assets/gameplay/light-game.svg'
import maskotGamePng from '@/assets/gameplay/maskot-game.png'
import openBookGameSvg from '@/assets/gameplay/open-book-game.svg'
import questionGameSvg from '@/assets/gameplay/question-game.svg'
import sparkle1Svg from '@/assets/gameplay/sparkle-1.svg'

interface GameQuestionBannerProps {
  badgeLabel?: ReactNode
  children: ReactNode
  className?: string
  sectionClassName?: string
  cardClassName?: string
  showMascot?: boolean
  illustration?: 'light' | 'book' | 'question' | 'none'
  illustrationClassName?: string
  borderTone?: 'default' | 'correct' | 'wrong'
}

const ILLUSTRATION_MAP = {
  light: lightGameSvg,
  book: openBookGameSvg,
  question: questionGameSvg,
} as const

const BANNER_BORDER_STYLES: Record<'default' | 'correct' | 'wrong', string> = {
  default: 'border-white/85 shadow-[0_20px_48px_rgba(6,38,148,0.22)]',
  correct:
    'border-[#16c779] shadow-[0_0_0_6px_rgba(22,199,121,0.24),0_20px_48px_rgba(14,159,78,0.3)]',
  wrong:
    'border-[#ff476c] shadow-[0_0_0_6px_rgba(255,71,108,0.24),0_20px_48px_rgba(233,53,93,0.3)]',
}

export function GameQuestionBanner({
  badgeLabel,
  children,
  className = '',
  sectionClassName = '',
  cardClassName = 'px-4 pb-5 pt-7 sm:px-11 sm:pb-9 sm:pt-14',
  showMascot = true,
  illustration = 'none',
  illustrationClassName = '',
  borderTone = 'default',
}: GameQuestionBannerProps) {
  const extraIllustration = illustration !== 'none' ? ILLUSTRATION_MAP[illustration] : null

  return (
    <div className={`relative ${showMascot ? 'pt-6 sm:pt-10' : 'pt-5 sm:pt-7'} ${className}`}>
      {/* Peeking Mascot + Yellow Rays (Exact section-soal-game.png top-left) */}
      {showMascot && (
        <>
          <img
            src={maskotGamePng}
            alt="Maskot Brainwall"
            className="pointer-events-none absolute -left-1 top-[-4px] z-20 h-[54px] w-auto select-none object-contain drop-shadow-[0_6px_14px_rgba(6,44,179,0.22)] sm:-left-3 sm:top-[-22px] sm:h-[112px]"
          />
          {/* Two yellow slanted rays next to mascot */}
          <svg
            viewBox="0 0 44 40"
            className="pointer-events-none absolute left-[48px] top-[-4px] z-20 h-[18px] w-[22px] sm:left-[108px] sm:top-[-12px] sm:h-[38px] sm:w-[42px]"
            fill="none"
            aria-hidden="true"
          >
            <rect
              x="4"
              y="18"
              width="24"
              height="6.5"
              rx="3.25"
              transform="rotate(-55 4 18)"
              fill="#FFD14D"
            />
            <rect
              x="16"
              y="26"
              width="22"
              height="6.5"
              rx="3.25"
              transform="rotate(-18 16 26)"
              fill="#FFD14D"
            />
          </svg>
        </>
      )}

      {/* Subtle sky-blue horizontal wave lines above left & right edges */}
      <svg
        viewBox="0 0 110 10"
        className="pointer-events-none absolute left-[18%] top-[22px] hidden h-[8px] w-[96px] sm:block"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M2 5C22 7.5 42 3 64 5C82 6.8 96 4 108 5"
          stroke="#9CC6FF"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
      <svg
        viewBox="0 0 80 10"
        className="pointer-events-none absolute right-[3%] top-[20px] hidden h-[8px] w-[72px] sm:block"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M2 6C24 2.5 52 2.5 78 6"
          stroke="#9CC6FF"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>

      {/* Main Ice-Blue Banner Surface */}
      <section
        className={`relative rounded-[20px] border-[2.5px] bg-gradient-to-b from-[#f9fbff] via-[#eff5ff] to-[#e3edff] transition-all duration-300 sm:rounded-[28px] sm:border-[3px] ${BANNER_BORDER_STYLES[borderTone]} ${sectionClassName}`}
      >
        {/* Top-Center Floating Blue Pill */}
        {badgeLabel && (
          <div className="absolute left-1/2 top-0 z-20 -translate-x-1/2 -translate-y-1/2">
            <div className="inline-flex min-h-[32px] items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-b from-[#2371ff] to-[#0852f5] px-3.5 py-1 font-display text-[12px] font-bold text-white shadow-[0_10px_22px_rgba(8,82,245,0.34)] ring-1 ring-white/25 sm:min-h-[48px] sm:min-w-[252px] sm:gap-2 sm:px-7 sm:py-2 sm:text-[18px]">
              {badgeLabel}
            </div>
          </div>
        )}

        {/* Clipped Decorative Layer Inside Card */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[20px] sm:rounded-[28px]" aria-hidden="true">
          {/* Top-left subtle white corner sheen under mascot hands */}
          {showMascot && (
            <div
              className="absolute -left-2 -top-2 h-[64px] w-[116px] bg-white/75 sm:h-[88px] sm:w-[164px]"
              style={{ clipPath: 'polygon(0 0, 100% 0, 82% 72%, 0 100%)' }}
            />
          )}

          {/* Bottom-left soft wave hill */}
          <svg
            viewBox="0 0 160 72"
            className="absolute bottom-0 left-0 h-[56px] w-[132px] sm:h-[68px] sm:w-[156px]"
            fill="none"
          >
            <path
              d="M0 18C28 14 58 26 88 52C102 64 114 72 132 72H0V18Z"
              fill="#D6E6FF"
              fillOpacity="0.72"
            />
          </svg>

          {/* Bottom-right soft wave hill */}
          <svg
            viewBox="0 0 210 92"
            className="absolute bottom-0 right-0 h-[68px] w-[164px] sm:h-[86px] sm:w-[200px]"
            fill="none"
          >
            <path
              d="M210 10C172 10 142 26 112 52C88 73 56 84 22 92H210V10Z"
              fill="#CFE2FF"
              fillOpacity="0.75"
            />
          </svg>

          {/* Top-right vibrant blue burst streaks */}
          <svg
            viewBox="0 0 42 40"
            className="absolute right-[14%] top-6 h-[28px] w-[30px] sm:right-[15%] sm:top-7 sm:h-[32px] sm:w-[34px]"
            fill="none"
          >
            <rect
              x="4"
              y="22"
              width="20"
              height="6"
              rx="3"
              transform="rotate(-58 4 22)"
              fill="#1966FF"
            />
            <rect
              x="14"
              y="28"
              width="19"
              height="6"
              rx="3"
              transform="rotate(-18 14 28)"
              fill="#1966FF"
            />
          </svg>

          {/* Top-right double light-blue sparkles */}
          <img
            src={sparkle1Svg}
            alt=""
            className="absolute right-10 top-5 h-[26px] w-[26px] sm:right-12 sm:top-6 sm:h-[30px] sm:w-[30px]"
          />
          <img
            src={sparkle1Svg}
            alt=""
            className="absolute right-4 top-12 h-[18px] w-[18px] sm:right-5 sm:top-14 sm:h-[22px] sm:w-[22px]"
          />

          {/* Optional additional all-component SVG illustration */}
          {extraIllustration && (
            <img
              src={extraIllustration}
              alt=""
              className={`absolute bottom-1.5 right-2.5 h-[48px] w-auto opacity-45 sm:bottom-2 sm:right-4 sm:h-[86px] sm:opacity-55 ${illustrationClassName}`}
            />
          )}
        </div>

        {/* Main Card Body */}
        <div className={`relative z-10 ${cardClassName}`}>{children}</div>
      </section>
    </div>
  )
}

interface GameSurrenderButtonProps {
  onClick?: () => void
  label?: string
  disabled?: boolean
  className?: string
}

export function GameSurrenderButton({
  onClick,
  label = 'Menyerah',
  disabled = false,
  className = '',
}: GameSurrenderButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-[14px] bg-gradient-to-b from-[#ff5376] to-[#ec355c] px-4 font-display text-[15px] font-bold text-white shadow-[0_10px_22px_rgba(236,53,92,0.34)] transition-all hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0 disabled:opacity-55 sm:h-[52px] sm:gap-2.5 sm:px-7 sm:text-[17px] ${className}`}
    >
      <Flag className="size-[19px] shrink-0 fill-current" aria-hidden="true" />
      <span>{label}</span>
    </button>
  )
}

interface GameNextButtonProps {
  onClick?: () => void
  label?: string
  disabled?: boolean
  variant?: 'blue' | 'emerald'
  className?: string
}

export function GameNextButton({
  onClick,
  label = 'Selanjutnya',
  disabled = false,
  variant = 'blue',
  className = '',
}: GameNextButtonProps) {
  const colorStyles =
    variant === 'emerald'
      ? 'bg-gradient-to-b from-[#20ca89] to-[#129b73] shadow-[0_10px_22px_rgba(18,155,115,0.34)]'
      : 'bg-gradient-to-b from-[#2372ff] to-[#0853f6] shadow-[0_10px_22px_rgba(8,83,246,0.36)]'

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-[14px] px-4 font-display text-[15px] font-bold text-white transition-all hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0 disabled:opacity-55 sm:h-[52px] sm:gap-2.5 sm:px-7 sm:text-[17px] ${colorStyles} ${className}`}
    >
      <span>{label}</span>
      <ArrowRight className="size-[19px] shrink-0 stroke-[2.5]" aria-hidden="true" />
    </button>
  )
}

export function GameBottomDashes() {
  return (
    <div
      className="pointer-events-none mx-auto mt-1 flex w-full max-w-[420px] items-center justify-between px-4"
      aria-hidden="true"
    >
      <span className="h-[2.5px] w-8 rounded-full bg-[#9ec6ff]/80" />
      <span className="h-[2.5px] w-8 rounded-full bg-[#9ec6ff]/80" />
    </div>
  )
}
