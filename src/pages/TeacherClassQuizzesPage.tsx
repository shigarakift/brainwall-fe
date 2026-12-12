import { useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BarChart3, CalendarClock, Copy, Edit3, Eye, MoreVertical, QrCode, Trash2, X } from 'lucide-react'
import classBookSvg from '@/assets/teacher/class-book.svg'
import classCapSvg from '@/assets/teacher/class-cap.svg'
import { TeacherLayout } from '@/components/layout/TeacherLayout'
import { ShareCodeQrModal, type ShareCodeTarget } from '@/components/shared/ShareCodeQrModal'
import { ClassPageBackdrop } from '@/components/teacher/ClassPageBackdrop'
import {
  IconClassBannerBook,
  IconClassChevronDown,
  IconClassPlus,
  IconClassResultChart,
  IconClassSchedule,
  IconClassSearch,
} from '@/components/teacher/FigmaIcons'
import {
  MODE_DISPLAY_LABELS,
  useAppData,
  type QuizModeRoute,
} from '@/context/AppDataContext'
import { usePreview } from '@/context/PreviewContext'
import { type ClassQuizSummary } from '@/data/mockPart3'

const STATUS_BADGE: Record<ClassQuizSummary['status'], string> = {
  Berlangsung: 'bg-[#e4f6f0] text-[#087f75]',
  Terjadwal: 'bg-[#ecf2fc] text-[#3b7ddf]',
  Selesai: 'bg-[#eaf0ff] text-[#3156ad]',
}

const AVERAGE_COLOR: Record<ClassQuizSummary['status'], string> = {
  Berlangsung: 'text-[#087f75]',
  Terjadwal: 'text-[#3b7ddf]',
  Selesai: 'text-[#3156ad]',
}

const QUIZ_MODE_CHOICES: QuizModeRoute[] = [
  'pilihan-ganda',
  'benar-salah',
  'isian-singkat',
  'cocokkan-pasangan',
  'susun-kata',
  'cari-kata',
  'puzzle-gambar',
]

