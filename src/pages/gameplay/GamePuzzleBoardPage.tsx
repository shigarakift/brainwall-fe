import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Check, Lock, Sparkles, X } from 'lucide-react'
import lightGameSvg from '@/assets/gameplay/light-game.svg'
import openBookGameSvg from '@/assets/gameplay/open-book-game.svg'
import monasPuzzleImg from '@/assets/quiz/monas-puzzle.png'
import { AchievementUnlockedBanner } from '@/components/gameplay/AchievementUnlockedBanner'
import { GameHintButton } from '@/components/gameplay/GameHintButton'
import {
  GameNextButton,
  GameQuestionBanner,
  GameSurrenderButton,
} from '@/components/gameplay/GameQuestionBanner'
import { GameplayStage } from '@/components/gameplay/GameplayStage'
import {
  IconPreviewCheck,
  IconPreviewLock,
  IconPreviewPuzzleGrid,
} from '@/components/teacher/FigmaIcons'
import { useAppData } from '@/context/AppDataContext'
import { usePreview } from '@/context/PreviewContext'
import { ACHIEVEMENT_UNLOCKED_PRESETS, PUZZLE_QUESTIONS_20 } from '@/data/mockPart7'

const LETTERS = ['A', 'B', 'C', 'D'] as const

type PuzzleGridMode = 9 | 20

