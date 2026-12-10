import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import classBookSvg from '@/assets/teacher/class-book.svg'
import { TeacherLayout } from '@/components/layout/TeacherLayout'
import { ClassPageBackdrop } from '@/components/teacher/ClassPageBackdrop'
import {
  IconClassBannerBook,
  IconClassChevronDown,
  IconClassSchedule,
  IconPlayOutline,
  IconScheduleBack,
  IconScheduleCheck,
  IconScheduleClock,
  IconScheduleUsers,
} from '@/components/teacher/FigmaIcons'
import { usePreview } from '@/context/PreviewContext'
import { MOCK_CLASS_QUIZZES, type ClassQuizSummary } from '@/data/mockPart3'

const SCHEDULE_STATUS_BADGE: Record<ClassQuizSummary['status'], string> = {
  Berlangsung: 'bg-[#e2f6ef] text-[#00836d]',
  Terjadwal: 'bg-[#ecf2fc] text-[#3b7ddf]',
  Selesai: 'bg-[#eaf0ff] text-[#3156ad]',
}

export function TeacherClassQuizSchedulePage() {
  const { quizId } = useParams<{ quizId: string }>()
  const navigate = useNavigate()
  const { showToast } = usePreview()

  const quiz = MOCK_CLASS_QUIZZES.find((q) => q.id === quizId) ?? MOCK_CLASS_QUIZZES[0]!

  const [openedAt, setOpenedAt] = useState(quiz.openedAt)
  const [closedAt, setClosedAt] = useState(quiz.closedAt)
  const [duration, setDuration] = useState(`${quiz.durationMinutes} menit`)
  const [attemptLimit, setAttemptLimit] = useState(quiz.attemptLimit)
  const [shuffleQuestions, setShuffleQuestions] = useState(true)
  const [showScoreAfter, setShowScoreAfter] = useState(true)

  return (
    <TeacherLayout
      breadcrumb="Ruang guru  /  Kuis kelas"
      backdrop={<ClassPageBackdrop />}
      transparentHeader
      showNotificationBell
      solidAvatar
    >
      <div className="mx-auto max-w-[1240px] space-y-5 pt-2 sm:pt-3">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-5">
            <div className="flex size-[96px] shrink-0 items-center justify-center rounded-[12px] bg-[#edf0ff]">
              <img src={classBookSvg} alt="" className="h-[54px] w-auto object-contain" />
            </div>

            <div>
              <Link
                to="/teacher/class-quizzes"
                className="inline-flex h-[44px] items-center gap-2 rounded-[10px] bg-[#eaf2ff] px-4 font-display text-[14px] font-bold text-[#2866ff] hover:bg-[#dbe9ff]"
              >
                <IconScheduleBack className="size-5 shrink-0" />
                <span>Kuis Kelas</span>
              </Link>
              <h1 className="mt-2 font-display text-[26px] font-bold leading-tight text-[#122879] sm:text-[32px]">
                Atur pelaksanaan
              </h1>
            </div>
          </div>

          <span
            className={`inline-flex h-[32px] min-w-[176px] items-center justify-center rounded-[16px] px-4 font-display text-[14px] font-bold ${SCHEDULE_STATUS_BADGE[quiz.status]}`}
          >
            {quiz.status}
          </span>
        </div>

        {/* Main 2-Column Layout */}
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.93fr)_minmax(0,1fr)]">
          {/* Left Settings Cards */}
          <div className="space-y-5">
            {/* Jadwal Pengerjaan */}
            <section className="rounded-[14px] border border-[#e1e8ff] bg-white/[0.94] p-6 shadow-[0_6px_16px_rgba(18,40,121,0.05)] backdrop-blur-[2px]">
              <div className="flex items-center gap-3">
                <IconClassSchedule className="size-6 shrink-0 text-[#2866ff]" />
                <h2 className="font-display text-[21px] font-bold text-[#122879]">
                  Jadwal pengerjaan
                </h2>
              </div>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <label className="block">
                  <span className="font-display text-[13px] font-semibold text-[#606da6]">
                    Dibuka pada
                  </span>
                  <div className="relative mt-1.5 flex h-[48px] items-center gap-2.5 rounded-[10px] border border-[#dfe7ff] bg-[#f7faff] pl-3.5 pr-9">
                    <IconClassSchedule className="size-5 shrink-0 text-[#2866ff]" />
                    <select
                      value={openedAt}
                      onChange={(e) => setOpenedAt(e.target.value)}
                      className="w-full appearance-none bg-transparent font-display text-[14px] font-semibold text-[#17365d] focus:outline-none"
                    >
                      <option>Hari ini, 08.00</option>
                      <option>Besok, 08.00</option>
                      <option>Senin depan, 07.30</option>
                    </select>
                    <IconClassChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-[18px] -translate-y-1/2 text-[#2866ff]" />
                  </div>
                </label>

                <label className="block">
                  <span className="font-display text-[13px] font-semibold text-[#606da6]">
                    Ditutup pada
                  </span>
                  <div className="relative mt-1.5 flex h-[48px] items-center gap-2.5 rounded-[10px] border border-[#dfe7ff] bg-[#f7faff] pl-3.5 pr-9">
                    <IconClassSchedule className="size-5 shrink-0 text-[#2866ff]" />
                    <select
                      value={closedAt}
                      onChange={(e) => setClosedAt(e.target.value)}
                      className="w-full appearance-none bg-transparent font-display text-[14px] font-semibold text-[#17365d] focus:outline-none"
                    >
                      <option>Hari ini, 15.00</option>
                      <option>Besok, 09.00</option>
                      <option>Akhir pekan, 23.59</option>
                    </select>
                    <IconClassChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-[18px] -translate-y-1/2 text-[#2866ff]" />
                  </div>
                </label>
              </div>

              <div className="mt-5 flex items-start gap-3 rounded-[10px] bg-[#eaf2ff] px-4 py-3">
                <IconScheduleClock className="mt-0.5 size-5 shrink-0 text-[#2866ff]" />
                <p className="max-w-[540px] font-display text-[13px] font-semibold leading-relaxed text-[#386493]">
                  Kuis sedang berlangsung. Perubahan batas waktu akan berlaku untuk seluruh peserta
                  di kelas ini.
                </p>
              </div>
            </section>

            {/* Aturan Pengerjaan */}
            <section className="rounded-[14px] border border-[#e1e8ff] bg-white/[0.94] p-6 shadow-[0_6px_16px_rgba(18,40,121,0.05)] backdrop-blur-[2px]">
              <div className="flex items-center gap-3">
                <IconClassBannerBook className="size-6 shrink-0 text-[#2866ff]" />
                <h2 className="font-display text-[21px] font-bold text-[#122879]">
                  Aturan pengerjaan
                </h2>
              </div>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <label className="block">
                  <span className="font-display text-[13px] font-semibold text-[#606da6]">
                    Durasi pengerjaan
                  </span>
                  <div className="relative mt-1.5 flex h-[48px] items-center gap-2.5 rounded-[10px] border border-[#dfe7ff] bg-[#f7faff] pl-3.5 pr-9">
                    <IconScheduleClock className="size-5 shrink-0 text-[#2866ff]" />
                    <select
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      className="w-full appearance-none bg-transparent font-display text-[14px] font-semibold text-[#17365d] focus:outline-none"
                    >
                      <option>10 menit</option>
                      <option>15 menit</option>
                      <option>20 menit</option>
                      <option>30 menit</option>
                    </select>
                    <IconClassChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-[18px] -translate-y-1/2 text-[#2866ff]" />
                  </div>
                </label>

                <label className="block">
                  <span className="font-display text-[13px] font-semibold text-[#606da6]">
                    Batas percobaan
                  </span>
                  <div className="relative mt-1.5 flex h-[48px] items-center gap-2.5 rounded-[10px] border border-[#dfe7ff] bg-[#f7faff] pl-3.5 pr-9">
                    <IconPlayOutline className="size-5 shrink-0 text-[#2866ff]" />
                    <select
                      value={attemptLimit}
                      onChange={(e) => setAttemptLimit(e.target.value)}
                      className="w-full appearance-none bg-transparent font-display text-[14px] font-semibold text-[#17365d] focus:outline-none"
                    >
                      <option>1 kali pengerjaan</option>
                      <option>2 kali pengerjaan</option>
                      <option>Tanpa batas</option>
                    </select>
                    <IconClassChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-[18px] -translate-y-1/2 text-[#2866ff]" />
                  </div>
                </label>
              </div>

              {/* Toggles */}
              <div className="mt-6 space-y-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-display text-[15px] font-bold text-[#122879]">
                      Acak urutan soal
                    </p>
                    <p className="font-display text-[13px] font-semibold text-[#606da6]">
                      Setiap murid mendapat urutan soal yang berbeda.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={shuffleQuestions}
                    onClick={() => setShuffleQuestions((v) => !v)}
                    className={`relative h-[28px] w-[52px] shrink-0 rounded-full transition-colors ${
                      shuffleQuestions ? 'bg-[#2866ff]' : 'bg-[#cbd8ea]'
                    }`}
                  >
                    <span
                      className={`absolute top-1 size-5 rounded-full bg-white transition-transform ${
                        shuffleQuestions ? 'left-7' : 'left-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-display text-[15px] font-bold text-[#122879]">
                      Tampilkan nilai setelah selesai
                    </p>
                    <p className="font-display text-[13px] font-semibold text-[#606da6]">
                      Murid dapat melihat nilainya setelah mengumpulkan.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={showScoreAfter}
                    onClick={() => setShowScoreAfter((v) => !v)}
                    className={`relative h-[28px] w-[52px] shrink-0 rounded-full transition-colors ${
                      showScoreAfter ? 'bg-[#2866ff]' : 'bg-[#cbd8ea]'
                    }`}
                  >
                    <span
                      className={`absolute top-1 size-5 rounded-full bg-white transition-transform ${
                        showScoreAfter ? 'left-7' : 'left-1'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </section>
          </div>

          {/* Right Summary + Note Cards */}
          <aside className="space-y-5">
            <section className="rounded-[14px] border border-[#e1e8ff] bg-white/[0.94] p-6 shadow-[0_6px_16px_rgba(18,40,121,0.05)] backdrop-blur-[2px]">
              <h2 className="font-display text-[21px] font-bold text-[#122879]">Ringkasan kuis</h2>

              <div className="mt-4 flex items-center gap-4 rounded-[12px] border border-[#e4eaff] bg-[#eaf2ff] p-4">
                <IconClassBannerBook className="size-10 shrink-0 text-[#2866ff]" />
                <div>
                  <p className="font-display text-[17px] font-bold text-[#17365d]">{quiz.title}</p>
                  <p className="font-display text-[13px] font-medium text-[#657994]">
                    {quiz.subject}
                  </p>
                </div>
              </div>

              <dl className="mt-6 space-y-5 font-display text-[14px]">
                <div className="flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-3 text-[#606da6]">
                    <IconScheduleUsers className="size-[18px] shrink-0 text-[#2866ff]" />
                    <span>Kelas</span>
                  </dt>
                  <dd className="font-bold text-[#606da6]">{quiz.className}</dd>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-3 text-[#606da6]">
                    <IconScheduleUsers className="size-[18px] shrink-0 text-[#2866ff]" />
                    <span>Peserta</span>
                  </dt>
                  <dd className="font-bold text-[#606da6]">{quiz.totalStudents} murid</dd>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-3 text-[#606da6]">
                    <IconClassBannerBook className="size-[18px] shrink-0 text-[#2866ff]" />
                    <span>Jumlah soal</span>
                  </dt>
                  <dd className="font-bold text-[#606da6]">10 soal</dd>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-3 text-[#606da6]">
                    <IconScheduleCheck className="size-[18px] shrink-0 text-[#2866ff]" />
                    <span>Progres</span>
                  </dt>
                  <dd className="font-bold text-[#606da6]">
                    {quiz.submitted} / {quiz.totalStudents} sudah mengumpulkan
                  </dd>
                </div>
              </dl>
            </section>

            <section className="rounded-[14px] border border-[#e4eaff] bg-[#eaf0ff]/[0.94] p-6 backdrop-blur-[2px]">
              <h3 className="font-display text-[18px] font-bold text-[#17365d]">
                Tetap nyaman untuk murid
              </h3>
              <p className="mt-2 font-display text-[14px] font-semibold leading-relaxed text-[#657994]">
                Beri tahu kelas jika kamu mengubah jadwal. Jawaban yang sudah dikumpulkan tidak
                akan terhapus.
              </p>
            </section>
          </aside>
        </div>

        {/* Bottom Sticky Save Bar */}
        <div className="flex flex-col gap-3.5 rounded-[14px] border border-[#e4eaff] bg-white/[0.94] p-4 shadow-[0_6px_16px_rgba(18,40,121,0.05)] backdrop-blur-[2px] sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-5 sm:py-3.5">
          <div className="flex items-center gap-3 font-display text-[13.5px] font-medium text-[#657994] sm:text-[14px]">
            <IconScheduleCheck className="size-5 shrink-0 text-[#2866ff]" />
            <span>Periksa kembali jadwal sebelum menyimpan.</span>
          </div>

          <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:gap-3">
            <Link
              to="/teacher/class-quizzes"
              className="inline-flex h-[44px] w-full items-center justify-center gap-2 rounded-[10px] bg-[#eaf2ff] px-4 font-display text-[14px] font-bold text-[#2866ff] hover:bg-[#dbe9ff] sm:w-auto sm:min-w-[122px]"
            >
              <IconScheduleBack className="size-5 shrink-0" />
              <span>Batal</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                showToast(`Jadwal & aturan "${quiz.title}" berhasil disimpan.`)
                navigate('/teacher/class-quizzes')
              }}
              className="inline-flex h-[44px] w-full items-center justify-center gap-2 rounded-[10px] bg-[#2866ff] px-5 font-display text-[14px] font-bold text-white shadow-[0_6px_14px_rgba(40,102,255,0.22)] hover:bg-[#1e54db] sm:w-auto sm:min-w-[216px]"
            >
              <IconScheduleCheck className="size-5 shrink-0" />
              <span>Simpan pengaturan</span>
            </button>
          </div>
        </div>
      </div>
    </TeacherLayout>
  )
}
