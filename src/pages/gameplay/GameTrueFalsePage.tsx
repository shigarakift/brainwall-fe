import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, ChevronLeft, X } from 'lucide-react'
import { GameQuestionBanner } from '@/components/gameplay/GameQuestionBanner'
import { GameplayStage } from '@/components/gameplay/GameplayStage'
import { usePreview } from '@/context/PreviewContext'
import { LIVE_TF_QUESTIONS } from '@/data/mockPart7'

const TOTAL_SECONDS = 120

export function GameTrueFalsePage() {
  const navigate = useNavigate()
  const { triggerAnswerFeedback } = usePreview()

  const [currentIdx, setCurrentIdx] = useState(0)
  const [score, setScore] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [wrongCount, setWrongCount] = useState(0)
  const [pickedChoice, setPickedChoice] = useState<boolean | null>(null)
  const [borderTone, setBorderTone] = useState<'default' | 'correct' | 'wrong'>('default')
  const [isFadingOut, setIsFadingOut] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(TOTAL_SECONDS)
  const [paused, setPaused] = useState(false)

  const fadeTimerRef = useRef<number | null>(null)
  const advanceTimerRef = useRef<number | null>(null)

  useEffect(() => {
    if (paused) return
    const t = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0))
    }, 1000)
    return () => window.clearInterval(t)
  }, [paused])

  useEffect(() => {
    return () => {
      if (fadeTimerRef.current !== null) window.clearTimeout(fadeTimerRef.current)
      if (advanceTimerRef.current !== null) window.clearTimeout(advanceTimerRef.current)
    }
  }, [])

  const q = LIVE_TF_QUESTIONS[currentIdx] ?? LIVE_TF_QUESTIONS[0]!
  const totalQuestions = LIVE_TF_QUESTIONS.length
  const isLocked = pickedChoice !== null

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const ss = String(secondsLeft % 60).padStart(2, '0')

  const handleChoose = (choice: boolean) => {
    if (isLocked) return

    const isCorrect = choice === q.isTrue
    const nextScore = Math.max(0, score + (isCorrect ? 10 : -5))
    const nextCorrect = correctCount + (isCorrect ? 1 : 0)
    const nextWrong = wrongCount + (isCorrect ? 0 : 1)

    setPickedChoice(choice)
    setScore(nextScore)
    setCorrectCount(nextCorrect)
    setWrongCount(nextWrong)
    setBorderTone(isCorrect ? 'correct' : 'wrong')
    triggerAnswerFeedback(isCorrect)

    if (fadeTimerRef.current !== null) window.clearTimeout(fadeTimerRef.current)
    if (advanceTimerRef.current !== null) window.clearTimeout(advanceTimerRef.current)

    // Fade question text out smoothly before advancing to the next question
    fadeTimerRef.current = window.setTimeout(() => {
      setIsFadingOut(true)
    }, 1250)

    advanceTimerRef.current = window.setTimeout(() => {
      if (currentIdx < totalQuestions - 1) {
        setCurrentIdx((idx) => idx + 1)
        setPickedChoice(null)
        setBorderTone('default')
        setIsFadingOut(false)
      } else {
        const elapsed = Math.max(1, TOTAL_SECONDS - secondsLeft)
        const em = String(Math.floor(elapsed / 60)).padStart(2, '0')
        const es = String(elapsed % 60).padStart(2, '0')
        navigate('/play/result', {
          state: {
            modeTitle: 'Benar atau Salah • Jaringan Komputer',
            durationLabel: `${em}:${es}`,
            finalScore: nextScore,
            correctCount: nextCorrect,
            wrongCount: nextWrong,
            accuracyPct: Math.round((nextCorrect / totalQuestions) * 100),
            totalQuestions,
            encouragementTitle:
              nextScore >= 80
                ? 'Luar biasa, hebat sekali!'
                : nextScore >= 50
                  ? 'Usaha yang keren!'
                  : 'Tetap semangat belajar!',
            encouragementSub: 'Terus belajar, pecahkan rekor berikutnya.',
          },
        })
      }
    }, 1800)
  }

  return (
    <GameplayStage
      score={score}
      timerValue={`${mm}:${ss}`}
      paused={paused}
      onTogglePause={() => setPaused((p) => !p)}
      helperHint="Baca, pikirkan, tentukan!"
    >
      <div className="mx-auto max-w-[1072px] pb-6 pt-2">
        {/* Top Row: Back & Dynamic Soal X dari Y */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate('/play/quiz')}
            className="inline-flex h-[52px] items-center gap-2 rounded-[12px] bg-[#e1eaff] px-6 font-display text-[16px] font-extrabold text-[#1647ad] transition-colors hover:bg-white"
          >
            <ChevronLeft className="size-5" />
            <span>Kembali ke mode</span>
          </button>

          <p className="rounded-[12px] bg-white/15 px-4 py-2 font-display text-[19px] font-extrabold text-white backdrop-blur-xs transition-all duration-300">
            Soal {currentIdx + 1} dari {totalQuestions}
          </p>
        </div>

        {/* Overlapping Mascot & Pill Statement Banner with Green/Red Answer Border */}
        <div className="mt-4">
          <GameQuestionBanner
            badgeLabel="Benar atau salah"
            illustration="question"
            borderTone={borderTone}
            cardClassName="px-6 pb-10 pt-12 text-center sm:px-14 sm:pb-12 sm:pt-14"
          >
            <div
              key={currentIdx}
              className={`animate-question-enter transition-all duration-500 ease-in-out ${
                isFadingOut ? '-translate-y-2 opacity-0' : 'translate-y-0 opacity-100'
              }`}
            >
              <h1 className="whitespace-pre-line font-display text-[30px] font-extrabold leading-tight text-[#10256e] sm:text-[40px]">
                {q.statement}
              </h1>
              <p className="mt-4 font-display text-[17px] font-semibold text-[#52658d]">
                Tentukan apakah pernyataan di atas benar atau salah.
              </p>
            </div>
          </GameQuestionBanner>
        </div>

        {/* Choice Buttons */}
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          <button
            type="button"
            disabled={isLocked}
            onClick={() => handleChoose(true)}
            className={`flex h-[136px] items-center justify-center gap-5 rounded-[22px] bg-gradient-to-b from-[#2c80f9] to-[#105bfa] px-6 text-left text-white shadow-[0_18px_36px_rgba(9,36,119,0.28)] transition-all duration-200 hover:-translate-y-0.5 disabled:cursor-default ${
              pickedChoice === true
                ? borderTone === 'correct'
                  ? 'scale-[1.02] ring-4 ring-[#17c47d]'
                  : 'ring-4 ring-[#ff476c]'
                : isLocked
                  ? 'opacity-70'
                  : 'active:scale-[0.98]'
            }`}
          >
            <span className="flex size-[66px] shrink-0 items-center justify-center rounded-full bg-white text-[#105bfa] shadow-sm">
              <Check className="size-8 stroke-[3.2]" />
            </span>
            <div>
              <p className="font-display text-[36px] font-extrabold leading-none">Benar</p>
              <p className="mt-1 font-display text-[17px] font-semibold text-white/90">True</p>
            </div>
          </button>

          <button
            type="button"
            disabled={isLocked}
            onClick={() => handleChoose(false)}
            className={`flex h-[136px] items-center justify-center gap-5 rounded-[22px] bg-gradient-to-b from-[#ff5371] to-[#e9355d] px-6 text-left text-white shadow-[0_18px_36px_rgba(128,16,44,0.28)] transition-all duration-200 hover:-translate-y-0.5 disabled:cursor-default ${
              pickedChoice === false
                ? borderTone === 'correct'
                  ? 'scale-[1.02] ring-4 ring-[#17c47d]'
                  : 'ring-4 ring-[#ff476c]'
                : isLocked
                  ? 'opacity-70'
                  : 'active:scale-[0.98]'
            }`}
          >
            <span className="flex size-[66px] shrink-0 items-center justify-center rounded-full bg-white text-[#e9355d] shadow-sm">
              <X className="size-8 stroke-[3.2]" />
            </span>
            <div>
              <p className="font-display text-[36px] font-extrabold leading-none">Salah</p>
              <p className="mt-1 font-display text-[17px] font-semibold text-white/90">False</p>
            </div>
          </button>
        </div>
      </div>
    </GameplayStage>
  )
}
