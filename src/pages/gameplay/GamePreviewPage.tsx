import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, BookOpen } from 'lucide-react'
import lightGameSvg from '@/assets/gameplay/light-game.svg'
import openBookGameSvg from '@/assets/gameplay/open-book-game.svg'
import {
  GameBottomDashes,
  GameNextButton,
  GameQuestionBanner,
  GameSurrenderButton,
} from '@/components/gameplay/GameQuestionBanner'
import { GameplayStage } from '@/components/gameplay/GameplayStage'
import { usePreview } from '@/context/PreviewContext'
import { PREVIEW_QUIZ_QUESTIONS } from '@/data/mockPart7'

const LETTERS = ['A', 'B', 'C', 'D'] as const

export function GamePreviewPage() {
  const navigate = useNavigate()
  const { showToast, triggerAnswerFeedback } = usePreview()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<number, number>>({ 0: 0 })
  const [marked, setMarked] = useState<number[]>([])
  const [secondsLeft, setSecondsLeft] = useState(45)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused) return
    const t = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0))
    }, 1000)
    return () => window.clearInterval(t)
  }, [paused])

  const q = PREVIEW_QUIZ_QUESTIONS[currentIndex] ?? PREVIEW_QUIZ_QUESTIONS[0]!
  const score = Object.entries(answers).reduce((acc, [idxStr, opt]) => {
    const item = PREVIEW_QUIZ_QUESTIONS[Number(idxStr)]
    if (!item) return acc
    return acc + (opt === item.correctIndex ? 10 : -5)
  }, 0)
  const isMarked = marked.includes(currentIndex)
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const ss = String(secondsLeft % 60).padStart(2, '0')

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
      helperHint="Pratinjau • Jaringan Komputer"
    >
      <div className="relative mx-auto flex w-full max-w-[1366px] flex-1 flex-col justify-between gap-3 pt-1 lg:block lg:pt-2">
        <div className="my-auto grid items-start gap-3 sm:gap-6 lg:my-0 lg:grid-cols-[minmax(0,990px)_346px]">
          {/* Left: Soal Pilihan Ganda Banner */}
          <GameQuestionBanner
            badgeLabel={`Soal ${currentIndex + 1} dari ${PREVIEW_QUIZ_QUESTIONS.length}`}
            illustration="book"
            cardClassName="px-4 pb-5 pt-7 sm:px-11 sm:pb-9 sm:pt-12"
          >
            <div className="flex items-center justify-between gap-2 pl-0 sm:pl-24">
              <span className="inline-flex h-[36px] items-center gap-2 whitespace-nowrap rounded-full bg-[#dce8ff] px-3 font-display text-[12.5px] font-extrabold text-[#1647ad] sm:h-[40px] sm:gap-2.5 sm:px-4 sm:text-[14px]">
                <span className="flex items-center -space-x-1">
                  <span className="size-2.5 rounded-full bg-[#246bfd]" />
                  <span className="size-2.5 rounded-full bg-[#6099ff]" />
                </span>
                <span>Pilihan Ganda</span>
              </span>

              <button
                type="button"
                onClick={toggleMark}
                className={`inline-flex h-[36px] items-center gap-1.5 whitespace-nowrap rounded-full px-3 font-display text-[12.5px] font-bold transition-colors sm:h-[40px] sm:gap-2 sm:px-4 sm:text-[13.5px] ${
                  isMarked
                    ? 'bg-[#fff2d6] text-[#9a6300] ring-1 ring-[#ffc53d]'
                    : 'bg-white/90 text-[#1647ad] shadow-xs hover:bg-white'
                }`}
              >
                <BookOpen className="size-3.5 sm:size-4" />
                <span>{isMarked ? 'Ditandai' : 'Tandai soal'}</span>
              </button>
            </div>

            <h1 className="mt-3 font-display text-[18px] font-extrabold leading-snug text-[#10256e] sm:mt-5 sm:text-[31px]">
              {q.question}
            </h1>
            <p className="mt-1 font-display text-[12px] font-semibold text-[#52658d] sm:mt-2 sm:text-[15px]">
              Pilih satu jawaban yang paling tepat.
            </p>

            <div className="mt-3.5 space-y-2 sm:mt-6 sm:space-y-3">
              {q.options.map((opt, idx) => {
                const picked = answers[currentIndex] === idx
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setAnswers((prev) => ({ ...prev, [currentIndex]: idx }))
                      triggerAnswerFeedback(idx === q.correctIndex)
                    }}
                    className={`flex min-h-[48px] w-full items-center gap-3 rounded-[12px] px-3 py-2 text-left transition-all sm:min-h-[58px] sm:gap-4 sm:rounded-[16px] sm:px-4 sm:py-3 ${
                      picked
                        ? 'bg-gradient-to-r from-[#d4e3ff] to-[#c4d8ff] shadow-[0_8px_20px_rgba(36,107,253,0.18)] ring-2 ring-[#246bfd]'
                        : 'border border-[#dce7ff] bg-white/95 hover:bg-white'
                    }`}
                  >
                    <span
                      className={`flex size-9 shrink-0 items-center justify-center rounded-xl font-display text-[14px] font-extrabold ${
                        picked ? 'bg-[#246bfd] text-white' : 'bg-[#e6efff] text-[#246bfd]'
                      }`}
                    >
                      {LETTERS[idx]}
                    </span>
                    <span
                      className={`font-display text-[16px] font-bold ${
                        picked ? 'text-[#0b52f5]' : 'text-[#10256e]'
                      }`}
                    >
                      {opt}
                    </span>
                  </button>
                )
              })}
            </div>
          </GameQuestionBanner>

          {/* Right Sidebar: Nomor Soal & Mode Pratinjau */}
          <aside className="flex flex-col gap-3 sm:gap-5 lg:pt-10">
            <div className="relative overflow-hidden rounded-[18px] border border-white/80 bg-gradient-to-b from-[#f9fbff] to-[#e9f1ff] p-3.5 shadow-[0_18px_40px_rgba(9,36,119,0.22)] sm:rounded-[24px] sm:p-6">
              <img
                src={openBookGameSvg}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-3 -right-2 h-[74px] w-auto opacity-30"
              />
              <h2 className="relative z-10 font-display text-[20px] font-extrabold text-[#10256e]">
                Nomor Soal
              </h2>

              <div className="relative z-10 mt-2.5 grid grid-cols-5 gap-1.5 sm:mt-5 sm:gap-2.5">
                {PREVIEW_QUIZ_QUESTIONS.map((item, idx) => {
                  const isActive = idx === currentIndex
                  const isAnswered = answers[idx] !== undefined && !isActive
                  const isFlagged = marked.includes(idx)
                  return (
                    <button
                      key={item.number}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      className={`relative flex h-[36px] items-center justify-center rounded-[9px] font-display text-[13px] font-extrabold transition-colors sm:h-[48px] sm:rounded-[12px] sm:text-[16px] ${
                        isActive
                          ? 'bg-gradient-to-b from-[#2372ff] to-[#0853f6] text-white shadow-sm'
                          : isAnswered
                            ? 'bg-[#d9e7ff] text-[#1647ad]'
                            : 'bg-white text-[#657994] hover:bg-[#e5efff]'
                      }`}
                    >
                      {item.number}
                      {isFlagged && (
                        <span className="absolute -right-1 -top-1 size-2.5 rounded-full bg-[#f59e0b]" />
                      )}
                    </button>
                  )
                })}
              </div>

              <div className="relative z-10 mt-5 hidden space-y-1 font-display text-[14px] font-semibold text-[#1a4e9d] lg:block">
                <p>{currentIndex + 1}       Sedang dikerjakan</p>
                <p>2–10  Belum dijawab</p>
              </div>
              <p className="relative z-10 mt-5 hidden font-display text-[13px] font-medium leading-relaxed text-[#52658d] lg:block">
                Jawabanmu akan tersimpan saat berpindah ke soal berikutnya.
              </p>
            </div>

            <div className="relative hidden overflow-hidden rounded-[24px] border border-white/80 bg-gradient-to-b from-[#f3f7ff] to-[#e2edff] p-6 shadow-[0_14px_32px_rgba(9,36,119,0.18)] lg:block">
              <img
                src={lightGameSvg}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-2 -right-2 h-[82px] w-auto opacity-65"
              />
              <h3 className="relative z-10 font-display text-[20px] font-extrabold text-[#10256e]">
                Mode pratinjau
              </h3>
              <p className="relative z-10 mt-3 font-display text-[14px] font-medium leading-relaxed text-[#3e4279]">
                Uji soal, waktu, dan tampilan sebelum kuis dibagikan. Hasil percobaan tidak masuk
                ke nilai kelas.
              </p>
            </div>
          </aside>
        </div>

        {/* Bottom Actions */}
        <div className="mt-1 grid shrink-0 grid-cols-2 gap-2.5 sm:mt-7 sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
          <GameSurrenderButton
            className="w-full sm:w-auto"
            onClick={() => showToast(`Mode Pratinjau: Kunci jawaban soal ${currentIndex + 1} ditampilkan.`)}
          />

          <div className="order-3 col-span-2 flex flex-col items-center gap-2 text-center sm:order-2 sm:col-span-1">
            <button
              type="button"
              onClick={() => navigate('/teacher/quizzes/new')}
              className="inline-flex h-[46px] w-full items-center justify-center gap-2 rounded-[12px] bg-[#1647ad]/90 px-5 font-display text-[14px] font-extrabold text-white shadow-md hover:bg-[#1647ad] sm:w-auto"
            >
              <ArrowLeft className="size-4" />
              <span>Kembali ke editor</span>
            </button>
            <p className="font-display text-[13px] font-semibold text-white/95">
              Pratinjau tidak memengaruhi hasil siswa.
            </p>
          </div>

          <GameNextButton
            className="w-full sm:order-3 sm:w-auto"
            label={currentIndex < PREVIEW_QUIZ_QUESTIONS.length - 1 ? 'Selanjutnya' : 'Selesai'}
            variant={currentIndex < PREVIEW_QUIZ_QUESTIONS.length - 1 ? 'blue' : 'emerald'}
            onClick={() => {
              if (currentIndex < PREVIEW_QUIZ_QUESTIONS.length - 1) {
                setCurrentIndex((prev) => prev + 1)
              } else {
                navigate('/play/result')
              }
            }}
          />
        </div>

        <div className="hidden sm:block">
          <GameBottomDashes />
        </div>
      </div>
    </GameplayStage>
  )
}
