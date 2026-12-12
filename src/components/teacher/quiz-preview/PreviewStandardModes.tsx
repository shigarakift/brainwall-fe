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
    <div className="relative mx-auto flex w-full max-w-[1520px] flex-1 flex-col items-center justify-center gap-3 pt-1 xl:block xl:pb-6 xl:pt-4">
      <div className="grid w-full items-start gap-3 sm:gap-6 xl:grid-cols-[80px_minmax(0,1180px)_262px] xl:justify-center">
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
          cardClassName="px-3.5 pb-5 pt-8 sm:px-12 sm:pb-9 sm:pt-14"
        >
          <div
            key={`pg-q-${questionIdx}`}
            className={`animate-question-enter transition-all duration-500 ease-in-out ${
              isFadingOut ? '-translate-y-2 opacity-0' : 'translate-y-0 opacity-100'
            }`}
          >
            <div className="mx-auto flex max-w-[700px] flex-wrap items-center justify-center gap-1.5 pt-1 text-center font-display text-[18px] font-extrabold leading-snug text-[#102678] sm:gap-2.5 sm:text-[34px]">
              <span>{q.promptPrefix}</span>
              {q.highlightToken && (
                <span className="rounded-[8px] bg-[#d2e1ff] px-2.5 py-0.5 text-[#102678] sm:rounded-[12px] sm:px-4 sm:py-1">
                  {q.highlightToken}
                </span>
              )}
              <span>{q.promptSuffix}</span>
            </div>

            {/* 2x2 Options (stays 2x2 side-by-side on mobile!) */}
            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-8 sm:gap-6">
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
                    className={`flex min-h-[58px] items-center justify-between gap-2 rounded-[14px] px-2.5 py-2.5 text-left transition-all duration-200 hover:-translate-y-0.5 disabled:cursor-default sm:min-h-[92px] sm:gap-4 sm:rounded-[24px] sm:px-5 sm:py-4 ${
                      isCorrectPick
                        ? 'bg-gradient-to-r from-[#dff9ee] to-[#ccf5e3] ring-2 ring-[#17c47d] shadow-[0_10px_24px_rgba(23,196,125,0.24)]'
                        : isWrongPick
                          ? 'animate-auth-shake bg-gradient-to-r from-[#ffecef] to-[#ffe1e6] ring-2 ring-[#ff476c] shadow-[0_10px_24px_rgba(255,71,108,0.22)]'
                          : isSelected
                            ? 'bg-gradient-to-r from-[#cfe0ff] to-[#bdd4ff] shadow-[0_10px_24px_rgba(36,107,253,0.24)] ring-2 ring-[#246bfd]'
                            : 'bg-white/95 hover:bg-white'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2 sm:gap-4">
                      <span
                        className={`flex size-7 shrink-0 items-center justify-center rounded-full font-display text-[13px] font-extrabold sm:size-[50px] sm:text-[20px] ${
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
                      <span className="font-display text-[12.5px] font-bold leading-snug text-[#102678] sm:text-[19px]">
                        {opt}
                      </span>
                    </div>

                    {isSelected && (
                      <span
                        className={`hidden size-6 shrink-0 items-center justify-center rounded-full text-white sm:flex sm:size-[44px] ${
                          isCorrectPick
                            ? 'bg-[#17c47d]'
                            : isWrongPick
                              ? 'bg-[#ff476c]'
                              : 'bg-[#246bfd]'
                        }`}
                      >
                        <IconPreviewCheck className="h-[10px] w-[14px] sm:h-[16px] sm:w-[22px]" />
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        </GameQuestionBanner>

        {/* Right Progress Ring Card (compact horizontal bar on mobile/tablet, vertical sidebar on xl+) */}
        <aside className="relative flex flex-row items-center justify-between gap-3 overflow-hidden rounded-[18px] border border-white/80 bg-gradient-to-b from-[#f8fbff] to-[#e7f0ff] px-4 py-3 shadow-[0_24px_48px_rgba(5,32,120,0.2)] sm:rounded-[24px] xl:mt-10 xl:flex-col xl:rounded-[30px] xl:px-6 xl:py-7">
          <img
            src={openBookGameSvg}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-2 -right-2 hidden h-[72px] w-auto opacity-30 xl:block"
          />
          <div className="relative z-10 flex items-center gap-2">
            <span className="flex items-end gap-1">
              <span className="h-2.5 w-1 rounded bg-[#246bfd] xl:h-3 xl:w-1.5" />
              <span className="h-4 w-1 rounded bg-[#246bfd] xl:h-5 xl:w-1.5" />
              <span className="h-5 w-1 rounded bg-[#246bfd] xl:h-7 xl:w-1.5" />
            </span>
            <span className="font-display text-[14px] font-extrabold text-[#102678] sm:text-[17px] xl:text-[20px]">
              Progress Quiz
            </span>
          </div>

          <div className="relative z-10 flex size-[54px] shrink-0 items-center justify-center sm:size-[68px] xl:my-5 xl:size-[164px]">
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
            <span className="absolute font-display text-[13px] font-extrabold text-[#102678] sm:text-[16px] xl:text-[36px]">
              {pct}%
            </span>
          </div>

          <div className="relative z-10 min-w-[84px] text-right xl:w-full xl:text-center">
            <p className="font-display text-[15px] font-extrabold text-[#102678] sm:text-[18px] xl:text-[22px]">
              {displayNum} / {totalQuestions}
            </p>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#bed3ff] xl:mt-3 xl:h-3">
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
    <div className="mx-auto flex w-full max-w-[1072px] flex-1 flex-col justify-between gap-3 pt-1 sm:block sm:pb-6 sm:pt-3">
      <div className="flex shrink-0 items-center justify-between gap-2">
        <button
          type="button"
          onClick={onOpenModeMenu}
          className="inline-flex h-[38px] items-center gap-1.5 rounded-[10px] bg-[#e1eaff] px-3.5 font-display text-[13px] font-bold text-[#1647ad] transition-colors hover:bg-white sm:h-[52px] sm:gap-2 sm:rounded-[12px] sm:px-5 sm:text-[17px]"
        >
          <span>‹  Kembali ke mode</span>
        </button>
        <span className="font-display text-[14px] font-bold text-white sm:text-[20px]">
          Soal {displayNum} dari 10
        </span>
      </div>

      <div className="my-auto flex flex-col gap-3.5 py-2 sm:my-0 sm:block sm:py-0">
        <div className="sm:mt-4">
          <GameQuestionBanner
            badgeLabel="Benar dan Salah"
            illustration="question"
            cardClassName="px-4 pb-5 pt-7 text-center sm:px-8 sm:pb-9 sm:pt-14"
          >
            <h2 className="whitespace-pre-line font-display text-[20px] font-extrabold leading-snug text-[#092477] sm:text-[40px] sm:leading-tight">
              {item.statement}
            </h2>
            <p className="mt-2 font-display text-[12.5px] font-semibold text-[#52658d] sm:mt-5 sm:text-[19px]">
              Tentukan apakah pernyataan di atas benar atau salah.
            </p>
          </GameQuestionBanner>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:mt-7 sm:gap-6">
          <button
            type="button"
            onClick={() => handleChoose(true)}
            className={`flex h-[76px] items-center justify-center gap-2.5 rounded-[16px] bg-[#246bfd] px-3 text-left text-white shadow-[0_14px_30px_rgba(5,32,120,0.24)] transition-transform hover:-translate-y-0.5 sm:h-[130px] sm:justify-start sm:gap-6 sm:rounded-[22px] sm:px-10 ${
              picked === true ? 'ring-4 ring-white' : ''
            }`}
          >
            <span className="flex size-[38px] shrink-0 items-center justify-center rounded-full bg-white text-[#246bfd] sm:size-[66px]">
              <IconPreviewCheckLg className="h-[15px] w-[20px] sm:h-[22px] sm:w-[32px]" />
            </span>
            <div>
              <p className="font-display text-[19px] font-extrabold leading-none sm:text-[36px]">
                Benar
              </p>
              <p className="mt-0.5 font-display text-[11.5px] font-semibold text-white/85 sm:mt-1 sm:text-[17px]">
                True
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleChoose(false)}
            className={`flex h-[76px] items-center justify-center gap-2.5 rounded-[16px] bg-[#7154d9] px-3 text-left text-white shadow-[0_14px_30px_rgba(5,32,120,0.24)] transition-transform hover:-translate-y-0.5 sm:h-[130px] sm:justify-start sm:gap-6 sm:rounded-[22px] sm:px-10 ${
              picked === false ? 'ring-4 ring-white' : ''
            }`}
          >
            <span className="flex size-[38px] shrink-0 items-center justify-center rounded-full bg-white text-[#7154d9] sm:size-[66px]">
              <IconPreviewCrossLg className="size-[15px] sm:size-[24px]" />
            </span>
            <div>
              <p className="font-display text-[19px] font-extrabold leading-none sm:text-[36px]">
                Salah
              </p>
              <p className="mt-0.5 font-display text-[11.5px] font-semibold text-white/85 sm:mt-1 sm:text-[17px]">
                False
              </p>
            </div>
          </button>
        </div>
      </div>

      <div className="shrink-0">
        <div className="rounded-[14px] bg-[#f4f7ff] px-4 py-3 shadow-[0_10px_24px_rgba(9,36,119,0.16)] sm:mt-8 sm:rounded-[18px] sm:px-6 sm:py-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-display text-[14px] font-extrabold text-[#102678] sm:text-[20px]">
              {answeredCount} / 10 soal terjawab
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#d5e2ff] sm:mt-3.5 sm:h-2.5">
            <div
              className="h-full rounded-full bg-[#246bfd] transition-all"
              style={{ width: `${answeredCount * 10}%` }}
            />
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 sm:mt-6 sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
          <GameSurrenderButton
            className="w-full sm:w-auto"
            onClick={() => {
              setPicked(item.answer)
              onFeedback(`Menyerah! Pernyataan bernilai ${item.answer ? 'Benar' : 'Salah'}.`)
            }}
          />
          <GameNextButton
            className="w-full sm:w-auto"
            onClick={() => setQuestionIdx((n) => (n + 1) % 10)}
          />
        </div>
        <div className="hidden sm:block">
          <GameBottomDashes />
        </div>
      </div>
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
    <div className="mx-auto flex w-full max-w-[960px] flex-1 flex-col justify-between gap-3 pt-1 sm:block sm:pb-6 sm:pt-3">
      <div className="flex shrink-0 items-center justify-between font-display text-[12.5px] font-bold text-white sm:text-[15px]">
        <span>Tantangan jawab soal</span>
        <span>Soal {questionIdx + 1} dari {SHORT_ANSWER_QUESTIONS_10.length}</span>
      </div>

      <div className="my-auto flex flex-col gap-4 py-2 sm:my-0 sm:block sm:py-0">
        <div className="sm:mt-4">
          <GameQuestionBanner
            badgeLabel={
              <span className="flex items-center gap-2">
                <IconModePuzzleMono className="size-4 text-white sm:size-5" />
                <span>Isian singkat</span>
              </span>
            }
            illustration="light"
            borderTone={borderTone}
            cardClassName="flex min-h-[120px] items-center justify-center px-5 pb-6 pt-8 sm:min-h-[200px] sm:px-8 sm:py-12 sm:pt-14"
          >
            <div
              key={`sa-q-${questionIdx}`}
              className={`animate-question-enter text-center transition-all duration-500 ease-in-out ${
                isFadingOut ? '-translate-y-2 opacity-0' : 'translate-y-0 opacity-100'
              }`}
            >
              <p className="flex flex-wrap items-center justify-center gap-2 font-display text-[20px] font-extrabold text-[#092477] sm:gap-3 sm:text-[34px]">
                <span>{sa.prompt}</span>
                {sa.highlightToken && (
                  <span className="rounded-[8px] bg-[#d2e1ff] px-2.5 py-0.5 text-[#092477] sm:rounded-[10px] sm:px-4">
                    {sa.highlightToken}
                  </span>
                )}
                <span>{sa.suffix ?? '?'}</span>
              </p>
            </div>
          </GameQuestionBanner>
        </div>

        <div className="sm:mt-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-display text-[14.5px] font-extrabold text-white sm:text-[18px]">
              Jawabanmu
            </span>
            <span className="font-display text-[12px] font-medium text-white/85 sm:text-[15px]">
              Ketik jawaban pada kolom berikut.
            </span>
          </div>

          <label className="mt-2 flex h-[52px] items-center gap-3 rounded-[12px] border border-white/80 bg-[#f9fbff] px-4 shadow-[0_12px_28px_rgba(9,36,119,0.18)] sm:mt-2.5 sm:h-[72px] sm:gap-4 sm:rounded-[14px] sm:px-6">
            <IconPreviewPencil className="size-5 shrink-0 text-[#246bfd] sm:size-6" />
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
              className="w-full bg-transparent font-display text-[15px] font-semibold text-[#092477] placeholder:text-[#526387] outline-none sm:text-[20px]"
            />
          </label>
        </div>
      </div>

      <div className="shrink-0">
        <div className="grid grid-cols-2 gap-3 sm:mt-7 sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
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

        <div className="relative mt-3 flex items-center justify-center sm:mt-5">
          <img src={lightGameSvg} alt="" aria-hidden="true" className="mr-2 hidden h-6 w-6 opacity-80 sm:inline-block" />
          <p className="text-center font-display text-[12.5px] font-medium text-white/95 sm:text-[16px]">
            Ayo jawab soal nya,kamu pasti bisa!!
          </p>
        </div>
      </div>
    </div>
  )
}
