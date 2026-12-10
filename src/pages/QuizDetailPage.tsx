import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Trophy, X } from 'lucide-react'
import { PublicHeader } from '@/components/layout/PublicHeader'
import { PublicFooter } from '@/components/layout/PublicFooter'
import { StudentPageBackdrop } from '@/components/layout/StudentPageBackdrop'
import { QuizIllustration } from '@/components/student/StudentIllustrations'
import { usePreview } from '@/context/PreviewContext'
import { MOCK_QUIZ_QUESTIONS } from '@/data/mockPart2'
import { useAppData } from '@/context/AppDataContext'

export function QuizDetailPage() {
  const { classId, quizId } = useParams<{ classId?: string; quizId?: string }>()
  const { showToast } = usePreview()
  const { classes, quizzes } = useAppData()

  const cls = classes.find((c) => c.id === classId) ?? classes[0]!
  const matchedQuiz = quizzes.find((q) => q.id === quizId) ?? quizzes.find((q) => q.classId === cls.id) ?? quizzes[0]!
  const quiz = {
    id: matchedQuiz.id,
    title: matchedQuiz.title,
    questionCount: matchedQuiz.questionCount,
    durationMinutes: matchedQuiz.durationMinutes,
  }

  // Start at question 3 (index 2) with 1–2 pre-answered and A selected on #3 matching Figma
  const [currentIndex, setCurrentIndex] = useState(2)
  const [answers, setAnswers] = useState<Record<number, number>>({
    0: 1,
    1: 2,
    2: 0,
  })
  const [remainingSeconds, setRemainingSeconds] = useState(12 * 60 + 42)
  const [resultModalOpen, setResultModalOpen] = useState(false)

  useEffect(() => {
    if (resultModalOpen) return
    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [resultModalOpen])

  const totalQuestions = MOCK_QUIZ_QUESTIONS.length
  const currentQ = MOCK_QUIZ_QUESTIONS[currentIndex] ?? MOCK_QUIZ_QUESTIONS[0]!
  const selectedOption = answers[currentIndex]

  const minutes = String(Math.floor(remainingSeconds / 60)).padStart(2, '0')
  const seconds = String(remainingSeconds % 60).padStart(2, '0')
  const progressPercent = Math.round(((currentIndex + 1) / totalQuestions) * 100)

  const handleSelectOption = (optIdx: number) => {
    setAnswers((prev) => ({ ...prev, [currentIndex]: optIdx }))
  }

  const handleNext = () => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((i) => i + 1)
    } else {
      setResultModalOpen(true)
    }
  }

  const handleSkip = () => {
    if (currentIndex < totalQuestions - 1) {
      showToast(`Soal ${currentQ.no} dilewati sementara.`)
      setCurrentIndex((i) => i + 1)
    } else {
      setResultModalOpen(true)
    }
  }

  const correctCount = MOCK_QUIZ_QUESTIONS.reduce((acc, q, idx) => {
    return acc + (answers[idx] === q.correctIndex ? 1 : 0)
  }, 0)
  const answeredCount = Object.keys(answers).length
  const scorePercent = Math.round((correctCount / totalQuestions) * 100)

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-[#faf9ff] text-[#292960]">
      <PublicHeader />

      <StudentPageBackdrop>
        <main className="mx-auto max-w-[1440px] px-4 pb-20 pt-8 sm:px-8 lg:px-[85px] lg:pt-12">
          {/* Back Link */}
          <Link
            to={`/classes/${cls.id}`}
            className="inline-flex items-center gap-1.5 font-display text-[15px] font-bold text-brand hover:underline"
          >
            <ChevronLeft className="size-4" />
            <span>Kembali ke {cls.name}</span>
          </Link>

          {/* Quiz Identity Banner */}
          <section className="mt-5 flex flex-col gap-5 rounded-[18px] bg-[#f0ecff] p-6 sm:flex-row sm:items-center sm:gap-7 sm:px-7">
            <QuizIllustration className="h-[112px] w-[200px] sm:h-[140px] sm:w-[250px]" />
            <div className="min-w-0">
              <span className="inline-flex h-[28px] items-center rounded-[8px] bg-white/75 px-3 font-display text-[14px] font-bold text-[#6150aa]">
                Kuis
              </span>
              <h1 className="mt-2.5 font-display text-[24px] font-bold leading-snug text-[#292960] sm:text-[30px]">
                Kuis: {quiz.title}
              </h1>
              <p className="mt-2 font-display text-[15px] font-medium text-[#3e4279] sm:text-[16px]">
                {cls.name} &nbsp;•&nbsp; {cls.school} &nbsp;•&nbsp; {cls.teacher}
              </p>
            </div>
          </section>

          {/* Quiz Progress Bar */}
          <section className="mt-8 flex flex-col justify-between gap-4 rounded-[18px] bg-surface p-5 sm:flex-row sm:items-center sm:px-6">
            <p className="tabular shrink-0 font-display text-[18px] font-bold text-[#292960] sm:text-[19px]">
              Soal {currentQ.no} dari {totalQuestions}
            </p>

            <div className="h-2 w-full flex-1 overflow-hidden rounded-[4px] bg-[#eae5fa]">
              <div
                className="h-full rounded-[4px] bg-[#8f7ae8] transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <span className="tabular inline-flex h-[28px] shrink-0 items-center justify-center rounded-[8px] bg-[#f0ecff] px-4 font-display text-[14px] font-bold text-[#6150aa]">
              Sisa waktu &nbsp;{minutes}:{seconds}
            </span>
          </section>

          {/* 2-Column Quiz Area */}
          <section className="mt-8 grid items-start gap-[30px] lg:grid-cols-[minmax(0,1fr)_346px]">
            {/* Left Question Card */}
            <article className="flex min-w-0 flex-col justify-between rounded-[18px] bg-surface p-6 sm:p-8">
              <div>
                <span className="inline-flex h-[28px] items-center rounded-[8px] bg-[#f0ecff] px-3 font-display text-[14px] font-bold text-[#6150aa]">
                  {currentQ.typeLabel}
                </span>

                <h2 className="mt-6 whitespace-pre-line font-display text-[22px] font-bold leading-[1.42] text-[#292960] sm:text-[25px]">
                  {currentQ.prompt}
                </h2>
                <p className="mt-3 font-display text-[15px] font-medium text-[#3e4279] sm:text-[16px]">
                  Pilih satu jawaban yang paling tepat.
                </p>

                {/* Options */}
                <div className="mt-7 space-y-3.5">
                  {currentQ.options.map((opt, idx) => {
                    const isSelected = selectedOption === idx
                    const letter = String.fromCharCode(65 + idx)
                    return (
                      <button
                        key={letter}
                        type="button"
                        onClick={() => handleSelectOption(idx)}
                        className={`flex min-h-[56px] w-full items-center gap-4 rounded-[10px] border px-3.5 py-2 text-left transition-colors ${
                          isSelected
                            ? 'border-brand bg-[#eef1ff]'
                            : 'border-[#e3dff1] bg-surface hover:border-brand-border hover:bg-[#faf9ff]'
                        }`}
                      >
                        <span
                          className={`inline-flex size-[34px] shrink-0 items-center justify-center rounded-[8px] font-display text-[15px] font-bold ${
                            isSelected
                              ? 'bg-brand text-white'
                              : 'bg-[#f0ecff] text-[#6150aa]'
                          }`}
                        >
                          {letter}
                        </span>
                        <span
                          className={`font-display text-[17px] font-bold sm:text-[19px] ${
                            isSelected ? 'text-brand' : 'text-[#292960]'
                          }`}
                        >
                          {opt}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 pt-4">
                <button
                  type="button"
                  onClick={handleSkip}
                  className="inline-flex h-[46px] min-w-[155px] items-center justify-center rounded-[10px] bg-[#eef1ff] px-6 font-display text-[15px] font-bold text-brand transition-colors hover:bg-[#e1e7ff] sm:min-w-[170px]"
                >
                  Lewati soal
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex h-[46px] min-w-[180px] items-center justify-center gap-1.5 rounded-[10px] bg-brand px-6 font-display text-[15px] font-bold text-white transition-colors hover:bg-brand-hover sm:min-w-[232px]"
                >
                  <span>
                    {currentIndex === totalQuestions - 1 ? 'Selesai & Lihat Nilai' : 'Selanjutnya'}
                  </span>
                  <ChevronRight className="size-4" />
                </button>
              </div>
            </article>

            {/* Right Sidebar */}
            <aside className="min-w-0 space-y-6">
              {/* Number Palette */}
              <div className="rounded-[18px] bg-surface p-6">
                <h2 className="font-display text-[21px] font-bold text-[#292960]">Nomor Soal</h2>

                <div className="mt-5 grid grid-cols-5 gap-2.5">
                  {MOCK_QUIZ_QUESTIONS.map((q, idx) => {
                    const isCurrent = idx === currentIndex
                    const isAnswered = answers[idx] !== undefined
                    return (
                      <button
                        key={q.no}
                        type="button"
                        onClick={() => setCurrentIndex(idx)}
                        className={`tabular flex h-[48px] items-center justify-center rounded-[10px] font-display text-[17px] font-bold transition-colors ${
                          isCurrent
                            ? 'bg-brand text-white'
                            : isAnswered
                              ? 'bg-[#e8f6f0] text-[#267354] hover:bg-[#d7efe5]'
                              : 'bg-[#f3f1fa] text-[#615b87] hover:bg-[#e8e4f7]'
                        }`}
                      >
                        {q.no}
                      </button>
                    )
                  })}
                </div>

                <div className="mt-6 space-y-1 font-display text-[15px] font-medium text-[#3e4279]">
                  <p>
                    <span className="inline-block w-12 font-bold text-[#267354]">Hijau</span>
                    Sudah dijawab ({answeredCount})
                  </p>
                  <p>
                    <span className="inline-block w-12 font-bold text-brand">Biru</span>
                    Sedang dikerjakan (Soal {currentQ.no})
                  </p>
                  <p>
                    <span className="inline-block w-12 font-bold text-[#615b87]">Abu</span>
                    Belum dijawab ({totalQuestions - answeredCount})
                  </p>
                </div>

                <p className="mt-5 font-display text-[14px] font-medium leading-[1.45] text-[#3e4279]">
                  Jawabanmu akan tersimpan saat berpindah ke soal berikutnya.
                </p>
              </div>

              {/* Encouragement Box */}
              <div className="rounded-[18px] bg-[#eef1ff] p-6">
                <h3 className="font-display text-[23px] font-bold text-[#292960]">
                  Kamu pasti bisa!
                </h3>
                <p className="mt-3 font-display text-[16px] font-medium leading-[1.5] text-[#3e4279]">
                  Baca soal dengan teliti dan pilih jawaban terbaikmu. Tidak perlu terburu-buru, ya.
                </p>
              </div>
            </aside>
          </section>
        </main>
      </StudentPageBackdrop>

      <PublicFooter />

      {/* Result Preview Modal */}
      {resultModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="quiz-result-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#292960]/40 p-4"
        >
          <div className="w-full max-w-md rounded-[18px] bg-surface p-6 text-center shadow-xl">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setResultModalOpen(false)}
                aria-label="Tutup ringkasan hasil"
                className="rounded-lg p-1 text-[#7a7da0] hover:bg-[#eef1ff]"
              >
                <X className="size-5" />
              </button>
            </div>
            <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-[#eef1ff] text-brand">
              <Trophy className="size-8" />
            </div>
            <h2 id="quiz-result-title" className="mt-4 font-display text-2xl font-bold text-[#292960]">
              Kuis Selesai!
            </h2>
            <p className="mt-1 font-display text-sm font-medium text-[#3e4279]">
              {quiz.title} • {cls.name}
            </p>
            <div className="mt-5 rounded-[14px] bg-[#f0ecff] p-5">
              <p className="font-display text-xs font-bold uppercase tracking-wide text-[#6150aa]">
                Skor Preview Kamu
              </p>
              <p className="tabular mt-1 font-display text-4xl font-bold text-[#292960]">
                {scorePercent} / 100
              </p>
              <p className="mt-1 font-display text-sm font-semibold text-[#3e4279]">
                {correctCount} dari {totalQuestions} soal benar
              </p>
            </div>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setResultModalOpen(false)
                  setCurrentIndex(0)
                }}
                className="h-11 flex-1 rounded-[10px] bg-[#eef1ff] font-display text-sm font-bold text-brand hover:bg-[#e1e7ff]"
              >
                Ulangi Soal
              </button>
              <Link
                to={`/classes/${cls.id}`}
                className="inline-flex h-11 flex-1 items-center justify-center rounded-[10px] bg-brand font-display text-sm font-bold text-white hover:bg-brand-hover"
              >
                Kembali ke Kelas
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
