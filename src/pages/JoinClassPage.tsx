import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Gamepad2, GraduationCap } from 'lucide-react'
import { PublicHeader } from '@/components/layout/PublicHeader'
import { PublicFooter } from '@/components/layout/PublicFooter'
import { StudentPageBackdrop } from '@/components/layout/StudentPageBackdrop'
import { MaterialIllustration } from '@/components/student/StudentIllustrations'
import { useAppData } from '@/context/AppDataContext'
import { usePreview } from '@/context/PreviewContext'

const JOIN_STEPS = [
  {
    no: '1',
    title: 'Dapatkan kode dari guru',
    description: 'Bisa berupa Kode Kelas (materi & kelas) atau Kode Game Quiz.',
  },
  {
    no: '2',
    title: 'Masukkan kode atau scan QR',
    description: 'Ketik 6 digit kode di sebelah kiri atau buka tautan QR Code.',
  },
  {
    no: '3',
    title: 'Masuk & mulai bermain',
    description: 'Otomatis diarahkan ke kelas tujuan atau langsung ke Game Quiz!',
  },
]

export function JoinClassPage() {
  const { code: routeCode } = useParams<{ code?: string }>()
  const navigate = useNavigate()
  const { openMascotDialog } = usePreview()
  const { classes, quizzes, joinByCode } = useAppData()

  const [code, setCode] = useState((routeCode ?? '').toUpperCase().slice(0, 6))
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    if (routeCode) {
      setCode(routeCode.toUpperCase().slice(0, 6))
      setErrorMsg('')
    }
  }, [routeCode])

  const normalizedInput = code.trim().toUpperCase()
  const matchedClass = classes.find((c) => c.inviteCode.toUpperCase() === normalizedInput)
  const matchedQuiz = quizzes.find((q) => q.gameCode.toUpperCase() === normalizedInput)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (normalizedInput.length < 4) {
      setErrorMsg('Masukkan 4–6 karakter kode kelas atau kode game (contoh: INF10A atau B7K3F9).')
      return
    }
    const result = joinByCode(normalizedInput)
    if (!result) {
      setErrorMsg(
        `Kode "${normalizedInput}" tidak ditemukan. Cek kembali kode kelas atau kode game dari gurumu.`,
      )
      return
    }
    setErrorMsg('')

    if (result.kind === 'quiz') {
      openMascotDialog(
        {
          id: 'success',
          title: 'Game Quiz Ditemukan!',
          message: `Kamu siap memainkan "${result.quiz.title}" (${result.quiz.modeLabel} • ${result.quiz.questionCount} soal) di ${result.quiz.className}.`,
          primaryLabel: 'Main Sekarang',
          tone: 'mint',
        },
        () => navigate(result.playPath),
      )
      return
    }

    openMascotDialog(
      {
        id: 'success',
        title: result.alreadyJoined ? 'Sudah Bergabung di Kelas' : 'Berhasil Gabung Kelas!',
        message: result.alreadyJoined
          ? `Kamu sudah terdaftar di ${result.joinedClass.name} (kode ${normalizedInput}). Yuk buka kelasmu!`
          : `Kamu sekarang terdaftar di ${result.joinedClass.name} (kode ${normalizedInput}). Yuk mulai pelajari materi & game kuisnya!`,
        primaryLabel: 'Buka Kelas',
        tone: 'mint',
      },
      () => navigate(`/classes/${result.joinedClass.id}`),
    )
  }

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-[#faf9ff] text-[#292960]">
      <PublicHeader />

      <StudentPageBackdrop>
        <main className="mx-auto max-w-[1440px] px-4 pb-20 pt-10 sm:px-8 lg:px-[85px] lg:pt-20">
          {/* Intro */}
          <div data-reveal>
            <h1 className="font-display text-[28px] font-bold leading-[1.35] text-[#292960] sm:text-[32px]">
              Belajar Bareng Dimulai di Sini
            </h1>
            <p className="mt-1.5 font-display text-[15px] font-medium text-[#3e4279] sm:text-[16px]">
              Masukkan kode dari gurumu, lalu mulai perjalanan belajarmu bersama Brainwall.
            </p>
          </div>

          {/* 2-Column Content */}
          <div className="mt-10 grid items-start gap-12 lg:grid-cols-[minmax(0,650px)_minmax(0,1fr)] xl:gap-24">
            {/* Left Form Card */}
            <form
              onSubmit={handleSubmit}
              data-reveal
              className="rounded-[18px] border border-[#e8e3f6] bg-surface p-6 sm:p-9"
            >
              <h2 className="font-display text-[24px] font-bold text-[#292960] sm:text-[26px]">
                Gabung Kelas atau Game Quiz
              </h2>
              <p className="mt-1.5 font-display text-[15px] font-medium text-[#3e4279] sm:text-[16px]">
                Masukkan Kode Kelas untuk gabung kelas, atau Kode Game untuk langsung bermain.
              </p>

              <label
                htmlFor="join-code-input"
                className="mt-8 block font-display text-[16px] font-bold text-[#292960]"
              >
                Kode kelas / Kode game
              </label>

              <input
                id="join-code-input"
                type="text"
                maxLength={6}
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.toUpperCase())
                  if (errorMsg) setErrorMsg('')
                }}
                placeholder="Contoh: INF10A atau B7K3F9"
                className="tabular mt-2.5 h-[68px] w-full rounded-[10px] border border-[#d7d2ed] bg-[#fcfbff] px-5 font-display text-[21px] font-medium tracking-wide text-[#292960] placeholder:tracking-normal placeholder:text-[#7a7da0] focus:border-brand focus:outline-none"
              />

              {errorMsg ? (
                <p className="mt-2 font-display text-[13px] font-bold text-status-danger">
                  {errorMsg}
                </p>
              ) : matchedQuiz ? (
                <p className="mt-2.5 inline-flex items-center gap-2 rounded-[10px] bg-[#eaf2ff] px-3 py-1.5 font-display text-[13px] font-bold text-[#1f56d9]">
                  <Gamepad2 className="size-4 shrink-0" />
                  <span>
                    Terdeteksi Kode Game: {matchedQuiz.title} ({matchedQuiz.modeLabel})
                  </span>
                </p>
              ) : matchedClass ? (
                <p className="mt-2.5 inline-flex items-center gap-2 rounded-[10px] bg-[#e7f8f0] px-3 py-1.5 font-display text-[13px] font-bold text-[#0e7f5a]">
                  <GraduationCap className="size-4 shrink-0" />
                  <span>
                    Terdeteksi Kode Kelas: {matchedClass.name} ({matchedClass.subject})
                  </span>
                </p>
              ) : (
                <p className="mt-2.5 font-display text-[14px] font-medium text-[#3e4279]">
                  Kode kelas &amp; kode game otomatis dikenali dari data kelas dan kuis guru.
                </p>
              )}

              {/* Quick sample codes synced live with created classes & quizzes */}
              <div className="mt-4 space-y-2 rounded-[12px] border border-[#ebe6f8] bg-[#faf8ff] p-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-display text-xs font-bold text-[#5f638d]">
                    Kode Kelas:
                  </span>
                  {classes.slice(0, 4).map((cls) => (
                    <button
                      key={cls.id}
                      type="button"
                      onClick={() => {
                        setCode(cls.inviteCode)
                        setErrorMsg('')
                      }}
                      className="rounded-[8px] bg-white px-2.5 py-1 font-display text-xs font-bold text-[#0e7f5a] shadow-2xs ring-1 ring-[#cceee0] transition-colors hover:bg-[#10b981] hover:text-white"
                      title={cls.name}
                    >
                      {cls.inviteCode}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-display text-xs font-bold text-[#5f638d]">
                    Kode Game:
                  </span>
                  {quizzes.slice(0, 4).map((quiz) => (
                    <button
                      key={quiz.id}
                      type="button"
                      onClick={() => {
                        setCode(quiz.gameCode)
                        setErrorMsg('')
                      }}
                      className="rounded-[8px] bg-white px-2.5 py-1 font-display text-xs font-bold text-[#246bfd] shadow-2xs ring-1 ring-[#d4e2ff] transition-colors hover:bg-brand hover:text-white"
                      title={`${quiz.title} (${quiz.modeLabel})`}
                    >
                      {quiz.gameCode}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="mt-6 flex h-[46px] w-full items-center justify-center rounded-[10px] bg-brand font-display text-[15px] font-bold text-white transition-colors hover:bg-brand-hover"
              >
                {matchedQuiz ? 'Main Game Quiz Sekarang' : 'Gabung Sekarang'}
              </button>

              <p className="mt-8 font-display text-[14px] font-medium leading-[1.55] text-[#3e4279]">
                Pastikan kamu menggunakan kode kelas yang benar.
                <br />
                Belum punya kode? Hubungi gurumu, ya!
              </p>
            </form>

            {/* Right Guide Column */}
            <div data-reveal data-reveal-delay="1" className="flex flex-col items-start">
              <div className="mx-auto lg:mx-0 lg:self-center">
                <MaterialIllustration className="h-[190px] w-[300px] sm:w-[340px]" />
              </div>

              <h2 className="mt-4 font-display text-[23px] font-bold text-[#292960] sm:text-[25px]">
                Mudah banget, kan?
              </h2>

              <ol className="mt-6 w-full space-y-5">
                {JOIN_STEPS.map((step) => (
                  <li key={step.no} className="flex items-start gap-4">
                    <span className="mt-0.5 inline-flex h-[28px] w-[34px] shrink-0 items-center justify-center rounded-[8px] bg-[#f0ecff] font-display text-[14px] font-bold text-[#6150aa]">
                      {step.no}
                    </span>
                    <div>
                      <h3 className="font-display text-[17px] font-bold text-[#292960]">
                        {step.title}
                      </h3>
                      <p className="mt-0.5 font-display text-[14px] font-medium text-[#3e4279]">
                        {step.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </main>
      </StudentPageBackdrop>

      <PublicFooter />
    </div>
  )
}
