import { useEffect, useRef, useState } from 'react'
import lightGameSvg from '@/assets/gameplay/light-game.svg'
import openBookGameSvg from '@/assets/gameplay/open-book-game.svg'
import {
  GameBottomDashes,
  GameNextButton,
  GameQuestionBanner,
  GameSurrenderButton,
} from '@/components/gameplay/GameQuestionBanner'
import {
  IconModePuzzleMono,
  IconPreviewCheck,
  IconPreviewCheckLg,
  IconPreviewCrossLg,
  IconPreviewPencil,
} from '@/components/teacher/FigmaIcons'
import {
  INITIAL_MCQ_QUESTIONS,
  INITIAL_TRUE_FALSE_QUESTIONS,
  SHORT_ANSWER_QUESTIONS_10,
} from '@/data/mockPart4'
import { usePreview } from '@/context/PreviewContext'

interface ScoreCallbackProps {
  onAddScore: (delta: number) => void
  onFeedback: (msg: string) => void
  onOpenModeMenu: () => void
  onComplete?: (stats: {
    correctCount: number
    wrongCount: number
    totalQuestions: number
  }) => void
}

const LETTERS = ['A', 'B', 'C', 'D'] as const

export function PilihanGandaBoard({ onAddScore, onFeedback, onComplete }: ScoreCallbackProps) {
  const { triggerAnswerFeedback } = usePreview()
  const [questionIdx, setQuestionIdx] = useState(0)
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null)
  const [borderTone, setBorderTone] = useState<'default' | 'correct' | 'wrong'>('default')
  const [isFadingOut, setIsFadingOut] = useState(false)
  const [isLocked, setIsLocked] = useState(false)
  const [answeredIndices, setAnsweredIndices] = useState<Set<number>>(() => new Set())
  const [correctTotal, setCorrectTotal] = useState(0)
  const [wrongTotal, setWrongTotal] = useState(0)

  const fadeTimerRef = useRef<number | null>(null)
  const advanceTimerRef = useRef<number | null>(null)
  const resetWrongTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (fadeTimerRef.current !== null) window.clearTimeout(fadeTimerRef.current)
      if (advanceTimerRef.current !== null) window.clearTimeout(advanceTimerRef.current)
      if (resetWrongTimerRef.current !== null) window.clearTimeout(resetWrongTimerRef.current)
    }
  }, [])

  const totalQuestions = Math.min(10, INITIAL_MCQ_QUESTIONS.length)
  const q = INITIAL_MCQ_QUESTIONS[questionIdx % INITIAL_MCQ_QUESTIONS.length]!
  const displayNum = (questionIdx % totalQuestions) + 1
  const pct = Math.min(100, Math.round((answeredIndices.size / Math.max(1, totalQuestions)) * 100))
  const circumference = 2 * Math.PI * 66

  const handleSelectOption = (idx: number) => {
    if (isLocked) return
    setSelectedIdx(idx)

    const ok = idx === q.correctIndex
    triggerAnswerFeedback(ok)

    if (!ok) {
      setWrongTotal((w) => w + 1)
      onAddScore(-5)
      setBorderTone('wrong')
      if (resetWrongTimerRef.current !== null) window.clearTimeout(resetWrongTimerRef.current)
      resetWrongTimerRef.current = window.setTimeout(() => {
        setBorderTone('default')
        setSelectedIdx(null)
        resetWrongTimerRef.current = null
      }, 900)
      return
    }

    if (!answeredIndices.has(questionIdx)) {
      const next = new Set(answeredIndices)
      next.add(questionIdx)
      setAnsweredIndices(next)
    }
    const nextCorrect = correctTotal + 1
    setCorrectTotal(nextCorrect)
    onAddScore(10)
    setBorderTone('correct')
    setIsLocked(true)

    if (fadeTimerRef.current !== null) window.clearTimeout(fadeTimerRef.current)
    if (advanceTimerRef.current !== null) window.clearTimeout(advanceTimerRef.current)

    fadeTimerRef.current = window.setTimeout(() => {
      setIsFadingOut(true)
    }, 950)

    advanceTimerRef.current = window.setTimeout(() => {
      if (questionIdx < totalQuestions - 1) {
        setQuestionIdx((n) => n + 1)
        setSelectedIdx(null)
        setBorderTone('default')
        setIsFadingOut(false)
        setIsLocked(false)
      } else if (onComplete) {
        onComplete({
          correctCount: nextCorrect,
          wrongCount: wrongTotal,
          totalQuestions,
        })
      } else {
        setQuestionIdx(0)
        setSelectedIdx(null)
        setAnsweredIndices(new Set())
        setBorderTone('default')
        setIsFadingOut(false)
        setIsLocked(false)
        onFeedback('Semua 10 soal Pilihan Ganda selesai!')
      }
    }, 1500)
  }

  return (
    <div className="relative mx-auto flex w-full max-w-[1520px] flex-col items-center pb-6 pt-4">
      <div className="grid w-full items-start gap-6 xl:grid-cols-[80px_minmax(0,1180px)_262px] xl:justify-center">
        <div className="hidden xl:block" />

        {/* Question Card Banner */}
        <GameQuestionBanner
          badgeLabel={
            <span>
              <span className="mr-1.5 text-white/90">✦</span>
              Pertanyaan {displayNum} dari {totalQuestions}
            </span>
          }
          illustration="light"
          borderTone={borderTone}
          cardClassName="px-6 pb-8 pt-12 sm:px-12 sm:pb-9 sm:pt-14"
        >
          <div
            key={`pg-q-${questionIdx}`}
            className={`animate-question-enter transition-all duration-500 ease-in-out ${
              isFadingOut ? '-translate-y-2 opacity-0' : 'translate-y-0 opacity-100'
            }`}
          >
            <div className="mx-auto flex max-w-[700px] flex-wrap items-center justify-center gap-2.5 pt-1 text-center font-display text-[26px] font-extrabold leading-snug text-[#102678] sm:text-[34px]">
              <span>{q.promptPrefix}</span>
              {q.highlightToken && (
                <span className="rounded-[12px] bg-[#d2e1ff] px-4 py-1 text-[#102678]">
                  {q.highlightToken}
                </span>
              )}
              <span>{q.promptSuffix}</span>
            </div>

            {/* 2x2 Options */}
            <div className="mt-8 grid gap-4 sm:grid-cols-2 sm:gap-6">
              {q.options.map((opt, idx) => {
                const isSelected = selectedIdx === idx
                const isCorrectPick = isSelected && borderTone === 'correct'
                const isWrongPick = isSelected && borderTone === 'wrong'
                return (
                  <button
                    key={`${questionIdx}-${LETTERS[idx]}`}
                    type="button"
                    disabled={isLocked}
                    onClick={() => handleSelectOption(idx)}
                    className={`flex min-h-[92px] items-center justify-between gap-4 rounded-[24px] px-5 py-4 text-left transition-all duration-200 hover:-translate-y-0.5 disabled:cursor-default ${
                      isCorrectPick
                        ? 'bg-gradient-to-r from-[#dff9ee] to-[#ccf5e3] ring-2 ring-[#17c47d] shadow-[0_10px_24px_rgba(23,196,125,0.24)]'
                        : isWrongPick
                          ? 'animate-auth-shake bg-gradient-to-r from-[#ffecef] to-[#ffe1e6] ring-2 ring-[#ff476c] shadow-[0_10px_24px_rgba(255,71,108,0.22)]'
                          : isSelected
                            ? 'bg-gradient-to-r from-[#cfe0ff] to-[#bdd4ff] shadow-[0_10px_24px_rgba(36,107,253,0.24)] ring-2 ring-[#246bfd]'
                            : 'bg-white/95 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <span
                        className={`flex size-[50px] shrink-0 items-center justify-center rounded-full font-display text-[20px] font-extrabold ${
                          isCorrectPick
                            ? 'bg-[#17c47d] text-white'
                            : isWrongPick
                              ? 'bg-[#ff476c] text-white'
                              : isSelected
                                ? 'bg-[#9bc0ff] text-[#052eda]'
                                : 'bg-[#d9e6ff] text-[#052eda]'
                        }`}
                      >
                        {LETTERS[idx]}
                      </span>
                      <span className="font-display text-[17px] font-bold leading-snug text-[#102678] sm:text-[19px]">
                        {opt}
                      </span>
                    </div>

                    {isSelected && (
                      <span
                        className={`flex size-[44px] shrink-0 items-center justify-center rounded-full text-white ${
                          isCorrectPick
                            ? 'bg-[#17c47d]'
                            : isWrongPick
                              ? 'bg-[#ff476c]'
                              : 'bg-[#246bfd]'
                        }`}
                      >
                        <IconPreviewCheck className="h-[16px] w-[22px]" />
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        </GameQuestionBanner>

        {/* Right Progress Ring Card */}
        <aside className="relative flex flex-col items-center justify-between overflow-hidden rounded-[30px] border border-white/80 bg-gradient-to-b from-[#f8fbff] to-[#e7f0ff] px-6 py-7 shadow-[0_24px_48px_rgba(5,32,120,0.2)] xl:mt-10">
          <img
            src={openBookGameSvg}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-2 -right-2 h-[72px] w-auto opacity-30"
          />
          <div className="relative z-10 flex items-center gap-2.5">
            <span className="flex items-end gap-1">
              <span className="h-3 w-1.5 rounded bg-[#246bfd]" />
              <span className="h-5 w-1.5 rounded bg-[#246bfd]" />
              <span className="h-7 w-1.5 rounded bg-[#246bfd]" />
            </span>
            <span className="font-display text-[20px] font-extrabold text-[#102678]">
              Progress Quiz
            </span>
          </div>

          <div className="relative z-10 my-5 flex size-[164px] items-center justify-center">
            <svg viewBox="0 0 164 164" className="size-full -rotate-90" aria-hidden="true">
              <circle
                cx="82"
                cy="82"
                r="66"
                stroke="#bed3ff"
                strokeWidth="18"
                fill="none"
              />
              <circle
                cx="82"
                cy="82"
                r="66"
                stroke="#246bfd"
                strokeWidth="18"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={circumference * (1 - pct / 100)}
                className="transition-all duration-500"
              />
            </svg>
            <span className="absolute font-display text-[36px] font-extrabold text-[#102678]">
              {pct}%
            </span>
          </div>

          <div className="relative z-10 w-full text-center">
            <p className="font-display text-[22px] font-extrabold text-[#102678]">
              {displayNum} / {totalQuestions}
            </p>
            <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-[#bed3ff]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#246bfd] to-[#4f8bff] transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}

export function BenarSalahBoard({ onAddScore, onFeedback, onOpenModeMenu }: ScoreCallbackProps) {
  const { triggerAnswerFeedback } = usePreview()
  const [questionIdx, setQuestionIdx] = useState(3)
  const [picked, setPicked] = useState<boolean | null>(null)
  const [answeredCount, setAnsweredCount] = useState(3)

  const item = INITIAL_TRUE_FALSE_QUESTIONS[questionIdx % INITIAL_TRUE_FALSE_QUESTIONS.length]!
  const displayNum = (questionIdx % 10) + 1

  const handleChoose = (val: boolean) => {
    setPicked(val)
    const isCorrect = val === item.answer
    triggerAnswerFeedback(isCorrect)
    onAddScore(isCorrect ? 10 : -5)
    onFeedback(isCorrect ? `Tepat! ${item.explanation} (+10)` : `Belum tepat (−5). ${item.explanation}`)
    setAnsweredCount((c) => Math.min(10, c + 1))
    window.setTimeout(() => {
      setPicked(null)
      setQuestionIdx((n) => (n + 1) % 10)
    }, 650)
  }

  return (
    <div className="mx-auto w-full max-w-[1072px] pb-6 pt-3">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onOpenModeMenu}
          className="inline-flex h-[52px] items-center gap-2 rounded-[12px] bg-[#e1eaff] px-5 font-display text-[17px] font-bold text-[#1647ad] transition-colors hover:bg-white"
        >
          <span>‹  Kembali ke mode</span>
        </button>
        <span className="font-display text-[20px] font-bold text-white">
          Soal {displayNum} dari 10
        </span>
      </div>

      <div className="mt-4">
        <GameQuestionBanner
          badgeLabel="Benar dan Salah"
          illustration="question"
          cardClassName="px-8 pb-9 pt-12 text-center sm:pt-14"
        >
          <h2 className="whitespace-pre-line font-display text-[32px] font-extrabold leading-tight text-[#092477] sm:text-[40px]">
            {item.statement}
          </h2>
          <p className="mt-5 font-display text-[19px] font-semibold text-[#52658d]">
            Tentukan apakah pernyataan di atas benar atau salah.
          </p>
        </GameQuestionBanner>
      </div>

      <div className="mt-7 grid gap-6 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => handleChoose(true)}
          className={`flex h-[130px] items-center gap-6 rounded-[22px] bg-[#246bfd] px-10 text-left text-white shadow-[0_14px_30px_rgba(5,32,120,0.24)] transition-transform hover:-translate-y-0.5 ${
            picked === true ? 'ring-4 ring-white' : ''
          }`}
        >
          <span className="flex size-[66px] shrink-0 items-center justify-center rounded-full bg-white text-[#246bfd]">
            <IconPreviewCheckLg className="h-[22px] w-[32px]" />
          </span>
          <div>
            <p className="font-display text-[36px] font-extrabold leading-none">Benar</p>
            <p className="mt-1 font-display text-[17px] font-semibold text-white/85">True</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleChoose(false)}
          className={`flex h-[130px] items-center gap-6 rounded-[22px] bg-[#7154d9] px-10 text-left text-white shadow-[0_14px_30px_rgba(5,32,120,0.24)] transition-transform hover:-translate-y-0.5 ${
            picked === false ? 'ring-4 ring-white' : ''
          }`}
        >
          <span className="flex size-[66px] shrink-0 items-center justify-center rounded-full bg-white text-[#7154d9]">
            <IconPreviewCrossLg className="size-[24px]" />
          </span>
          <div>
            <p className="font-display text-[36px] font-extrabold leading-none">Salah</p>
            <p className="mt-1 font-display text-[17px] font-semibold text-white/85">False</p>
          </div>
        </button>
      </div>

      <div className="mt-8 rounded-[18px] bg-[#f4f7ff] px-6 py-5 shadow-[0_10px_24px_rgba(9,36,119,0.16)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-display text-[20px] font-extrabold text-[#102678]">
            {answeredCount} / 10 soal terjawab
          </span>
        </div>
        <div className="mt-3.5 h-2.5 w-full overflow-hidden rounded-full bg-[#d5e2ff]">
          <div
            className="h-full rounded-full bg-[#246bfd] transition-all"
            style={{ width: `${answeredCount * 10}%` }}
          />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <GameSurrenderButton
          onClick={() => {
            setPicked(item.answer)
            onFeedback(`Menyerah! Pernyataan bernilai ${item.answer ? 'Benar' : 'Salah'}.`)
          }}
        />
        <GameNextButton onClick={() => setQuestionIdx((n) => (n + 1) % 10)} />
      </div>
      <GameBottomDashes />
    </div>
  )
}

export function IsianSingkatBoard({ onAddScore, onFeedback, onComplete }: ScoreCallbackProps) {
  const { triggerAnswerFeedback } = usePreview()
  const [questionIdx, setQuestionIdx] = useState(0)
  const [answerText, setAnswerText] = useState('')
  const [borderTone, setBorderTone] = useState<'default' | 'correct' | 'wrong'>('default')
  const [isFadingOut, setIsFadingOut] = useState(false)
  const [isLocked, setIsLocked] = useState(false)
  const [correctTotal, setCorrectTotal] = useState(0)
  const [wrongTotal, setWrongTotal] = useState(0)

  const fadeTimerRef = useRef<number | null>(null)
  const advanceTimerRef = useRef<number | null>(null)
  const borderTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (fadeTimerRef.current !== null) window.clearTimeout(fadeTimerRef.current)
      if (advanceTimerRef.current !== null) window.clearTimeout(advanceTimerRef.current)
      if (borderTimerRef.current !== null) window.clearTimeout(borderTimerRef.current)
    }
  }, [])

  const sa = SHORT_ANSWER_QUESTIONS_10[questionIdx] ?? SHORT_ANSWER_QUESTIONS_10[0]!

  const handleSubmit = () => {
    if (isLocked) return
    const clean = answerText.trim().toLowerCase().replace(/\s+/g, ' ')
    if (!clean) {
      onFeedback('Ketik jawabanmu terlebih dahulu.')
      return
    }

    const ok = sa.acceptableAnswers.some((ans) => ans.toLowerCase() === clean)
    triggerAnswerFeedback(ok)

    if (!ok) {
      setWrongTotal((w) => w + 1)
      onAddScore(-5)
      setBorderTone('wrong')
      if (borderTimerRef.current !== null) window.clearTimeout(borderTimerRef.current)
      borderTimerRef.current = window.setTimeout(() => {
        setBorderTone('default')
        borderTimerRef.current = null
      }, 950)
      return
    }

    const nextCorrect = correctTotal + 1
    setCorrectTotal(nextCorrect)
    onAddScore(10)
    setBorderTone('correct')
    setIsLocked(true)

    if (fadeTimerRef.current !== null) window.clearTimeout(fadeTimerRef.current)
    if (advanceTimerRef.current !== null) window.clearTimeout(advanceTimerRef.current)

    fadeTimerRef.current = window.setTimeout(() => {
      setIsFadingOut(true)
    }, 1050)

    advanceTimerRef.current = window.setTimeout(() => {
      if (questionIdx < SHORT_ANSWER_QUESTIONS_10.length - 1) {
        setQuestionIdx((idx) => idx + 1)
        setAnswerText('')
        setBorderTone('default')
        setIsFadingOut(false)
        setIsLocked(false)
      } else if (onComplete) {
        onComplete({
          correctCount: nextCorrect,
          wrongCount: wrongTotal,
          totalQuestions: SHORT_ANSWER_QUESTIONS_10.length,
        })
      } else {
        setQuestionIdx(0)
        setAnswerText('')
        setBorderTone('default')
        setIsFadingOut(false)
        setIsLocked(false)
        onFeedback('Semua 10 soal selesai!')
      }
    }, 1620)
  }

  return (
    <div className="mx-auto w-full max-w-[960px] pb-6 pt-3">
      <div className="flex items-center justify-between font-display text-[15px] font-bold text-white">
        <span>Tantangan jawab soal</span>
        <span>Soal aktif</span>
      </div>

      <div className="mt-4">
        <GameQuestionBanner
          badgeLabel={
            <span className="flex items-center gap-2.5">
              <IconModePuzzleMono className="size-5 text-white" />
              <span>Isian singkat</span>
            </span>
          }
          illustration="light"
          borderTone={borderTone}
          cardClassName="flex min-h-[200px] items-center justify-center px-8 py-12 sm:pt-14"
        >
          <div
            key={`sa-q-${questionIdx}`}
            className={`animate-question-enter text-center transition-all duration-500 ease-in-out ${
              isFadingOut ? '-translate-y-2 opacity-0' : 'translate-y-0 opacity-100'
            }`}
          >
            <p className="flex flex-wrap items-center justify-center gap-3 font-display text-[26px] font-extrabold text-[#092477] sm:text-[34px]">
              <span>{sa.prompt}</span>
              {sa.highlightToken && (
                <span className="rounded-[10px] bg-[#d2e1ff] px-4 py-0.5 text-[#092477]">
                  {sa.highlightToken}
                </span>
              )}
              <span>{sa.suffix ?? '?'}</span>
            </p>
          </div>
        </GameQuestionBanner>
      </div>

      <div className="mt-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-display text-[18px] font-extrabold text-[#16368d] sm:text-white">
            Jawabanmu
          </span>
          <span className="font-display text-[15px] font-medium text-white/90">
            Ketik jawaban pada kolom berikut.
          </span>
        </div>

        <label className="mt-2.5 flex h-[72px] items-center gap-4 rounded-[14px] border border-white/80 bg-[#f9fbff] px-6 shadow-[0_12px_28px_rgba(9,36,119,0.18)]">
          <IconPreviewPencil className="size-6 shrink-0 text-[#246bfd]" />
          <input
            type="text"
            disabled={isLocked}
            value={answerText}
            onChange={(e) => setAnswerText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                handleSubmit()
              }
            }}
            placeholder="Ketik jawaban di sini..."
            className="w-full bg-transparent font-display text-[20px] font-semibold text-[#092477] placeholder:text-[#526387] outline-none"
          />
        </label>
      </div>

      <div className="mt-7 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
        <GameSurrenderButton
          className="w-full sm:w-auto"
          disabled={isLocked}
          onClick={() => {
            setAnswerText(sa.displayAnswer)
            onFeedback(`Menyerah. Kunci jawaban: ${sa.displayAnswer}. Klik Selanjutnya untuk lanjut.`)
          }}
        />

        <GameNextButton className="w-full sm:w-auto" disabled={isLocked} onClick={handleSubmit} />
      </div>

      <GameBottomDashes />

      <div className="relative mt-5 flex items-center justify-center">
        <img src={lightGameSvg} alt="" aria-hidden="true" className="mr-2 hidden h-6 w-6 opacity-80 sm:inline-block" />
        <p className="text-center font-display text-[16px] font-medium text-white">
          Ayo jawab soal nya,kamu pasti bisa!!
        </p>
      </div>
    </div>
  )
}
