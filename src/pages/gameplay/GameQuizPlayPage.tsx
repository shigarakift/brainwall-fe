import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Flag } from 'lucide-react'
import lightGameSvg from '@/assets/gameplay/light-game.svg'
import openBookGameSvg from '@/assets/gameplay/open-book-game.svg'
import { GameQuestionBanner } from '@/components/gameplay/GameQuestionBanner'
import { GameplayStage } from '@/components/gameplay/GameplayStage'
import { usePreview } from '@/context/PreviewContext'
import { LIVE_GAME_QUESTIONS } from '@/data/mockPart6'

const LETTERS = ['A', 'B', 'C', 'D'] as const

export function GameQuizPlayPage() {
  const navigate = useNavigate()
  const { triggerAnswerFeedback } = usePreview()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [marked, setMarked] = useState<number[]>([])
  const [secondsLeft, setSecondsLeft] = useState(45)
  const [paused, setPaused] = useState(false)
  const [borderTone, setBorderTone] = useState<'default' | 'correct' | 'wrong'>('default')
  const [isFadingOut, setIsFadingOut] = useState(false)
  const [isLocked, setIsLocked] = useState(false)

  const fadeTimerRef = useRef<number | null>(null)
  const advanceTimerRef = useRef<number | null>(null)
  const wrongTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (fadeTimerRef.current !== null) window.clearTimeout(fadeTimerRef.current)
      if (advanceTimerRef.current !== null) window.clearTimeout(advanceTimerRef.current)
      if (wrongTimerRef.current !== null) window.clearTimeout(wrongTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (paused) return
    const t = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0))
    }, 1000)
    return () => window.clearInterval(t)
  }, [paused])

  const q = LIVE_GAME_QUESTIONS[currentIndex] ?? LIVE_GAME_QUESTIONS[0]!
  const score = Object.entries(answers).reduce((acc, [idxStr, opt]) => {
    const item = LIVE_GAME_QUESTIONS[Number(idxStr)]
    if (!item) return acc
    return acc + (opt === item.correctIndex ? 10 : -5)
  }, 0)

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const ss = String(secondsLeft % 60).padStart(2, '0')
  const isMarked = marked.includes(currentIndex)

  const toggleMark = () => {
    setMarked((prev) =>
      prev.includes(currentIndex)
        ? prev.filter((i) => i !== currentIndex)
        : [...prev, currentIndex],
    )
  }

  return (
    <GameplayStage
      score={Math.max(0, score)}
      timerValue={`${mm}:${ss}`}
      paused={paused}
      onTogglePause={() => setPaused((p) => !p)}
      helperHint="Pilih jawaban, asah logika!"
    >
      <div className="relative mx-auto flex w-full max-w-[1366px] flex-1 flex-col justify-between gap-3 pt-1 lg:block lg:pt-2">
        <div className="my-auto grid items-start gap-3 sm:gap-6 lg:my-0 lg:grid-cols-[minmax(0,990px)_346px]">
          {/* Left: Soal Pilihan Ganda Banner */}
          <GameQuestionBanner
            badgeLabel={`Soal ${q.number} dari ${LIVE_GAME_QUESTIONS.length}`}
            illustration="question"
            borderTone={borderTone}
            cardClassName="px-4 pb-5 pt-7 sm:px-11 sm:pb-9 sm:pt-12"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pl-12 sm:gap-3 sm:pl-24">
              <span className="inline-flex h-[28px] items-center rounded-full bg-[#dce8ff] px-3 font-display text-[11.5px] font-extrabold text-[#1647ad] sm:h-[40px] sm:px-4 sm:text-[14px]">
                Pilihan Ganda
              </span>

              <button
                type="button"
                onClick={toggleMark}
                className={`inline-flex h-[28px] items-center gap-1.5 rounded-full px-3 font-display text-[11.5px] font-bold transition-colors sm:h-[40px] sm:gap-2 sm:px-4 sm:text-[13.5px] ${
                  isMarked
                    ? 'bg-[#fff2d6] text-[#9a6300] ring-1 ring-[#ffc53d]'
                    : 'bg-white/90 text-[#1647ad] shadow-xs hover:bg-white'
                }`}
              >
                <Flag className="size-3.5 sm:size-4" />
                <span>{isMarked ? 'Ditandai' : 'Tandai soal'}</span>
              </button>
            </div>

            <div
              key={`quiz-q-${currentIndex}`}
              className={`animate-question-enter transition-all duration-500 ease-in-out ${
                isFadingOut ? '-translate-y-2 opacity-0' : 'translate-y-0 opacity-100'
              }`}
            >
              <h1 className="mt-3 font-display text-[18px] font-extrabold leading-snug text-[#10256e] sm:mt-5 sm:text-[31px]">
                {q.question}
              </h1>
              <p className="mt-1 font-display text-[12px] font-semibold text-[#52658d] sm:mt-2 sm:text-[15px]">
                Pilih satu jawaban yang paling tepat.
              </p>

              <div className="mt-3.5 space-y-2 sm:mt-6 sm:space-y-3">
                {q.options.map((opt, idx) => {
                  const picked = answers[currentIndex] === idx
                  const isCorrectPick = picked && borderTone === 'correct'
                  const isWrongPick = picked && borderTone === 'wrong'
                  return (
                    <button
                      key={`${currentIndex}-${opt}`}
                      type="button"
                      disabled={isLocked}
                      onClick={() => {
                        if (isLocked) return
                        const ok = idx === q.correctIndex
                        setAnswers((prev) => ({ ...prev, [currentIndex]: idx }))
                        triggerAnswerFeedback(ok)

                        if (!ok) {
                          setBorderTone('wrong')
                          if (wrongTimerRef.current !== null) window.clearTimeout(wrongTimerRef.current)
                          wrongTimerRef.current = window.setTimeout(() => {
                            setBorderTone('default')
                            wrongTimerRef.current = null
                          }, 900)
                          return
                        }

                        setBorderTone('correct')
                        setIsLocked(true)
                        if (fadeTimerRef.current !== null) window.clearTimeout(fadeTimerRef.current)
                        if (advanceTimerRef.current !== null) window.clearTimeout(advanceTimerRef.current)

                        fadeTimerRef.current = window.setTimeout(() => {
                          setIsFadingOut(true)
                        }, 950)

                        advanceTimerRef.current = window.setTimeout(() => {
                          if (currentIndex < LIVE_GAME_QUESTIONS.length - 1) {
                            setCurrentIndex((i) => i + 1)
                            setBorderTone('default')
                            setIsFadingOut(false)
                            setIsLocked(false)
                          } else {
                            navigate('/play/result')
                          }
                        }, 1500)
                      }}
                      className={`flex min-h-[50px] w-full items-center gap-3 rounded-[12px] px-3 py-2.5 text-left transition-all sm:min-h-[58px] sm:gap-4 sm:rounded-[16px] sm:px-4 sm:py-3 ${
                        isCorrectPick
                          ? 'bg-gradient-to-r from-[#dff9ee] to-[#ccf5e3] ring-2 ring-[#17c47d] shadow-[0_8px_20px_rgba(23,196,125,0.2)]'
                          : isWrongPick
                            ? 'animate-auth-shake bg-gradient-to-r from-[#ffecef] to-[#ffe1e6] ring-2 ring-[#ff476c]'
                            : picked
                              ? 'bg-gradient-to-r from-[#d4e3ff] to-[#c4d8ff] shadow-[0_8px_20px_rgba(36,107,253,0.18)] ring-2 ring-[#246bfd]'
                              : 'border border-[#dce7ff] bg-white/95 hover:bg-white'
                      }`}
                    >
                      <span
                        className={`flex size-7 shrink-0 items-center justify-center rounded-lg font-display text-[12px] font-extrabold sm:size-9 sm:rounded-xl sm:text-[14px] ${
                          isCorrectPick
                            ? 'bg-[#17c47d] text-white'
                            : isWrongPick
                              ? 'bg-[#ff476c] text-white'
                              : picked
                                ? 'bg-[#246bfd] text-white'
                                : 'bg-[#e6efff] text-[#246bfd]'
                        }`}
                      >
                        {LETTERS[idx]}
                      </span>
                      <span className="font-display text-[13.5px] font-bold leading-snug text-[#10256e] sm:text-[16px]">
                        {opt}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          </GameQuestionBanner>

          {/* Right: Navigasi Nomor Soal (5x2) + Pesan Penyemangat */}
          <div className="flex flex-col gap-3 sm:gap-5 lg:pt-10">
            <section className="relative overflow-hidden rounded-[18px] border border-white/80 bg-gradient-to-b from-[#f9fbff] to-[#e9f1ff] p-3.5 shadow-[0_18px_40px_rgba(9,36,119,0.22)] sm:rounded-[24px] sm:p-6">
              <img
                src={openBookGameSvg}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-3 -right-2 hidden h-[74px] w-auto opacity-30 sm:block"
              />
              <h2 className="relative z-10 font-display text-[15px] font-extrabold text-[#102678] sm:text-[20px]">
                Nomor Soal
              </h2>

              <div className="relative z-10 mt-2.5 grid grid-cols-5 gap-1.5 sm:mt-5 sm:gap-2.5">
                {LIVE_GAME_QUESTIONS.map((item, idx) => {
                  const isCurrent = idx === currentIndex
                  const isAnswered = answers[idx] !== undefined
                  const isFlagged = marked.includes(idx)
                  return (
                    <button
                      key={item.number}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      className={`relative flex h-[36px] items-center justify-center rounded-[9px] font-display text-[13px] font-extrabold transition-colors sm:h-[48px] sm:rounded-[12px] sm:text-[15px] ${
                        isCurrent
                          ? 'bg-gradient-to-b from-[#2372ff] to-[#0853f6] text-white shadow-sm'
                          : isAnswered
                            ? 'bg-[#ddf5e8] text-[#177858]'
                            : 'bg-white text-[#3e4279] hover:bg-[#e5efff]'
                      }`}
                    >
                      {item.number}
                      {isFlagged && (
                        <span className="absolute right-1 top-1 size-1.5 rounded-full bg-[#ffb332] sm:size-2" />
                      )}
                    </button>
                  )
                })}
              </div>

              <div className="relative z-10 mt-5 hidden space-y-1.5 font-display text-[12px] font-semibold text-[#3e4279] lg:block">
                <p className="flex items-center gap-2">
                  <span className="size-3 rounded bg-[#ddf5e8] ring-1 ring-[#177858]/40" />
                  <span>Sudah dijawab</span>
                </p>
                <p className="flex items-center gap-2">
                  <span className="size-3 rounded bg-[#246bfd]" />
                  <span>Sedang dikerjakan</span>
                </p>
                <p className="flex items-center gap-2">
                  <span className="size-3 rounded bg-white ring-1 ring-[#d0defa]" />
                  <span>Belum dijawab</span>
                </p>
              </div>

              <p className="relative z-10 mt-4 hidden font-display text-[12px] font-medium text-[#52658d] lg:block">
                Jawabanmu akan tersimpan otomatis saat berpindah soal.
              </p>
            </section>

            <section className="relative hidden overflow-hidden rounded-[24px] border border-white/80 bg-gradient-to-b from-[#f3f7ff] to-[#e2edff] p-6 shadow-[0_18px_40px_rgba(9,36,119,0.2)] lg:block">
              <img
                src={lightGameSvg}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-2 -right-2 h-[82px] w-auto opacity-65"
              />
              <h3 className="relative z-10 font-display text-[20px] font-extrabold text-[#10256e]">
                Kamu pasti bisa!
              </h3>
              <p className="relative z-10 mt-2 font-display text-[14px] leading-relaxed text-[#3e4279]">
                Baca soal dengan teliti dan pilih jawaban paling tepat sebelum melanjutkannya.
              </p>
            </section>
          </div>
        </div>

        {/* Bottom Navigation Controls */}
        <div className="mt-1 flex shrink-0 flex-wrap items-center justify-between gap-2.5 sm:mt-6 sm:gap-4">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => {
                setBorderTone('default')
                setIsFadingOut(false)
                setIsLocked(false)
                setCurrentIndex((i) => Math.max(0, i - 1))
              }}
              className="h-[40px] rounded-[10px] bg-white/90 px-3.5 font-display text-[12.5px] font-bold text-[#10256e] shadow-md hover:bg-white sm:h-[46px] sm:rounded-[12px] sm:px-5 sm:text-[14px]"
            >
              ‹ Sebelumnya
            </button>
            <button
              type="button"
              onClick={() => navigate('/teacher/quizzes/pilihan-ganda/edit')}
              className="h-[40px] rounded-[10px] bg-[#1647ad]/90 px-3.5 font-display text-[12.5px] font-bold text-white shadow-md hover:bg-[#1647ad] sm:h-[46px] sm:rounded-[12px] sm:px-5 sm:text-[14px]"
            >
              ‹ Kembali ke editor
            </button>
          </div>

          {currentIndex >= LIVE_GAME_QUESTIONS.length - 1 && (
            <button
              type="button"
              onClick={() => navigate('/play/result')}
              className="inline-flex h-[42px] items-center justify-center rounded-[12px] bg-[#10b981] px-5 font-display text-[14px] font-bold text-white shadow-md hover:bg-[#0ea572] sm:h-[48px] sm:rounded-[14px] sm:px-7 sm:text-[16px]"
            >
              Selesai
            </button>
          )}
        </div>
      </div>
    </GameplayStage>
  )
}
