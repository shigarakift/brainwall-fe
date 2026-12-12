import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { MoreVertical, X } from 'lucide-react'
import analyticsTrophySvg from '@/assets/teacher/analytics-trophy.svg'
import classCapSvg from '@/assets/teacher/class-cap.svg'
import resultsClipboardPng from '@/assets/teacher/results-clipboard.png'
import { TeacherLayout } from '@/components/layout/TeacherLayout'
import { ClassPageBackdrop } from '@/components/teacher/ClassPageBackdrop'
import {
  IconAnTitleChart,
  IconClassBannerBook,
  IconClassResultChart,
  IconEyeOutline,
  IconResultCheckCircle,
  IconResultDownload,
  IconScheduleBack,
  IconScheduleClock,
  IconScheduleUsers,
} from '@/components/teacher/FigmaIcons'
import { useAppData } from '@/context/AppDataContext'
import { usePreview } from '@/context/PreviewContext'
import {
  MOCK_CLASS_QUIZZES,
  MOCK_CLASS_QUIZ_PARTICIPANTS,
  MOCK_QUESTION_ANALYSIS,
  type QuestionAnalysisRow,
} from '@/data/mockPart3'

type ResultsTab = 'ringkasan' | 'peserta' | 'analisis'
type ParticipantRow = (typeof MOCK_CLASS_QUIZ_PARTICIPANTS)[number]

