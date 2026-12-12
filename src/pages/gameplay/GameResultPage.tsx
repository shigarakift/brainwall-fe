import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  BarChart3,
  CheckCircle2,
  Clock,
  RotateCcw,
  Sparkles,
  Star,
  Target,
  XCircle,
} from 'lucide-react'
import happyPng from '@/assets/gameplay/happy.png'
import { GameplayStage } from '@/components/gameplay/GameplayStage'
import { useAppData } from '@/context/AppDataContext'
import { usePreview } from '@/context/PreviewContext'
import { DEFAULT_GAME_RESULT_SUMMARY, MASCOT_DIALOG_SPECS } from '@/data/mockPart6'
import { playSoundEffect } from '@/utils/soundEngine'

export function GameResultPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { openMascotDialog } = usePreview()
  const { awardXp, levelInfo } = useAppData()
  const stateSummary = location.state as Partial<typeof DEFAULT_GAME_RESULT_SUMMARY> | null
  const r = { ...DEFAULT_GAME_RESULT_SUMMARY, ...(stateSummary ?? {}) }
  const [displayScore, setDisplayScore] = useState(0)
  const earnedXp = Math.max(35, r.correctCount * 15 + 25)
  const xpAwardedRef = useRef(false)
  const [xpRewardMeta, setXpRewardMeta] = useState<{
    leveledUp: boolean
    newLevel: number
    newlyUnlockedBadges: string[]
  } | null>(null)

  useEffect(() => {
    playSoundEffect('game-done')
    if (!xpAwardedRef.current) {
      xpAwardedRef.current = true
      const reward = awardXp(earnedXp, { reason: r.modeTitle, completedQuiz: true })
      setXpRewardMeta({
        leveledUp: reward.leveledUp,
        newLevel: reward.newLevel,
        newlyUnlockedBadges: reward.newlyUnlockedBadges,
      })
    }
  }, [awardXp, earnedXp, r.modeTitle])

  useEffect(() => {
    let rafId = 0
    const duration = 900
    const start = performance.now()
    const target = r.finalScore

    const tick = (now: number) => {
      const elapsed = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - elapsed, 3)
      setDisplayScore(Math.round(target * eased))
      if (elapsed < 1) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [r.finalScore])

  const statItems = [
    {
      val: String(r.correctCount),
      label: 'Jawaban benar',
      bg: '#e6f9f0',
      text: '#138252',
      icon: CheckCircle2,
      delay: '0.18s',
    },
    {
      val: String(r.wrongCount),
      label: 'Jawaban salah',
      bg: '#ffebf0',
      text: '#c8284b',
      icon: XCircle,
      delay: '0.26s',
    },
    {
      val: `${r.accuracyPct}%`,
      label: 'Akurasi',
      bg: '#e7f0ff',
      text: '#1f5eff',
      icon: Target,
      delay: '0.34s',
    },
    {
      val: r.durationLabel,
      label: 'Durasi bermain',
      bg: '#efeaff',
      text: '#6d4ae3',
      icon: Clock,
      delay: '0.42s',
    },
  ]

  return (
    <GameplayStage
      hideHeader
      score={r.finalScore}
      timerLabel="DURASI"
      timerValue={r.durationLabel}
      timerFinished
      helperHint="Sesi selesai. Kamu hebat!"
    >
      <div className="mx-auto flex w-full max-w-[1060px] flex-1 flex-col justify-center py-2 sm:min-h-[calc(100dvh-5rem)] sm:py-4">
        {/* Hero Header */}
        <div className="animate-auth-hero text-center text-white">
          <h1 className="font-display text-[28px] font-extrabold leading-tight tracking-tight drop-shadow-[0_6px_18px_rgba(9,36,119,0.25)] sm:text-[48px]">
            Permainan Selesai!
          </h1>
          <p className="mt-1 font-display text-[14.5px] font-semibold text-white/90 sm:mt-1.5 sm:text-[20px]">
            {r.modeTitle}
          </p>
        </div>

        {/* 2-Column Score Summary & Game Statistics */}
        <div className="mt-4 grid items-stretch gap-4 sm:mt-8 sm:gap-6 lg:grid-cols-[420px_minmax(0,1fr)]">
          {/* Ringkasan Skor */}
          <section className="animate-auth-panel relative flex flex-col justify-between overflow-hidden rounded-[22px] border border-white/80 bg-white p-5 text-center shadow-[0_24px_56px_rgba(9,36,119,0.26)] sm:rounded-[28px] sm:p-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#edf4ff] to-transparent"
            />

            <div className="relative z-10 flex flex-col items-center">
              <div className="relative mb-1.5 flex items-center justify-center sm:mb-2">
                <img
                  src={happyPng}
                  alt="Maskot Brainwall Merayakan Skor"
                  className="h-[88px] w-auto object-contain drop-shadow-[0_10px_18px_rgba(36,107,253,0.18)] sm:h-[112px]"
                />
              </div>

              <p className="font-display text-[12px] font-extrabold uppercase tracking-[0.14em] text-[#52658d] sm:text-[13px]">
                SKOR AKHIR
              </p>
              <div className="mt-1 flex items-baseline justify-center gap-2">
                <p className="font-display text-[64px] font-extrabold leading-none tabular-nums tracking-tight text-[#246bfd] sm:text-[96px]">
                  {displayScore}
                </p>
              </div>
              <p className="mt-1 font-display text-[16px] font-bold text-[#52658d] sm:text-[19px]">poin</p>
            </div>

            <div className="relative z-10 mt-5 space-y-2.5">
              <div className="flex items-center justify-between rounded-[16px] border border-[#b9e8d3] bg-gradient-to-r from-[#e7faf1] to-[#f2fdf8] px-4 py-3 text-left">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-9 items-center justify-center rounded-[12px] bg-[#10b981] text-white shadow-2xs">
                    <Sparkles className="size-5" />
                  </span>
                  <div>
                    <p className="font-display text-[15px] font-extrabold text-[#0b6e4f]">
                      +{earnedXp} XP Didapat!
                    </p>
                    <p className="font-display text-[11.5px] font-semibold text-[#15805d]">
                      Lv.{levelInfo.level} • {levelInfo.title} ({levelInfo.remainingToNext} XP lagi ke Lv.{levelInfo.level + 1})
                    </p>
                  </div>
                </div>
              </div>

              {xpRewardMeta && xpRewardMeta.newlyUnlockedBadges.length > 0 && (
                <div className="rounded-[12px] bg-[#fff5dc] px-3.5 py-2 font-display text-[12px] font-extrabold text-[#9e6000]">
                  Badge Baru Terbuka: {xpRewardMeta.newlyUnlockedBadges.join(', ')}!
                </div>
              )}

              <div className="rounded-[18px] border border-[#dce8ff] bg-[#f5f9ff] px-5 py-4">
                <div className="inline-flex items-center gap-1.5 font-display text-[20px] font-extrabold text-[#102678]">
                  <Star className="size-5 fill-[#ffb800] text-[#ffb800]" />
                  <span>{r.encouragementTitle}</span>
                </div>
                <p className="mt-1 font-display text-[14px] font-medium text-[#52658d]">
                  {r.encouragementSub}
                </p>
              </div>
            </div>
          </section>

          {/* Statistik Permainan */}
          <section
            className="animate-auth-panel flex flex-col justify-between rounded-[22px] border border-white/80 bg-white p-5 shadow-[0_24px_56px_rgba(9,36,119,0.26)] sm:rounded-[28px] sm:p-7"
            style={{ animationDelay: '0.08s' }}
          >
            <div>
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-[12px] bg-[#246bfd] text-white shadow-2xs">
                  <BarChart3 className="size-5" strokeWidth={2.3} />
                </span>
                <h2 className="font-display text-[22px] font-extrabold text-[#102678]">
                  Ringkasan Permainan
                </h2>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {statItems.map((stat) => {
                  const StatIcon = stat.icon
                  return (
                    <div
                      key={stat.label}
                      className="animate-auth-panel flex flex-col items-center justify-center rounded-[16px] px-2.5 py-4 text-center transition-transform hover:-translate-y-0.5"
                      style={{
                        backgroundColor: stat.bg,
                        color: stat.text,
                        animationDelay: stat.delay,
                      }}
                    >
                      <StatIcon className="mb-2 size-6" strokeWidth={2.3} />
                      <p className="font-display text-[26px] font-extrabold leading-none tabular-nums">
                        {stat.val}
                      </p>
                      <p className="mt-1.5 font-display text-[11.5px] font-bold leading-tight">
                        {stat.label}
                      </p>
                    </div>
                  )
                })}
              </div>

              <div className="mt-6 rounded-[16px] border border-[#e6eeff] bg-[#f8fbff] p-4">
                <div className="flex items-center justify-between font-display text-[14px] font-extrabold text-[#102678]">
                  <span>Progres Soal</span>
                  <span className="text-[#246bfd]">
                    {r.totalQuestions} / {r.totalQuestions} soal terjawab
                  </span>
                </div>
                <div className="mt-2.5 h-3 w-full overflow-hidden rounded-full bg-[#dce7ff]">
                  <div className="animate-chart-bar h-full w-full rounded-full bg-gradient-to-r from-[#246bfd] to-[#4b8dff]" />
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-2.5 border-t border-[#e5edff] pt-4 font-display text-[14.5px]">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#52658d]">
                  {r.correctCount} benar × 10 poin
                </span>
                <span className="rounded-[8px] bg-[#e6f9f0] px-2.5 py-0.5 font-extrabold text-[#138252]">
                  +{r.correctCount * 10}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#52658d]">
                  {r.wrongCount} salah × (−5 poin)
                </span>
                <span className="rounded-[8px] bg-[#ffebf0] px-2.5 py-0.5 font-extrabold text-[#c8284b]">
                  −{r.wrongCount * 5}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-dashed border-[#d9e5fd] pt-2.5">
                <span className="font-bold text-[#102678]">Total Perolehan</span>
                <span className="font-extrabold text-[#246bfd]">
                  {r.correctCount * 10} − {r.wrongCount * 5} = {r.finalScore} poin
                </span>
              </div>
            </div>
          </section>
        </div>

        {/* Action Row: ONLY Main lagi & Selesai */}
        <div
          className="animate-auth-panel mx-auto mt-5 grid w-full max-w-[680px] grid-cols-2 gap-3 sm:mt-7 sm:gap-4"
          style={{ animationDelay: '0.24s' }}
        >
          <button
            type="button"
            onClick={() => navigate('/play/quiz')}
            className="inline-flex h-[48px] items-center justify-center gap-2 rounded-[14px] bg-gradient-to-r from-[#2872ff] to-[#0b56f6] px-4 font-display text-[15px] font-extrabold text-white shadow-[0_14px_30px_rgba(5,32,120,0.34)] transition-all hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0 sm:h-[58px] sm:gap-2.5 sm:px-6 sm:text-[17px]"
          >
            <RotateCcw className="size-4 sm:size-5" strokeWidth={2.4} />
            <span>Main lagi</span>
          </button>
          <button
            type="button"
            onClick={() =>
              openMascotDialog(MASCOT_DIALOG_SPECS[1]!, () => navigate('/portal/activities'))
            }
            className="inline-flex h-[48px] items-center justify-center gap-2 rounded-[14px] border border-white/80 bg-white px-4 font-display text-[15px] font-extrabold text-[#102678] shadow-[0_14px_28px_rgba(9,36,119,0.2)] transition-all hover:-translate-y-0.5 hover:bg-[#f4f8ff] active:translate-y-0 sm:h-[58px] sm:gap-2.5 sm:px-6 sm:text-[17px]"
          >
            <CheckCircle2 className="size-4 text-[#17c47d] sm:size-5" strokeWidth={2.4} />
            <span>Selesai</span>
          </button>
        </div>

        <p
          className="animate-auth-panel mt-5 text-center font-display text-[14.5px] font-medium text-white/90"
          style={{ animationDelay: '0.32s' }}
        >
          Belajar bukan soal sempurna, tapi terus mencoba hingga paham!
        </p>
      </div>
    </GameplayStage>
  )
}