export function TeacherClassQuizzesPage() {
  const navigate = useNavigate()
  const { showToast, openMascotDialog } = usePreview()
  const { quizzes, classes, createQuiz, deleteQuiz } = useAppData()
  const [classFilter, setClassFilter] = useState('Semua kelas')
  const [statusFilter, setStatusFilter] = useState('Semua status')
  const [sortBy, setSortBy] = useState('Jadwal terbaru')
  const [query, setQuery] = useState('')
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)

  const [createOpen, setCreateOpen] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newClassId, setNewClassId] = useState(classes[0]?.id ?? 'informatika-x')
  const [newModeId, setNewModeId] = useState<QuizModeRoute>('pilihan-ganda')
  const [newDuration, setNewDuration] = useState(15)
  const [shareTarget, setShareTarget] = useState<ShareCodeTarget | null>(null)

  const classQuizItems = useMemo(() => {
    return quizzes
      .filter((q) => q.category === 'class')
      .map((q) => {
        const cls = classes.find((c) => c.id === q.classId)
        const status: ClassQuizSummary['status'] =
          q.statusTone === 'live'
            ? 'Berlangsung'
            : q.statusTone === 'scheduled'
              ? 'Terjadwal'
              : 'Selesai'
        const totalStudents = cls?.studentCount ?? 30
        const submitted =
          status === 'Berlangsung'
            ? Math.round(totalStudents * 0.72)
            : status === 'Selesai'
              ? totalStudents
              : 0
        return {
          id: q.id,
          modeId: q.modeId,
          classId: q.classId,
          gameCode: q.gameCode,
          title: q.title,
          className: q.className,
          subject: q.subject,
          status,
          meta: `${q.modeLabel} • ${q.questionCount} soal • ${q.durationMinutes} menit`,
          description: q.statusText,
          submitted,
          totalStudents,
          progressLabel: `${submitted} dari ${totalStudents} siswa sudah mengumpulkan`,
          scheduleLabel:
            status === 'Berlangsung'
              ? 'Sesi aktif hari ini'
              : status === 'Terjadwal'
                ? 'Menunggu dimulai guru'
                : 'Sesi selesai dilaksanakan',
          averageScore: status === 'Selesai' ? 86 : status === 'Berlangsung' ? 81 : undefined,
        }
      })
  }, [quizzes, classes])

  const totalStudents = classes.reduce((acc, c) => acc + c.studentCount, 0)

  const visibleQuizzes = useMemo(() => {
    const q = query.trim().toLowerCase()
    const base = classQuizItems.filter((item) => {
      if (classFilter !== 'Semua kelas' && item.className !== classFilter) return false
      if (statusFilter !== 'Semua status' && item.status !== statusFilter) return false
      if (!q) return true
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.className.toLowerCase().includes(q)
      )
    })
    if (sortBy === 'Nilai tertinggi') {
      return [...base].sort((a, b) => (b.averageScore ?? 0) - (a.averageScore ?? 0))
    }
    return base
  }, [classQuizItems, classFilter, statusFilter, sortBy, query])

  const handleCreateClassQuiz = (e: FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim()) {
      showToast('Judul kuis kelas tidak boleh kosong.')
      return
    }
    const created = createQuiz({
      title: newTitle.trim(),
      modeId: newModeId,
      classId: newClassId,
      category: 'class',
      questionCount: 1,
      durationMinutes: newDuration,
      isBlank: true,
    })
    setCreateOpen(false)
    setNewTitle('')
    showToast(`Kuis "${created.title}" siap! Sekarang silakan susun soalmu.`)
    navigate(`/teacher/quizzes/${created.modeId}/edit?quizId=${created.id}&fresh=1`)
  }

  return (
    <TeacherLayout
      breadcrumb="Ruang guru  /  Kuis kelas"
      backdrop={<ClassPageBackdrop />}
      transparentHeader
      showNotificationBell
      solidAvatar
    >
      <div className="mx-auto max-w-[1240px] space-y-5 pt-2 sm:pt-3">
        {/* Heading */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-[28px] font-bold leading-tight text-[#122879] sm:text-[32px]">
              Kuis Kelas
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex h-[44px] items-center gap-2 rounded-[12px] bg-[#246bfd] px-5 font-display text-[14px] font-bold text-white shadow-[0_6px_14px_rgba(36,107,253,0.22)] hover:bg-[#1956db]"
          >
            <IconClassPlus className="size-[19px]" />
            <span>Buat kuis kelas</span>
          </button>
        </div>

        {/* Class Overview Banner */}
        <section
          className="relative overflow-hidden rounded-[12px] px-5 py-4 text-white shadow-[0_8px_20px_rgba(109,156,255,0.22)] sm:px-6"
          style={{ backgroundImage: 'linear-gradient(95deg, #6d9cff 0%, #a9c2ff 100%)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <img
                src={classCapSvg}
                alt=""
                className="hidden h-[108px] w-auto shrink-0 sm:block"
              />
              <div>
                <h2 className="font-display text-[22px] font-bold sm:text-[24px]">
                  Ringkasan Kelas Aktif Brainwall
                </h2>
                <p className="mt-1 font-display text-[14px] font-medium text-white/95 sm:text-[15px]">
                  {classes.length} kelas aktif &nbsp;•&nbsp; {totalStudents} siswa terdaftar
                  &nbsp;•&nbsp; {classQuizItems.length} kuis kelas terbit
                </p>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <span className="hidden h-[58px] w-px bg-[#d3e0ff]/75 md:block" />
              <div className="flex items-center gap-3.5">
                <IconClassBannerBook className="size-8 shrink-0 text-white" />
                <div>
                  <p className="font-display text-[26px] font-bold leading-none sm:text-[30px]">
                    {classQuizItems.length} kuis
                  </p>
                  <p className="mt-1 font-display text-[14px] font-medium text-white/95">
                    {totalStudents} murid terdaftar
                  </p>
                </div>
              </div>
              <img
                src={classBookSvg}
                alt=""
                className="hidden h-[94px] w-auto shrink-0 lg:block"
              />
            </div>
          </div>
        </section>

        {/* Filter & Search Row */}
        <div className="flex flex-col gap-3 pt-1 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between">
          <div className="grid w-full grid-cols-2 gap-2.5 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-3">
            <div className="relative col-span-2 sm:col-span-1">
              <select
                aria-label="Filter kelas"
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                className="h-[46px] w-full appearance-none rounded-[12px] border border-[#e3e9ff] bg-white pl-4 pr-10 font-display text-[13.5px] font-bold text-[#246bfd] shadow-[0_3px_10px_rgba(18,40,121,0.04)] focus:outline-none sm:h-[48px] sm:w-auto sm:pl-5 sm:text-[14px]"
              >
                <option>Semua kelas</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
              <IconClassChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-[18px] -translate-y-1/2 text-[#246bfd]" />
            </div>

            <div className="relative">
              <select
                aria-label="Filter status kuis"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-[46px] w-full appearance-none rounded-[12px] border border-[#e3e9ff] bg-white pl-4 pr-9 font-display text-[13.5px] font-bold text-[#246bfd] shadow-[0_3px_10px_rgba(18,40,121,0.04)] focus:outline-none sm:h-[48px] sm:w-auto sm:pl-5 sm:pr-10 sm:text-[14px]"
              >
                <option>Semua status</option>
                <option>Berlangsung</option>
                <option>Terjadwal</option>
                <option>Selesai</option>
              </select>
              <IconClassChevronDown className="pointer-events-none absolute right-3 top-1/2 size-[18px] -translate-y-1/2 text-[#246bfd] sm:right-3.5" />
            </div>

            <div className="relative">
              <select
                aria-label="Urutkan kuis"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="h-[46px] w-full appearance-none rounded-[12px] border border-[#e3e9ff] bg-white pl-4 pr-9 font-display text-[13.5px] font-bold text-[#246bfd] shadow-[0_3px_10px_rgba(18,40,121,0.04)] focus:outline-none sm:h-[48px] sm:w-auto sm:pl-5 sm:pr-10 sm:text-[14px]"
              >
                <option>Jadwal terbaru</option>
                <option>Nilai tertinggi</option>
              </select>
              <IconClassChevronDown className="pointer-events-none absolute right-3 top-1/2 size-[18px] -translate-y-1/2 text-[#246bfd] sm:right-3.5" />
            </div>
          </div>

          <label className="relative block w-full lg:w-[428px]">
            <IconClassSearch className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-[#586383]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama kuis…"
              className="h-[48px] w-full rounded-[12px] border border-[#e3e9ff] bg-white pl-11 pr-4 font-display text-[14px] font-medium text-[#122879] shadow-[0_3px_10px_rgba(18,40,121,0.04)] placeholder:text-[#586383] focus:outline-none"
            />
          </label>
        </div>

        {/* Class Quiz List Cards */}
        <div className="space-y-4">
          {visibleQuizzes.map((quiz) => {
            const pct = Math.round((quiz.submitted / quiz.totalStudents) * 100)
            return (
              <article
                key={quiz.id}
                className={`relative flex flex-col gap-5 rounded-[12px] border border-[#e0e6ff] bg-white/[0.94] p-4 shadow-[0_6px_16px_rgba(18,40,121,0.05)] backdrop-blur-[2px] transition-all duration-300 hover:shadow-[0_12px_26px_rgba(18,40,121,0.1)] lg:flex-row lg:items-center lg:gap-6 ${
                  openMenuId === quiz.id ? 'z-20' : 'z-0'
                }`}
              >
                {/* Left Thumbnail + Info */}
                <div className="flex min-w-0 flex-1 items-start gap-3.5 sm:items-center sm:gap-5">
                  <div className="flex size-[64px] shrink-0 items-center justify-center rounded-[12px] bg-[#edf0ff] sm:h-[124px] sm:w-[132px]">
                    <img src={classBookSvg} alt="" className="h-[38px] w-auto object-contain sm:h-[68px]" />
                  </div>

                  <div className="min-w-0 flex-1 pr-7 lg:pr-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-[17px] font-bold leading-snug text-[#122879] sm:text-[20px]">
                        {quiz.title}
                      </h3>
                      <span
                        className={`inline-flex h-[28px] shrink-0 items-center justify-center rounded-[10px] px-3 font-display text-[11.5px] font-bold sm:h-[32px] sm:min-w-[112px] sm:rounded-[12px] sm:px-4 sm:text-[12px] ${STATUS_BADGE[quiz.status]}`}
                      >
                        {quiz.status}
                      </span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <p className="font-display text-[13.5px] font-bold text-[#122879]/90">
                        {quiz.meta}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setShareTarget({
                            kind: 'quiz',
                            code: quiz.gameCode,
                            title: quiz.title,
                            subtitle: `${MODE_DISPLAY_LABELS[quiz.modeId]} • ${quiz.className}`,
                            joinPath: `/join/${quiz.gameCode}`,
                            simulatePath: `/join/${quiz.gameCode}`,
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-[8px] bg-[#eaf2ff] px-2 py-0.5 font-display text-[11.5px] font-extrabold text-[#246bfd] transition-colors hover:bg-[#dbe8ff]"
                        title="Bagikan kode & QR kuis"
                      >
                        <QrCode className="size-3.5" />
                        <span>Kode: {quiz.gameCode}</span>
                      </button>
                    </div>
                    <p className="mt-2 font-display text-[13px] font-medium text-[#606da6]">
                      {quiz.description}
                    </p>
                  </div>
                </div>

                {/* Middle Progress Column */}
                <div className="w-full shrink-0 lg:w-[252px]">
                  <p className="font-display text-[18px] font-bold text-[#122879]">
                    {quiz.submitted} / {quiz.totalStudents} peserta
                  </p>
                  <p className="mt-1.5 font-display text-[13px] font-medium text-[#606da6]">
                    {quiz.progressLabel}
                  </p>
                  <p className="mt-1 font-display text-[13px] font-medium text-[#606da6]">
                    {quiz.scheduleLabel}
                  </p>
                  <div className="mt-4 h-[6px] w-full overflow-hidden rounded-full bg-[#e9edf7]">
                    {pct > 0 ? (
                      <div
                        className="h-full rounded-full bg-[#2563ff]"
                        style={{ width: `${pct}%` }}
                      />
                    ) : (
                      <div className="h-full w-[2px] bg-[#3b7ddf]" />
                    )}
                  </div>
                </div>

                {/* Right Actions Column */}
                <div className="flex shrink-0 flex-col gap-2 lg:w-[214px] lg:pr-10">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-display text-[13px] font-bold ${AVERAGE_COLOR[quiz.status]}`}
                    >
                      {quiz.averageScore
                        ? `Rata-rata ${quiz.averageScore}`
                        : 'Hasil belum tersedia'}
                    </span>
                  </div>

                  <Link
                    to={`/teacher/class-quizzes/${quiz.id}/schedule`}
                    className="inline-flex h-[42px] w-full items-center justify-center gap-2 rounded-[10px] bg-[#eef1ff] px-4 font-display text-[13px] font-bold text-[#3b7ddf] hover:bg-[#dfe5ff] lg:w-[174px]"
                  >
                    <IconClassSchedule className="size-4 shrink-0 text-[#2866ff]" />
                    <span>Atur pelaksanaan</span>
                  </Link>

                  <Link
                    to={`/teacher/class-quizzes/${quiz.id}/results`}
                    className="inline-flex h-[42px] w-full items-center justify-center gap-2 rounded-[10px] bg-[#246bfd] px-4 font-display text-[13px] font-bold text-white hover:bg-[#1956db] lg:w-[174px]"
                  >
                    <IconClassResultChart className="size-[18px] shrink-0 text-white" />
                    <span>Detail hasil</span>
                  </Link>
                </div>

                <div className="absolute right-3 top-4 z-30">
                  <button
                    type="button"
                    onClick={() => setOpenMenuId((cur) => (cur === quiz.id ? null : quiz.id))}
                    aria-label={`Opsi kuis ${quiz.title}`}
                    aria-expanded={openMenuId === quiz.id}
                    title="Opsi kuis kelas"
                    className="rounded-[10px] p-1.5 text-[#606da6] transition-colors hover:bg-[#eef4ff] hover:text-[#246bfd]"
                  >
                    <MoreVertical className="size-[18px]" />
                  </button>

                  {openMenuId === quiz.id && (
                    <>
                      <button
                        type="button"
                        aria-label="Tutup menu"
                        onClick={() => setOpenMenuId(null)}
                        className="fixed inset-0 z-20 cursor-default bg-transparent"
                      />
                      <div className="animate-auth-panel absolute right-0 top-10 z-30 w-56 rounded-[16px] border border-[#dce6fb] bg-white p-1.5 shadow-[0_16px_38px_rgba(18,40,121,0.18)]">
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null)
                            navigate(`/teacher/quizzes/${quiz.modeId}/edit?quizId=${quiz.id}`)
                          }}
                          className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2 text-left font-display text-[13px] font-bold text-[#122879] hover:bg-[#eef4ff]"
                        >
                          <Edit3 className="size-4 text-[#246bfd]" />
                          <span>Edit Soal &amp; Kuis</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null)
                            navigate(`/teacher/quizzes/${quiz.modeId}/preview`)
                          }}
                          className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2 text-left font-display text-[13px] font-bold text-[#122879] hover:bg-[#eef4ff]"
                        >
                          <Eye className="size-4 text-[#246bfd]" />
                          <span>Pratinjau Game Quiz</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null)
                            navigate(`/teacher/class-quizzes/${quiz.id}/schedule`)
                          }}
                          className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2 text-left font-display text-[13px] font-bold text-[#122879] hover:bg-[#eef4ff]"
                        >
                          <CalendarClock className="size-4 text-[#246bfd]" />
                          <span>Atur Jadwal</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null)
                            setShareTarget({
                              kind: 'quiz',
                              code: quiz.gameCode,
                              title: quiz.title,
                              subtitle: `${MODE_DISPLAY_LABELS[quiz.modeId]} • ${quiz.className}`,
                              joinPath: `/join/${quiz.gameCode}`,
                              simulatePath: `/join/${quiz.gameCode}`,
                            })
                          }}
                          className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2 text-left font-display text-[13px] font-bold text-[#122879] hover:bg-[#eef4ff]"
                        >
                          <QrCode className="size-4 text-[#246bfd]" />
                          <span>Bagikan Kode &amp; QR</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null)
                            navigate(`/teacher/class-quizzes/${quiz.id}/results`)
                          }}
                          className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2 text-left font-display text-[13px] font-bold text-[#122879] hover:bg-[#eef4ff]"
                        >
                          <BarChart3 className="size-4 text-[#246bfd]" />
                          <span>Lihat Hasil Siswa</span>
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            setOpenMenuId(null)
                            const shareUrl = `${window.location.origin}/classes/${quiz.classId}/kuis/${quiz.id}`
                            try {
                              await navigator.clipboard.writeText(shareUrl)
                            } catch {
                              // ignore clipboard fallback
                            }
                            openMascotDialog({
                              id: 'success',
                              title: 'Tautan Disalin!',
                              message: `Tautan kuis "${quiz.title}" siap dibagikan ke siswa kelas ${quiz.className}.`,
                              primaryLabel: 'Mengerti',
                              tone: 'mint',
                            })
                          }}
                          className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2 text-left font-display text-[13px] font-bold text-[#122879] hover:bg-[#eef4ff]"
                        >
                          <Copy className="size-4 text-[#246bfd]" />
                          <span>Salin Tautan Kuis</span>
                        </button>
                        <hr className="my-1 border-[#eef2fa]" />
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null)
                            openMascotDialog(
                              {
                                id: 'confirm-exit',
                                title: 'Hapus Kuis Kelas?',
                                message: `Kuis "${quiz.title}" akan dihapus dari daftar ${quiz.className}. Tindakan ini tidak dapat dibatalkan.`,
                                primaryLabel: 'Hapus',
                                secondaryLabel: 'Batal',
                                tone: 'coral',
                              },
                              () => {
                                deleteQuiz(quiz.id)
                                openMascotDialog({
                                  id: 'success',
                                  title: 'Berhasil Dihapus',
                                  message: `Kuis kelas "${quiz.title}" telah berhasil dihapus.`,
                                  primaryLabel: 'Oke',
                                  tone: 'mint',
                                })
                              },
                            )
                          }}
                          className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2 text-left font-display text-[13px] font-bold text-[#e11d48] hover:bg-[#fff0f3]"
                        >
                          <Trash2 className="size-4" />
                          <span>Hapus Kuis</span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </article>
            )
          })}
        </div>

        {/* Footer Summary + Share Material CTA */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-3">
          <p className="font-display text-[14px] font-bold text-[#1b3864]">
            Menampilkan {visibleQuizzes.length} kuis &nbsp;•&nbsp; {classes.length} Kelas Aktif
          </p>

          <Link
            to="/teacher/materials"
            className="inline-flex h-[46px] min-w-[178px] items-center justify-center rounded-[12px] bg-[#246bfd] px-6 font-display text-[14px] font-bold text-white shadow-[0_6px_14px_rgba(36,107,253,0.22)] hover:bg-[#1956db]"
          >
            Kelola materi kelas
          </Link>
        </div>
      </div>

      {/* Modal: Buat & Jadwalkan Kuis Kelas */}
      {createOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#091846]/60 p-4 backdrop-blur-md"
        >
          <form
            onSubmit={handleCreateClassQuiz}
            className="w-full max-w-[500px] rounded-[18px] bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[20px] font-extrabold text-[#122879]">
                Buat Kuis Kelas Baru
              </h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="flex size-8 items-center justify-center rounded-lg bg-[#eef3ff] text-[#122879]"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3.5">
              <div>
                <label
                  htmlFor="class-quiz-title-input"
                  className="font-display text-[12.5px] font-bold text-[#122879]"
                >
                  Judul Kuis Kelas
                </label>
                <input
                  id="class-quiz-title-input"
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Contoh: Evaluasi Energi Terbarukan Bab 2"
                  className="mt-1 h-[42px] w-full rounded-[10px] border border-[#d6e2ff] px-3.5 font-display text-[13.5px] text-[#122879] outline-none focus:border-[#246bfd]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="class-quiz-target-select"
                    className="font-display text-[12.5px] font-bold text-[#122879]"
                  >
                    Target Kelas
                  </label>
                  <select
                    id="class-quiz-target-select"
                    value={newClassId}
                    onChange={(e) => setNewClassId(e.target.value)}
                    className="mt-1 h-[42px] w-full rounded-[10px] border border-[#d6e2ff] bg-white px-3 font-display text-[13px] font-semibold text-[#122879]"
                  >
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="class-quiz-mode-select"
                    className="font-display text-[12.5px] font-bold text-[#122879]"
                  >
                    Mode Game Quiz
                  </label>
                  <select
                    id="class-quiz-mode-select"
                    value={newModeId}
                    onChange={(e) => setNewModeId(e.target.value as QuizModeRoute)}
                    className="mt-1 h-[42px] w-full rounded-[10px] border border-[#d6e2ff] bg-white px-3 font-display text-[13px] font-semibold text-[#122879]"
                  >
                    {QUIZ_MODE_CHOICES.map((m) => (
                      <option key={m} value={m}>
                        {MODE_DISPLAY_LABELS[m]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="class-quiz-duration-input"
                  className="font-display text-[12.5px] font-bold text-[#122879]"
                >
                  Durasi Pengerjaan (Menit)
                </label>
                <input
                  id="class-quiz-duration-input"
                  type="number"
                  min={1}
                  max={120}
                  value={newDuration}
                  onChange={(e) => setNewDuration(Number(e.target.value) || 15)}
                  className="mt-1 h-[42px] w-full rounded-[10px] border border-[#d6e2ff] px-3 font-display text-[13.5px] text-[#122879]"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="h-[40px] rounded-[10px] bg-[#eef3ff] px-4 font-display text-[13px] font-bold text-[#122879]"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex h-[40px] items-center gap-1.5 rounded-[10px] bg-[#246bfd] px-5 font-display text-[13px] font-bold text-white hover:bg-[#1956db]"
              >
                <span>Lanjut Susun Soal →</span>
              </button>
            </div>
          </form>
        </div>
      )}

      <ShareCodeQrModal target={shareTarget} onClose={() => setShareTarget(null)} />
    </TeacherLayout>
  )
}