export function GamePuzzleBoardPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const quizIdParam = searchParams.get('quizId')
  const { quizzes } = useAppData()
  const { showToast, triggerAnswerFeedback } = usePreview()

  const activeQuiz = useMemo(() => {
    if (quizIdParam) {
      const exact = quizzes.find((q) => q.id === quizIdParam)
      if (exact) return exact
    }
    return quizzes.find((q) => q.modeId === 'puzzle-gambar') ?? quizzes[0]
  }, [quizIdParam, quizzes])

  // Grid size and duration follow the teacher's configured quiz rules (no simulation switcher)
  const mode: PuzzleGridMode = activeQuiz?.questionCount === 9 ? 9 : 20
  const totalSeconds = Math.max(60, (activeQuiz?.durationMinutes ?? (mode === 9 ? 5 : 10)) * 60)

  const [openPieces, setOpenPieces] = useState<number[]>([])
  const [score, setScore] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [wrongCount, setWrongCount] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds)
  const [paused, setPaused] = useState(false)
  const [hintsLeft, setHintsLeft] = useState(3)
  const [activePiece, setActivePiece] = useState<number | null>(null)
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null)
  const [showHintText, setShowHintText] = useState(false)
  const [modalBorderTone, setModalBorderTone] = useState<'default' | 'correct' | 'wrong'>('default')
  const [showAchievement, setShowAchievement] = useState(false)

  const borderTimerRef = useRef<number | null>(null)

  useEffect(() => {
    setOpenPieces([])
    setActivePiece(null)
    setSelectedOpt(null)
    setScore(0)
    setCorrectCount(0)
    setWrongCount(0)
    setHintsLeft(3)
    setSecondsLeft(totalSeconds)
  }, [activeQuiz?.id, mode, totalSeconds])

  useEffect(() => {
    if (paused) return
    const t = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0))
    }, 1000)
    return () => window.clearInterval(t)
  }, [paused])

  useEffect(() => {
    return () => {
      if (borderTimerRef.current !== null) window.clearTimeout(borderTimerRef.current)
    }
  }, [])

  const remaining = mode - openPieces.length
  const progressPct = Math.round((openPieces.length / mode) * 100)
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const ss = String(secondsLeft % 60).padStart(2, '0')
  const nextLockedPiece =
    Array.from({ length: mode }, (_, i) => i + 1).find((n) => !openPieces.includes(n)) ?? 1

  const activeQuestion =
    activePiece !== null ? PUZZLE_QUESTIONS_20[activePiece - 1] ?? PUZZLE_QUESTIONS_20[0]! : null

  const goToResults = (finalScore = score, rightTotal = correctCount, badTotal = wrongCount) => {
    const elapsed = Math.max(1, totalSeconds - secondsLeft)
    const em = String(Math.floor(elapsed / 60)).padStart(2, '0')
    const es = String(elapsed % 60).padStart(2, '0')
    const attempts = Math.max(1, rightTotal + badTotal)
    navigate('/play/result', {
      state: {
        modeTitle: `Puzzle Gambar • ${activeQuiz?.title ?? 'Brainwall'}`,
        durationLabel: `${em}:${es}`,
        finalScore,
        correctCount: rightTotal,
        wrongCount: badTotal,
        accuracyPct: Math.round((rightTotal / attempts) * 100),
        totalQuestions: mode,
        encouragementTitle:
          finalScore >= mode * 8
            ? 'Semua potongan terungkap sempurna!'
            : 'Usaha yang keren!',
        encouragementSub: 'Terus belajar, pecahkan rekor berikutnya.',
      },
    })
  }

  const unlockPiece = (pieceNum: number) => {
    setOpenPieces((prev) => {
      if (prev.includes(pieceNum)) return prev
      const next = [...prev, pieceNum]
      if (next.length === mode) {
        setShowAchievement(true)
      }
      return next
    })
  }

  const handleUseBoardHint = () => {
    if (hintsLeft <= 0) {
      showToast('Petunjuk sudah habis.')
      return
    }
    const locked = Array.from({ length: mode }, (_, i) => i + 1).find(
      (n) => !openPieces.includes(n),
    )
    if (!locked) {
      showToast('Semua potongan sudah terbuka!')
      return
    }
    setHintsLeft((h) => h - 1)
    unlockPiece(locked)
    showToast(`Hint digunakan! Potongan nomor ${locked} terbuka.`)
  }

  const flashModalBorder = (tone: 'correct' | 'wrong') => {
    setModalBorderTone(tone)
    if (borderTimerRef.current !== null) window.clearTimeout(borderTimerRef.current)
    borderTimerRef.current = window.setTimeout(() => {
      setModalBorderTone('default')
      borderTimerRef.current = null
    }, 900)
  }

  const handleCheckAnswer = () => {
    if (!activeQuestion || selectedOpt === null) return
    const ok = selectedOpt === activeQuestion.correctIndex
    triggerAnswerFeedback(ok)
    if (ok) {
      const nextScore = score + 10
      const nextCorrect = correctCount + 1
      setScore(nextScore)
      setCorrectCount(nextCorrect)
      unlockPiece(activeQuestion.pieceNumber)
      setActivePiece(null)
      setSelectedOpt(null)
      setShowHintText(false)
      setModalBorderTone('default')
    } else {
      setScore((s) => Math.max(0, s - 5))
      setWrongCount((w) => w + 1)
      flashModalBorder('wrong')
      setSelectedOpt(null)
    }
  }

  return (
    <GameplayStage
      score={score}
      timerValue={`${mm}:${ss}`}
      paused={paused}
      onTogglePause={() => setPaused((p) => !p)}
      helperHint="Jawab soal, buka potongan gambar!"
    >
      <div className="mx-auto grid max-w-[1592px] items-start gap-4 pt-1 sm:gap-6 lg:grid-cols-[332px_minmax(0,1fr)]">
        {/* Left Sidebar (below puzzle board on mobile so players tap puzzle immediately) */}
        <div className="order-2 flex flex-col gap-3 sm:gap-5 lg:order-1">
          {/* Cara main dan Hint */}
          <section className="relative overflow-hidden rounded-[18px] border border-white/80 bg-gradient-to-b from-[#f9fbff] to-[#dfe9ff] p-4 shadow-[0_20px_44px_rgba(9,36,119,0.22)] sm:rounded-[28px] sm:p-7">
            <img
              src={openBookGameSvg}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-2 -right-2 hidden h-[70px] w-auto opacity-30 sm:block"
            />
            <h2 className="relative z-10 font-display text-[17px] font-extrabold text-[#102678] sm:text-[26px]">
              Cara Main
            </h2>

            <ol className="mt-3 space-y-2.5 font-display text-[13px] font-bold leading-snug text-[#102678] sm:mt-6 sm:space-y-5 sm:text-[15px]">
              <li className="flex items-start gap-2.5 sm:gap-3.5">
                <span className="flex size-[24px] shrink-0 items-center justify-center rounded-full bg-[#246bfd] text-[12px] font-extrabold text-white sm:size-[30px] sm:text-[14px]">
                  1
                </span>
                <span>Pilih kotak bernomor yang masih terkunci.</span>
              </li>
              <li className="flex items-start gap-2.5 sm:gap-3.5">
                <span className="flex size-[24px] shrink-0 items-center justify-center rounded-full bg-[#246bfd] text-[12px] font-extrabold text-white sm:size-[30px] sm:text-[14px]">
                  2
                </span>
                <span>Jawab soal pilihan ganda untuk membuka potongan.</span>
              </li>
              <li className="flex items-start gap-2.5 sm:gap-3.5">
                <span className="flex size-[24px] shrink-0 items-center justify-center rounded-full bg-[#246bfd] text-[12px] font-extrabold text-white sm:size-[30px] sm:text-[14px]">
                  3
                </span>
                <span>Buka semua potongan dan temukan gambarnya!</span>
              </li>
            </ol>

            <div className="relative z-10 mt-4 sm:mt-7">
              <GameHintButton
                onClick={handleUseBoardHint}
                label="Hint"
                count={hintsLeft}
                className="w-full"
              />
            </div>
          </section>

          {/* Progres puzzle */}
          <section className="relative overflow-hidden rounded-[18px] border border-white/80 bg-gradient-to-b from-[#f9fbff] to-[#dfe9ff] p-4 shadow-[0_20px_44px_rgba(9,36,119,0.22)] sm:rounded-[28px] sm:p-7">
            <img
              src={lightGameSvg}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-2 -right-2 hidden h-[82px] w-auto opacity-55 sm:block"
            />
            <h3 className="relative z-10 font-display text-[17px] font-extrabold text-[#102678] sm:text-[25px]">
              Progres Puzzle
            </h3>
            <p className="mt-1.5 font-display text-[34px] font-extrabold leading-none text-[#246bfd] sm:mt-3 sm:text-[58px]">
              {openPieces.length}{' '}
              <span className="text-[14px] font-bold text-[#52658d] sm:text-[22px]">/ {mode} terbuka</span>
            </p>
            <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#c8daff] sm:mt-5 sm:h-3.5">
              <div
                className="h-full rounded-full bg-[#246bfd] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="mt-2.5 font-display text-[13px] font-semibold leading-snug text-[#52658d] sm:mt-5 sm:text-[16px]">
              {remaining > 0
                ? `${remaining} soal lagi untuk melihat gambar secara utuh.`
                : 'Semua potongan terbuka! Gambar Monas terungkap penuh.'}
            </p>
          </section>
        </div>

        {/* Right Board Panel */}
        <section className="order-1 rounded-[20px] bg-[#f0f6ff] p-3.5 shadow-[0_22px_48px_rgba(9,36,119,0.24)] sm:rounded-[24px] sm:p-7 lg:order-2">
          <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
            <div className="flex items-center gap-2 sm:gap-3">
              <IconPreviewPuzzleGrid className="size-5 text-[#102678] sm:size-7" />
              <div>
                <h1 className="font-display text-[18px] font-extrabold leading-tight text-[#102678] sm:text-[28px]">
                  Pilih potongan gambar
                </h1>
                {activeQuiz && (
                  <p className="font-display text-[11.5px] font-semibold text-[#52658d] sm:text-[13px]">
                    {activeQuiz.title} • {activeQuiz.className}
                  </p>
                )}
              </div>
            </div>

            {/* Informational Rule Badge + Mobile Hint Pill */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={handleUseBoardHint}
                disabled={hintsLeft <= 0 || remaining === 0}
                className="inline-flex h-[32px] items-center gap-1 rounded-[10px] bg-[#fff0b3] px-2.5 font-display text-[11.5px] font-extrabold text-[#76581a] ring-1 ring-[#ffc53d] disabled:opacity-50 lg:hidden"
              >
                <span>Hint ({hintsLeft})</span>
              </button>
              <span className="inline-flex h-[32px] items-center gap-1.5 rounded-[10px] bg-[#e1ecff] px-3 font-display text-[12px] font-extrabold text-[#246bfd] sm:h-[42px] sm:gap-2 sm:rounded-[14px] sm:px-4 sm:text-[14px]">
                <Sparkles className="size-3.5 sm:size-4" />
                <span>
                  {mode === 9 ? '3×3' : '5×4'} • {mode} potongan · {mode} soal
                </span>
              </span>
            </div>
          </div>

          <div className="mt-3.5 grid grid-cols-1 gap-4 sm:mt-5 sm:gap-6 xl:grid-cols-[minmax(0,1.75fr)_minmax(340px,1fr)] xl:items-stretch">
            {/* Image + Tile Overlay */}
            <div className="flex min-w-0 flex-col justify-between">
              <div className="relative min-h-[240px] flex-1 overflow-hidden rounded-[14px] bg-[#183c86] shadow-inner sm:min-h-[450px] sm:rounded-[16px]">
                <img
                  src={monasPuzzleImg}
                  alt="Gambar Puzzle"
                  className="h-full w-full object-cover"
                />
                <div
                  className={`absolute inset-0 grid ${
                    mode === 9 ? 'grid-cols-3 grid-rows-3' : 'grid-cols-5 grid-rows-4'
                  }`}
                >
                  {Array.from({ length: mode }, (_, idx) => idx + 1).map((num) => {
                    const isOpen = openPieces.includes(num)
                    return (
                      <button
                        key={num}
                        type="button"
                        disabled={isOpen}
                        onClick={() => {
                          setActivePiece(num)
                          setSelectedOpt(null)
                          setShowHintText(false)
                          setModalBorderTone('default')
                        }}
                        className={`relative flex flex-col items-center justify-center border border-[#2c54a3]/45 transition-all ${
                          isOpen
                            ? 'cursor-default bg-transparent'
                            : 'bg-[#183c86] text-white hover:bg-[#1e4aa3]'
                        }`}
                      >
                        {isOpen ? (
                          <>
                            <span className="absolute left-1.5 top-1.5 flex size-[22px] items-center justify-center rounded-full bg-[#246bfd] font-display text-[11px] font-extrabold text-white shadow-sm sm:left-3 sm:top-3 sm:size-[34px] sm:text-[14px]">
                              {num}
                            </span>
                            <span className="absolute right-1.5 top-1.5 flex size-[20px] items-center justify-center rounded-full bg-[#16825c] text-white shadow-sm sm:right-3 sm:top-3 sm:size-[30px]">
                              <IconPreviewCheck className="h-2.5 w-3 sm:h-3 sm:w-4" />
                            </span>
                          </>
                        ) : (
                          <>
                            <IconPreviewLock
                              className={
                                mode === 9
                                  ? 'size-5 text-white/95 sm:size-8'
                                  : 'size-4 text-white/95 sm:size-7'
                              }
                            />
                            <span
                              className={`mt-0.5 font-display font-extrabold leading-none sm:mt-1 ${
                                mode === 9 ? 'text-[18px] sm:text-[30px]' : 'text-[14px] sm:text-[26px]'
                              }`}
                            >
                              {num}
                            </span>
                            {mode === 9 && (
                              <span className="mt-1.5 hidden font-display text-[12px] font-semibold text-[#c9ddff] sm:inline">
                                Pilih untuk menjawab
                              </span>
                            )}
                          </>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>

              <p className="mt-4 font-display text-[15px] font-semibold text-[#52658d]">
                Klik nomor mana saja untuk membuka soal. Tidak harus berurutan.
              </p>
            </div>

            {/* Right Status Info Card */}
            <aside className="flex flex-col justify-between rounded-[16px] border border-white/80 bg-[#e3edff] p-3.5 sm:rounded-[20px] sm:p-6 xl:h-full">
              <div>
                <h2 className="font-display text-[16px] font-extrabold leading-tight text-[#102678] sm:text-[22px]">
                  {remaining === 0
                    ? 'Luar biasa! Gambar terungkap penuh!'
                    : mode === 9
                      ? 'Ayo buka 9 potongan gambar!'
                      : 'Teruskan, buka semua potongan gambarnya!'}
                </h2>
                <p className="mt-1 hidden font-display text-[14px] font-semibold leading-relaxed text-[#52658d] sm:mt-2 sm:block">
                  Setiap jawaban benar membuka satu bagian dari gambar rahasia.
                </p>

                <hr className="my-3 border-[#bdd2fa] sm:my-4" />

                <p className="font-display text-[10.5px] font-extrabold tracking-wider text-[#52658d] sm:text-[11.5px]">
                  STATUS POTONGAN (TERBUKA VS TERKUNCI)
                </p>

                <div className="mt-2 grid grid-cols-2 gap-2.5 sm:mt-3 sm:gap-3">
                  <div className="rounded-[12px] bg-[#d0f0e4] p-2.5 text-[#16825c] sm:rounded-[14px] sm:p-3.5">
                    <div className="flex items-center gap-2">
                      <span className="flex size-6 items-center justify-center rounded-lg bg-[#16825c] text-white sm:size-7">
                        <IconPreviewCheck className="h-2.5 w-3 sm:h-3 sm:w-3.5" />
                      </span>
                      <span className="font-display text-[18px] font-extrabold leading-none sm:text-[22px]">
                        {openPieces.length}
                      </span>
                    </div>
                    <p className="mt-1 font-display text-[11.5px] font-bold sm:mt-1.5 sm:text-[12.5px]">Terbuka</p>
                  </div>

                  <div className="rounded-[12px] bg-white p-2.5 text-[#102678] shadow-xs sm:rounded-[14px] sm:p-3.5">
                    <div className="flex items-center gap-2">
                      <span className="flex size-6 items-center justify-center rounded-lg bg-[#246bfd] text-white sm:size-7">
                        <IconPreviewLock className="size-3.5 sm:size-4" />
                      </span>
                      <span className="font-display text-[18px] font-extrabold leading-none sm:text-[22px]">
                        {remaining}
                      </span>
                    </div>
                    <p className="mt-1 font-display text-[11.5px] font-bold text-[#52658d] sm:mt-1.5 sm:text-[12.5px]">
                      Belum terbuka
                    </p>
                  </div>
                </div>

                {/* Quick Piece Selector Chips (Desktop/Tablet only; mobile users tap the image pieces directly!) */}
                <div className={`mt-4 hidden gap-2 sm:grid ${mode === 9 ? 'grid-cols-3' : 'grid-cols-5'}`}>
                  {Array.from({ length: mode }, (_, idx) => idx + 1).map((num) => {
                    const isOpen = openPieces.includes(num)
                    return (
                      <button
                        key={num}
                        type="button"
                        disabled={isOpen}
                        onClick={() => {
                          setActivePiece(num)
                          setSelectedOpt(null)
                          setShowHintText(false)
                          setModalBorderTone('default')
                        }}
                        className={`flex h-10 items-center justify-center gap-1 rounded-[10px] font-display text-[12.5px] font-extrabold transition-all ${
                          isOpen
                            ? 'bg-[#d0f0e4] text-[#16825c]'
                            : 'bg-white text-[#102678] shadow-xs hover:bg-[#246bfd] hover:text-white'
                        }`}
                      >
                        {isOpen ? <Check className="size-3 stroke-[3]" /> : <Lock className="size-3" />}
                        <span>{num}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (remaining === 0) {
                    goToResults()
                  } else {
                    setActivePiece(nextLockedPiece)
                    setSelectedOpt(null)
                    setShowHintText(false)
                    setModalBorderTone('default')
                  }
                }}
                className="mt-5 flex h-[48px] w-full items-center justify-center rounded-[14px] bg-gradient-to-b from-[#2372ff] to-[#0853f6] font-display text-[15px] font-extrabold text-white shadow-[0_8px_18px_rgba(8,83,246,0.28)] transition-all hover:brightness-105"
              >
                {remaining > 0 ? `Buka Soal Potongan #${nextLockedPiece}` : 'Semua Terbuka • Lihat Hasil'}
              </button>
            </aside>
          </div>
        </section>
      </div>

      {/* Bottom Controls */}
      <div className="mx-auto mt-6 grid max-w-[1592px] grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
        <GameSurrenderButton
          className="w-full sm:w-auto"
          onClick={() => {
            const all = Array.from({ length: mode }, (_, idx) => idx + 1)
            setOpenPieces(all)
            showToast(`Menyerah! Semua ${mode} potongan gambar dibuka.`)
          }}
        />
        <GameNextButton
          className="w-full sm:w-auto"
          label={remaining === 0 ? 'Lihat Hasil' : `Buka Soal #${nextLockedPiece}`}
          variant={remaining === 0 ? 'emerald' : 'blue'}
          onClick={() => {
            if (remaining === 0) {
              goToResults()
            } else {
              setActivePiece(nextLockedPiece)
              setSelectedOpt(null)
              setShowHintText(false)
              setModalBorderTone('default')
            }
          }}
        />
      </div>

      {/* Inline Soal Modal for Clicked Piece */}
      {activeQuestion &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-[#091846]/60 px-4 pb-8 pt-6 backdrop-blur-md sm:items-center sm:p-6"
          >
          <div className="my-auto w-full max-w-[820px]">
            <GameQuestionBanner
              badgeLabel={`SOAL ${activeQuestion.pieceNumber} / ${mode}`}
              illustration="question"
              borderTone={modalBorderTone}
              cardClassName="p-5 pt-11 sm:p-8 sm:pt-14"
            >
              <div className="flex items-center justify-between gap-2 pl-0 sm:pl-24">
                <span className="font-display text-[15px] font-semibold text-[#52658d] sm:text-[16px]">
                  Buka potongan nomor {activeQuestion.pieceNumber}
                </span>

                <button
                  type="button"
                  onClick={() => setActivePiece(null)}
                  aria-label="Tutup soal"
                  className="flex size-[38px] shrink-0 items-center justify-center rounded-[12px] bg-[#e4edff] text-[#102678] hover:bg-[#d2e0fc] sm:size-10"
                >
                  <X className="size-5" />
                </button>
              </div>

              <h2 className="mt-5 whitespace-pre-line font-display text-[26px] font-extrabold leading-tight text-[#102678] sm:text-[32px]">
                {activeQuestion.question}
              </h2>
              <p className="mt-2 font-display text-[15px] font-medium text-[#52658d]">
                Pilih satu jawaban yang paling tepat.
              </p>

              <div className="mt-5 space-y-3">
                {activeQuestion.options.map((opt, idx) => {
                  const picked = selectedOpt === idx
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSelectedOpt(idx)}
                      className={`flex h-[56px] w-full items-center gap-4 rounded-[14px] px-4 text-left transition-all ${
                        picked
                          ? 'bg-[#e3ebff] ring-2 ring-[#246bfd]'
                          : 'bg-white/95 hover:bg-white'
                      }`}
                    >
                      <span
                        className={`flex size-8 items-center justify-center rounded-lg font-display text-[14px] font-extrabold ${
                          picked ? 'bg-[#246bfd] text-white' : 'bg-[#dce7ff] text-[#246bfd]'
                        }`}
                      >
                        {LETTERS[idx]}
                      </span>
                      <span className="font-display text-[16px] font-bold text-[#102678]">
                        {opt}
                      </span>
                    </button>
                  )
                })}
              </div>

              {showHintText && (
                <div className="mt-4 rounded-[12px] bg-[#fff4cf] px-4 py-3 font-display text-[13px] font-bold text-[#785717]">
                  Petunjuk: {activeQuestion.hintText}
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <GameHintButton
                  label="Petunjuk"
                  onClick={() => setShowHintText(true)}
                />

                <div className="flex flex-wrap gap-3">
                  <GameSurrenderButton
                    label="Menyerah"
                    onClick={() => {
                      setSelectedOpt(activeQuestion.correctIndex)
                      showToast(`Menyerah! Jawaban benar: ${LETTERS[activeQuestion.correctIndex]}.`)
                    }}
                  />
                  <GameNextButton
                    label="Selanjutnya"
                    disabled={selectedOpt === null}
                    onClick={handleCheckAnswer}
                  />
                </div>
              </div>
            </GameQuestionBanner>
          </div>
        </div>,
          document.body,
        )}

      {showAchievement && (
        <AchievementUnlockedBanner
          achievement={ACHIEVEMENT_UNLOCKED_PRESETS[1]!}
          onClose={() => setShowAchievement(false)}
        />
      )}
    </GameplayStage>
  )
}