export function TeacherClassQuizResultsPage() {
  const { quizId } = useParams<{ quizId: string }>()
  const { showToast } = usePreview()
  const { quizzes } = useAppData()
  const [activeTab, setActiveTab] = useState<ResultsTab>('ringkasan')
  const [selectedQuestion, setSelectedQuestion] = useState<QuestionAnalysisRow | null>(null)
  const [selectedParticipant, setSelectedParticipant] = useState<ParticipantRow | null>(null)

  const appQuiz = quizzes.find((q) => q.id === quizId)
  const baseQuiz = MOCK_CLASS_QUIZZES.find((q) => q.id === quizId) ?? MOCK_CLASS_QUIZZES[0]!
  const quiz = appQuiz
    ? {
        ...baseQuiz,
        id: appQuiz.id,
        title: appQuiz.title,
        className: appQuiz.className,
        subject: appQuiz.subject,
      }
    : baseQuiz

  return (
    <TeacherLayout
      breadcrumb={
        activeTab === 'analisis' ? 'Ruang guru  /  Analisis Soal' : 'Ruang guru  /  Kuis kelas'
      }
      backdrop={<ClassPageBackdrop />}
      transparentHeader
      showNotificationBell
      solidAvatar
    >
      <div className="mx-auto max-w-[1240px] space-y-5 pt-2 sm:pt-3">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-5">
            <img
              src={resultsClipboardPng}
              alt="Ilustrasi hasil kuis"
              className="h-[100px] w-[90px] shrink-0 rounded-[14px] object-cover shadow-[0_4px_14px_rgba(18,40,121,0.06)] sm:h-[106px] sm:w-[96px]"
            />

            <div>
              <Link
                to="/teacher/class-quizzes"
                className="inline-flex h-[40px] items-center gap-2 rounded-[10px] bg-[#eaf2ff] px-3.5 font-display text-[13px] font-bold text-[#2866ff] hover:bg-[#dbe9ff]"
              >
                <IconScheduleBack className="size-[18px] shrink-0" />
                <span>Kuis Kelas</span>
              </Link>
              <h1 className="mt-2 font-display text-[26px] font-bold leading-tight text-[#122879] sm:text-[32px]">
                {activeTab === 'peserta'
                  ? `Peserta • ${quiz.title}`
                  : activeTab === 'analisis'
                    ? 'Analisis Soal'
                    : 'Detail hasil kuis'}
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              const csvRows = [
                ['Nama', 'Catatan', 'Status', 'Skor', 'Waktu Kumpul'],
                ...MOCK_CLASS_QUIZ_PARTICIPANTS.map((p) => [
                  p.name,
                  p.note,
                  p.status,
                  String(p.score),
                  p.submittedAt,
                ]),
              ]
              const csvContent = csvRows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n')
              const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
              const url = URL.createObjectURL(blob)
              const a = document.createElement('a')
              a.href = url
              a.download = `hasil-${quiz.id}.csv`
              a.click()
              URL.revokeObjectURL(url)
              showToast(`Laporan CSV "${quiz.title}" berhasil diunduh.`)
            }}
            className="inline-flex h-[46px] w-full items-center justify-center gap-2 rounded-[10px] bg-[#246bfd] px-5 font-display text-[14px] font-bold text-white shadow-[0_6px_14px_rgba(36,107,253,0.22)] hover:bg-[#1956db] sm:w-auto"
          >
            <IconResultDownload className="size-[18px] shrink-0" />
            <span>Unduh laporan</span>
          </button>
        </div>

        {/* Summary Banner when in Analisis tab */}
        {activeTab === 'analisis' && (
          <section
            className="flex flex-wrap items-center justify-between gap-4 rounded-[14px] px-6 py-4 shadow-sm"
            style={{ backgroundImage: 'linear-gradient(95deg, #89b1ff 0%, #c9d8ff 100%)' }}
          >
            <div className="flex items-center gap-4">
              <img src={classCapSvg} alt="" className="hidden h-[82px] w-auto sm:block" />
              <div>
                <h2 className="font-display text-[21px] font-bold text-[#122879]">
                  Kuis: {quiz.title}
                </h2>
                <p className="mt-0.5 font-display text-[14px] font-medium text-[#122879]/85">
                  24 dari 32 murid sudah mengumpulkan • 5 mengerjakan • 3 belum mulai
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('ringkasan')}
              className="rounded-[12px] bg-white px-4 py-2.5 font-display text-[13px] font-bold text-[#246bfd] hover:bg-[#f4f7ff]"
            >
              Lihat Detail Kuis →
            </button>
          </section>
        )}

        {/* Tab Bar + Schedule Status */}
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="grid w-full grid-cols-3 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('ringkasan')}
              className={`inline-flex h-[44px] items-center justify-center gap-1.5 rounded-[10px] px-2.5 font-display text-[12.5px] font-bold transition-colors sm:h-[48px] sm:gap-2 sm:px-5 sm:text-[14px] ${
                activeTab === 'ringkasan'
                  ? 'bg-[#2866ff] text-white'
                  : 'bg-[#eaf2ff] text-[#2866ff] hover:bg-[#dbe9ff]'
              }`}
            >
              <IconClassResultChart className="size-4 shrink-0 sm:size-5" />
              <span>Ringkasan</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('peserta')}
              className={`inline-flex h-[44px] items-center justify-center gap-1.5 rounded-[10px] px-2.5 font-display text-[12.5px] font-bold transition-colors sm:h-[48px] sm:gap-2 sm:px-5 sm:text-[14px] ${
                activeTab === 'peserta'
                  ? 'bg-[#2866ff] text-white'
                  : 'bg-[#eaf2ff] text-[#2866ff] hover:bg-[#dbe9ff]'
              }`}
            >
              <IconScheduleUsers className="size-4 shrink-0 sm:size-[18px]" />
              <span>Peserta</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('analisis')}
              className={`inline-flex h-[44px] items-center justify-center gap-1.5 rounded-[10px] px-2.5 font-display text-[12.5px] font-bold transition-colors sm:h-[48px] sm:gap-2 sm:px-5 sm:text-[14px] ${
                activeTab === 'analisis'
                  ? 'bg-[#2866ff] text-white'
                  : 'bg-[#eaf2ff] text-[#2866ff] hover:bg-[#dbe9ff]'
              }`}
            >
              <IconClassBannerBook className="size-4 shrink-0 sm:size-[18px]" />
              <span>Analisis soal</span>
            </button>
          </div>

          <p className="font-display text-[13px] font-medium text-[#657994]">
            {quiz.status} &nbsp;•&nbsp; {quiz.scheduleLabel}
          </p>
        </div>

        {/* TAB 1: RINGKASAN (15800) */}
        {activeTab === 'ringkasan' && (
          <div className="space-y-5">
            {/* 4 KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                { label: 'Rata-rata nilai', value: '82', icon: IconClassResultChart },
                { label: 'Sudah mengumpulkan', value: '24 / 32', icon: IconScheduleUsers },
                { label: 'Tingkat pengumpulan', value: '75%', icon: IconResultCheckCircle },
                { label: 'Durasi kuis', value: '15 menit', icon: IconScheduleClock },
              ].map((stat) => {
                const Icon = stat.icon
                return (
                  <div
                    key={stat.label}
                    className="flex items-center justify-between rounded-[14px] border border-[#e4eaff] bg-white/[0.94] p-5 shadow-[0_6px_16px_rgba(18,40,121,0.05)] backdrop-blur-[2px]"
                  >
                    <div>
                      <p className="font-display text-[28px] font-bold leading-none text-[#122879]">
                        {stat.value}
                      </p>
                      <p className="mt-1.5 font-display text-[14px] font-medium text-[#606da6]">
                        {stat.label}
                      </p>
                    </div>
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-[14px] bg-[#eaf2ff] text-[#2866ff]">
                      <Icon className="size-[22px]" />
                    </span>
                  </div>
                )
              })}
            </div>

            {/* Score Distribution + Participant Progress */}
            <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
              <section className="rounded-[14px] border border-[#e4eaff] bg-white/[0.94] p-6 shadow-[0_6px_16px_rgba(18,40,121,0.05)] backdrop-blur-[2px]">
                <div className="flex items-center gap-2.5">
                  <IconAnTitleChart className="size-7 shrink-0 text-[#2866ff]" />
                  <h2 className="font-display text-[21px] font-bold text-[#122879]">
                    Distribusi nilai
                  </h2>
                </div>
                <p className="mt-1 font-display text-[13px] font-medium text-[#606da6]">
                  Berdasarkan 24 murid yang sudah mengumpulkan
                </p>

                <div className="mt-5 space-y-3.5">
                  {[
                    { range: '90–100', count: 8, pct: 80, barColor: 'bg-[#a8c9ff]' },
                    { range: '80–89', count: 10, pct: 100, barColor: 'bg-[#2866ff]' },
                    { range: '70–79', count: 4, pct: 40, barColor: 'bg-[#a8c9ff]' },
                    { range: '<70', count: 2, pct: 20, barColor: 'bg-[#a8c9ff]' },
                  ].map((row) => (
                    <div key={row.range} className="grid grid-cols-[64px_minmax(0,1fr)_72px] items-center gap-3">
                      <span className="font-display text-[14px] font-medium text-[#606da6]">
                        {row.range}
                      </span>
                      <div className="h-[15px] w-full overflow-hidden rounded-[6px] bg-[#edf3fc]">
                        <div
                          className={`h-full rounded-[6px] ${row.barColor}`}
                          style={{ width: `${row.pct}%` }}
                        />
                      </div>
                      <span className="text-right font-display text-[13px] font-bold text-[#122879]">
                        {row.count} murid
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-[14px] border border-[#e4eaff] bg-white/[0.94] p-6 shadow-[0_6px_16px_rgba(18,40,121,0.05)] backdrop-blur-[2px]">
                <div className="flex items-center gap-2.5">
                  <IconScheduleUsers className="size-7 shrink-0 text-[#2866ff]" />
                  <h2 className="font-display text-[21px] font-bold text-[#122879]">
                    Progres peserta
                  </h2>
                </div>
                <p className="mt-1 font-display text-[13px] font-medium text-[#606da6]">
                  32 murid terdaftar
                </p>

                <div className="mt-6 h-[18px] w-full overflow-hidden rounded-[9px] bg-[#e7eef8]">
                  <div className="h-full rounded-[9px] bg-[#2866ff]" style={{ width: '75%' }} />
                </div>

                <div className="mt-6 grid grid-cols-3 gap-4">
                  {[
                    { label: 'Selesai', count: 24, dot: 'bg-[#2866ff]' },
                    { label: 'Mengerjakan', count: 5, dot: 'bg-[#63b7ff]' },
                    { label: 'Belum mulai', count: 3, dot: 'bg-[#cbd8ea]' },
                  ].map((item) => (
                    <div key={item.label}>
                      <span className={`block size-2 rounded-full ${item.dot}`} />
                      <p className="mt-2 font-display text-[24px] font-bold leading-none text-[#122879]">
                        {item.count}
                      </p>
                      <p className="mt-1.5 font-display text-[13px] font-semibold text-[#122879]">
                        {item.label}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Bottom Summary Question Table */}
            <section className="rounded-[14px] border border-[#e4eaff] bg-white/[0.94] p-6 shadow-[0_6px_16px_rgba(18,40,121,0.05)] backdrop-blur-[2px]">
              <div className="flex items-center gap-3">
                <IconClassBannerBook className="size-7 shrink-0 text-[#2866ff]" />
                <div>
                  <h2 className="font-display text-[20px] font-bold text-[#122879]">
                    Soal yang perlu dibahas kembali
                  </h2>
                  <p className="font-display text-[13px] font-semibold text-[#606da6]">
                    Dari jawaban yang sudah dikumpulkan
                  </p>
                </div>
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[540px] border-collapse">
                  <thead>
                    <tr className="border-b border-[#edf2f9] text-left font-display text-[11px] font-bold uppercase tracking-wider text-[#606da6]">
                      <th className="py-2.5">SOAL</th>
                      <th className="py-2.5">JAWABAN BENAR</th>
                      <th className="py-2.5 text-right">TINDAK LANJUT</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#edf2f9]">
                    {MOCK_QUESTION_ANALYSIS.slice(0, 3).map((q) => (
                      <tr key={q.number}>
                        <td className="py-3 font-display text-[14px] font-bold text-[#122879]">
                          <span className="mr-4 text-[#606da6]">
                            {String(q.number).padStart(2, '0')}
                          </span>
                          {q.question}
                        </td>
                        <td className="py-3 font-display text-[13px] font-semibold text-[#606da6]">
                          {q.correctCount} • {q.correctPercent}%
                        </td>
                        <td className="py-3 text-right">
                          <span
                            className={`inline-flex min-w-[144px] items-center justify-center rounded-[10px] px-3.5 py-1 font-display text-[12px] font-bold ${
                              q.followUp === 'Sudah dipahami'
                                ? 'bg-[#e1f5ef] text-[#00836d]'
                                : 'bg-[#fff4df] text-[#a96513]'
                            }`}
                          >
                            {q.followUp}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: PESERTA (15189) */}
        {activeTab === 'peserta' && (
          <section className="rounded-[14px] border border-[#e4eaff] bg-white/[0.94] p-6 shadow-[0_6px_16px_rgba(18,40,121,0.05)] backdrop-blur-[2px]">
            <div className="max-h-[520px] overflow-auto pr-1">
              <table className="w-full min-w-[680px] border-collapse">
                <thead>
                  <tr className="border-b border-[#ebefff] text-left font-display text-[13px] font-bold text-[#52619e]">
                    <th className="pb-3">Nama murid</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3">Nilai</th>
                    <th className="pb-3">Pengumpulan</th>
                    <th className="pb-3 text-right" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ebefff]">
                  {MOCK_CLASS_QUIZ_PARTICIPANTS.map((p) => {
                    const statusStyle =
                      p.status === 'Selesai'
                        ? { wrap: 'bg-[#e2f7ee] text-[#009a69]', dot: 'bg-[#00ae78]' }
                        : p.status === 'Mengerjakan'
                          ? { wrap: 'bg-[#e9f0ff] text-[#246bfd]', dot: 'bg-[#246bfd]' }
                          : { wrap: 'bg-[#eff1fa] text-[#66739d]', dot: 'bg-[#9aa6cb]' }
                    return (
                      <tr key={p.id}>
                        <td className="py-3.5">
                          <div className="flex items-center gap-3.5">
                            <span
                              className={`flex size-12 shrink-0 items-center justify-center rounded-full font-display text-[15px] font-bold ${p.avatarTone}`}
                            >
                              {p.initials}
                            </span>
                            <div>
                              <p className="font-display text-[16px] font-bold text-[#122879]">
                                {p.name}
                              </p>
                              <p className="font-display text-[13px] font-medium text-[#6476b5]">
                                {p.note}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5">
                          <span
                            className={`inline-flex items-center gap-2 rounded-[12px] px-3 py-1 font-display text-[13px] font-bold ${statusStyle.wrap}`}
                          >
                            <span className={`size-2 rounded-full ${statusStyle.dot}`} />
                            {p.status}
                          </span>
                        </td>
                        <td className="py-3.5 font-display text-[20px] font-bold text-[#122879]">
                          {p.score}
                        </td>
                        <td className="py-3.5 font-display text-[14px] font-semibold text-[#52619e]">
                          {p.submittedAt}
                        </td>
                        <td className="py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedParticipant(p)}
                            aria-label={`Tinjau jawaban ${p.name}`}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#eef4ff] px-2.5 py-1.5 font-display text-[12px] font-bold text-[#246bfd] hover:bg-[#dfeaff]"
                          >
                            <span>Tinjau</span>
                            <MoreVertical className="size-3.5" />
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            <p className="mt-4 font-display text-[14px] font-medium text-[#52619e]">
              Menampilkan 5 dari 32 murid
            </p>
          </section>
        )}

        {/* TAB 3: ANALISIS SOAL (16121) */}
        {activeTab === 'analisis' && (
          <div className="space-y-5">
            <div className="grid gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
              {/* Bar Chart Card */}
              <section className="rounded-[14px] border border-[#e4eaff] bg-white/[0.94] p-6 shadow-[0_6px_16px_rgba(18,40,121,0.05)] backdrop-blur-[2px]">
                <h2 className="font-display text-[20px] font-bold text-[#122879]">
                  Tingkat Kesulitan Soal
                </h2>
                <p className="mt-0.5 font-display text-[13px] font-medium text-[#606da6]">
                  Persentase jawaban benar dari seluruh peserta
                </p>

                <div className="mt-6 grid grid-cols-5 items-end gap-4 border-b border-[#e9edff] pt-4 pb-3">
                  {MOCK_QUESTION_ANALYSIS.map((q) => {
                    const barColor =
                      q.number === 1
                        ? 'bg-[#246bfd]'
                        : q.correctPercent >= 78
                          ? 'bg-[#8da7ff]'
                          : 'bg-[#a5c7ff]'
                    return (
                      <div key={q.number} className="flex flex-col items-center gap-2">
                        <span className="font-display text-[15px] font-bold text-[#122879]">
                          {q.correctPercent}%
                        </span>
                        <div className="flex h-[132px] w-full max-w-[60px] items-end rounded-[8px] bg-[#f4f7ff]">
                          <div
                            className={`w-full rounded-[8px] ${barColor}`}
                            style={{ height: `${q.correctPercent}%` }}
                          />
                        </div>
                        <span className="font-display text-[12px] font-medium text-[#52619e]">
                          Soal {q.number}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </section>

              {/* Average Score + Trophy Card */}
              <section className="relative overflow-hidden rounded-[14px] border border-[#e4eaff] bg-white/[0.94] p-6 shadow-[0_6px_16px_rgba(18,40,121,0.05)] backdrop-blur-[2px]">
                <span className="pointer-events-none absolute right-0 top-0 bottom-0 w-44 bg-[#eaf0ff]/75" />

                <div className="relative z-10">
                  <h2 className="font-display text-[20px] font-bold text-[#122879]">
                    Rata-rata Skor
                  </h2>
                  <p className="mt-0.5 font-display text-[13px] font-medium text-[#606da6]">
                    Dari seluruh peserta yang mengerjakan
                  </p>

                  <div className="mt-6 flex flex-wrap items-center gap-5">
                    <div className="relative flex size-[132px] shrink-0 items-center justify-center">
                      <svg viewBox="0 0 132 132" className="size-full -rotate-90">
                        <circle
                          cx="66"
                          cy="66"
                          r="52"
                          fill="none"
                          stroke="#d7e4ff"
                          strokeWidth="14"
                        />
                        <circle
                          cx="66"
                          cy="66"
                          r="52"
                          fill="none"
                          stroke="#246bfd"
                          strokeWidth="14"
                          strokeDasharray={`${0.82 * 2 * Math.PI * 52} ${2 * Math.PI * 52}`}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="font-display text-[32px] font-bold leading-none text-[#122879]">
                          82
                        </span>
                        <span className="mt-1 font-display text-[14px] font-bold text-[#122879]">
                          / 100
                        </span>
                      </div>
                    </div>

                    <div className="border-l border-[#e9edff] pl-5">
                      <p className="font-display text-[22px] font-bold text-[#00b57d]">▲ +5%</p>
                      <p className="mt-1 font-display text-[13px] font-medium text-[#606da6]">
                        Dibanding kuis sebelumnya
                      </p>
                    </div>

                    <img
                      src={analyticsTrophySvg}
                      alt=""
                      className="ml-auto hidden h-[132px] w-auto sm:block"
                    />
                  </div>
                </div>
              </section>
            </div>

            {/* Detail Analisis Soal Table */}
            <section className="rounded-[14px] border border-[#e4eaff] bg-white/[0.94] p-6 shadow-[0_6px_16px_rgba(18,40,121,0.05)] backdrop-blur-[2px]">
              <h2 className="font-display text-[20px] font-bold text-[#122879]">
                Detail Analisis Soal
              </h2>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[740px] border-collapse">
                  <thead>
                    <tr className="rounded-[8px] bg-[#f1f4ff] text-left font-display text-[13px] font-bold text-[#122879]">
                      <th className="rounded-l-[8px] px-3 py-2.5">No.</th>
                      <th className="px-3 py-2.5">Pertanyaan</th>
                      <th className="px-3 py-2.5">Tingkat Kesulitan</th>
                      <th className="px-3 py-2.5">Persentase Benar</th>
                      <th className="px-3 py-2.5">Kategori</th>
                      <th className="rounded-r-[8px] px-3 py-2.5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#edf0ff]">
                    {MOCK_QUESTION_ANALYSIS.map((q) => (
                      <tr key={q.number}>
                        <td className="px-3 py-3 font-display text-[14px] font-bold text-[#122879]">
                          {q.number}
                        </td>
                        <td className="px-3 py-3 font-display text-[14px] font-medium text-[#122879]">
                          {q.question}
                        </td>
                        <td className="px-3 py-3">
                          <span
                            className={`inline-flex rounded-[12px] px-3 py-0.5 font-display text-[13px] font-bold ${
                              q.difficulty === 'Mudah'
                                ? 'bg-[#dff5ed] text-[#009e70]'
                                : 'bg-[#e4edff] text-[#246bfd]'
                            }`}
                          >
                            {q.difficulty}
                          </span>
                        </td>
                        <td className="px-3 py-3 font-display text-[14px] font-bold text-[#122879]">
                          {q.correctPercent}%
                        </td>
                        <td className="px-3 py-3 font-display text-[14px] font-medium text-[#122879]">
                          {q.category}
                        </td>
                        <td className="px-3 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedQuestion(q)}
                            className="inline-flex items-center gap-1.5 rounded-[10px] px-2.5 py-1 font-display text-[13px] font-bold text-[#246bfd] hover:bg-[#eaf2ff]"
                          >
                            <IconEyeOutline className="size-4" />
                            <span>Lihat Detail</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}
      </div>

      {/* Question Breakdown Modal */}
      {selectedQuestion && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#122879]/35 p-4"
        >
          <div className="w-full max-w-md rounded-[18px] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="font-display text-[12px] font-bold text-[#246bfd]">
                  Soal #{selectedQuestion.number} • {selectedQuestion.category}
                </span>
                <h3 className="mt-1 font-display text-[18px] font-bold text-[#122879]">
                  {selectedQuestion.question}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedQuestion(null)}
                aria-label="Tutup modal detail soal"
                className="rounded-lg p-1 text-[#606da6] hover:bg-[#eaf2ff]"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="mt-4 space-y-2 rounded-[12px] bg-[#f4f7ff] p-4 font-display text-[13px]">
              <p className="font-semibold text-[#122879]">
                Persentase benar: <span className="text-[#246bfd]">{selectedQuestion.correctPercent}%</span>{' '}
                ({selectedQuestion.correctCount})
              </p>
              <p className="font-semibold text-[#606da6]">
                Pengecoh paling sering dipilih: {selectedQuestion.mostMissedOption}
              </p>
              <p className="font-semibold text-[#00836d]">
                Rekomendasi: {selectedQuestion.followUp}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setSelectedQuestion(null)}
              className="mt-5 h-10 w-full rounded-[10px] bg-[#246bfd] font-display text-[14px] font-bold text-white"
            >
              Tutup Detail
            </button>
          </div>
        </div>
      )}

      {/* Participant Detail Modal */}
      {selectedParticipant && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#122879]/35 p-4"
        >
          <div className="w-full max-w-md rounded-[16px] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="font-display text-[12px] font-bold uppercase tracking-wider text-[#246bfd]">
                  Tinjauan Jawaban Siswa
                </span>
                <h3 className="mt-1 font-display text-[19px] font-bold text-[#122879]">
                  {selectedParticipant.name}
                </h3>
                <p className="font-display text-[13px] font-medium text-[#606da6]">
                  {selectedParticipant.note} • {selectedParticipant.submittedAt}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedParticipant(null)}
                aria-label="Tutup detail peserta"
                className="rounded-lg p-1 text-[#606da6] hover:bg-[#eaf2ff]"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 rounded-[12px] bg-[#f4f7ff] p-4 font-display">
              <div>
                <p className="text-[11px] font-bold text-[#606da6]">Status</p>
                <p className="mt-0.5 text-[15px] font-extrabold text-[#122879]">{selectedParticipant.status}</p>
              </div>
              <div>
                <p className="text-[11px] font-bold text-[#606da6]">Skor Akhir</p>
                <p className="mt-0.5 text-[18px] font-extrabold text-[#246bfd]">{selectedParticipant.score} poin</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedParticipant(null)}
              className="mt-5 h-10 w-full rounded-[10px] bg-[#246bfd] font-display text-[14px] font-bold text-white"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </TeacherLayout>
  )
}
