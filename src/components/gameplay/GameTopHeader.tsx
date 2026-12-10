import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Trophy, Volume2, VolumeX } from 'lucide-react'
import logoMarkHeaderSvg from '@/assets/brand/logo-mark-header.svg'
import { usePreview } from '@/context/PreviewContext'

interface GameTopHeaderProps {
  logoTo: string
  score: number
  timerLabel?: string
  timerValue?: string
  timerFinished?: boolean
  paused?: boolean
  onTogglePause?: () => void
  helperHint?: string
  onToggleMenu: () => void
  menuAriaLabel?: string
  onToggleFullscreen: () => void
  menuContent?: ReactNode
}

export function GameTopHeader({
  logoTo,
  score,
  onToggleMenu,
  menuAriaLabel = 'Navigasi permainan',
  onToggleFullscreen,
  menuContent,
}: GameTopHeaderProps) {
  const { answerFeedback, musicEnabled, toggleMusic } = usePreview()
  const [scoreFlash, setScoreFlash] = useState<{ id: number; isCorrect: boolean } | null>(null)
  const prevScoreRef = useRef(score)
  const flashTimerRef = useRef<number | null>(null)

  const triggerScoreFlash = (isCorrect: boolean, id: number) => {
    setScoreFlash({ id, isCorrect })
    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current)
    }
    flashTimerRef.current = window.setTimeout(() => {
      setScoreFlash((prev) => (prev?.id === id ? null : prev))
      flashTimerRef.current = null
    }, 1600)
  }

  useEffect(() => {
    if (answerFeedback) {
      prevScoreRef.current = score
      triggerScoreFlash(answerFeedback.isCorrect, answerFeedback.id)
    }
  }, [answerFeedback])

  useEffect(() => {
    if (score !== prevScoreRef.current) {
      const isCorrect = score > prevScoreRef.current
      prevScoreRef.current = score
      triggerScoreFlash(isCorrect, Date.now() + Math.random())
    }
  }, [score])

  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current)
      }
    }
  }, [])

  return (
    <header className="relative z-30 w-full border-b border-white/15 bg-[#061c5c]/75 backdrop-blur-md shadow-[0_4px_20px_rgba(4,20,76,0.22)]">
      <div className="mx-auto flex h-[54px] w-full max-w-[1640px] items-center justify-between gap-3 px-4 sm:px-6">
        {/* Left: Compact Brainwall Brand + Clean Score Pill */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <Link
            to={logoTo}
            aria-label="Kembali ke beranda Brainwall"
            className="group inline-flex items-center gap-2 rounded-[9px] px-1.5 py-1 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <img
              src={logoMarkHeaderSvg}
              alt="Brainwall"
              className="h-[24px] w-auto shrink-0 brightness-0 invert transition-transform duration-200 group-hover:scale-105"
            />
            <span className="hidden font-display text-[15px] font-extrabold tracking-tight text-white sm:inline">
              Brainwall
            </span>
          </Link>

          <span className="h-4 w-px bg-white/18" aria-hidden="true" />

          <div
            className={`relative flex h-[32px] items-center gap-1.5 rounded-[8px] border px-2.5 transition-all duration-300 ${
              scoreFlash
                ? scoreFlash.isCorrect
                  ? 'border-[#34d399]/75 bg-[#0e9f4e]/35 text-white shadow-[0_0_12px_rgba(52,211,153,0.35)]'
                  : 'animate-auth-shake border-[#fb7185]/75 bg-[#ff3d64]/35 text-white shadow-[0_0_12px_rgba(251,113,133,0.35)]'
                : 'border-white/15 bg-white/10 text-white'
            }`}
            title="Skor saat ini"
          >
            <Trophy
              className={`size-3.5 shrink-0 ${
                scoreFlash
                  ? scoreFlash.isCorrect
                    ? 'text-[#6ee7b7]'
                    : 'text-[#fda4af]'
                  : 'text-[#ffd45c]'
              }`}
              aria-hidden="true"
            />
            <span className="font-display text-[11px] font-bold uppercase tracking-[0.06em] text-white/75">
              Skor
            </span>
            <span
              className={`font-display text-[14px] font-extrabold leading-none tabular-nums transition-transform duration-300 ${
                scoreFlash?.isCorrect ? 'scale-110 text-[#a7f3d0]' : ''
              }`}
            >
              {score}
            </span>

            {scoreFlash && (
              <span
                key={scoreFlash.id}
                className={`animate-score-delta pointer-events-none absolute -right-2.5 -top-2.5 z-10 rounded-full px-1.5 py-0.5 font-display text-[10px] font-extrabold leading-none shadow-xs ${
                  scoreFlash.isCorrect
                    ? 'bg-[#10b981] text-white'
                    : 'bg-[#f43f5e] text-white'
                }`}
              >
                {scoreFlash.isCorrect ? '+10' : '−5'}
              </span>
            )}
          </div>
        </div>

        {/* Right: Clean Compact Action Controls (Audio, Menu, Fullscreen) */}
        <div className="relative flex items-center gap-2">
          <button
            type="button"
            onClick={toggleMusic}
            aria-pressed={musicEnabled}
            aria-label={musicEnabled ? 'Matikan musik latar' : 'Aktifkan musik latar'}
            title={musicEnabled ? 'Musik Latar: Hidup (Klik untuk matikan)' : 'Musik Latar: Mati (Klik untuk hidupkan)'}
            className={`relative flex size-9 items-center justify-center rounded-[9px] border transition-all hover:scale-[1.03] ${
              musicEnabled
                ? 'border-[#60a5fa]/50 bg-[#246bfd]/85 text-white shadow-[0_4px_12px_rgba(36,107,253,0.35)] hover:bg-[#246bfd]'
                : 'border-white/15 bg-white/10 text-white/80 hover:bg-white/18 hover:text-white'
            }`}
          >
            {musicEnabled ? (
              <Volume2 className="size-[17px] stroke-[2.2]" aria-hidden="true" />
            ) : (
              <VolumeX className="size-[17px] stroke-[2.2]" aria-hidden="true" />
            )}
            <span
              aria-hidden="true"
              className={`absolute right-1 top-1 size-1.5 rounded-full ${
                musicEnabled ? 'bg-[#34d399] shadow-[0_0_5px_rgba(52,211,153,0.9)]' : 'bg-white/40'
              }`}
            />
          </button>

          <button
            type="button"
            onClick={onToggleMenu}
            aria-label={menuAriaLabel}
            title="Menu permainan"
            className="flex size-9 flex-col items-center justify-center gap-[3.5px] rounded-[9px] border border-white/15 bg-white/12 text-white transition-all hover:bg-white/22"
          >
            <span className="h-[2px] w-[16px] rounded-full bg-white" />
            <span className="h-[2px] w-[16px] rounded-full bg-white" />
            <span className="h-[2px] w-[16px] rounded-full bg-white" />
          </button>

          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-label="Layar penuh"
            title="Layar penuh"
            className="flex size-9 items-center justify-center rounded-[9px] border border-white/15 bg-white/12 text-white transition-all hover:bg-white/22"
          >
            <svg viewBox="0 0 24 24" className="size-[17px]" fill="none" aria-hidden="true">
              <path
                d="M4 9V4H9M20 9V4H15M4 15V20H9M20 15V20H15"
                stroke="currentColor"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          {menuContent}
        </div>
      </div>
    </header>
  )
}
