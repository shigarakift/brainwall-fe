import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  Bookmark,
  CheckCircle2,
  Copy,
  FlaskConical,
  Gamepad2,
  Globe,
  KeyRound,
  Languages,
  Laptop,
  Layers,
  Play,
  Plus,
  QrCode,
  Radio,
  Users,
  X,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import girlWavingImg from '@/assets/dashboard/girl-waving.png'
import modePuzzleSvg from '@/assets/teacher/mode-puzzle.svg'
import modeQuizSvg from '@/assets/teacher/mode-quiz.svg'
import modeSpinnerSvg from '@/assets/teacher/mode-spinner.svg'
import modeStopwatchSvg from '@/assets/teacher/mode-stopwatch.svg'
import modeTrophySvg from '@/assets/teacher/mode-trophy.svg'
import { TeacherLayout } from '@/components/layout/TeacherLayout'
import {
  MODE_DISPLAY_LABELS,
  QUIZ_MODE_PLAY_ROUTES,
  type QuizModeRoute,
  useAppData,
} from '@/context/AppDataContext'
import { ShareCodeQrModal, type ShareCodeTarget } from '@/components/shared/ShareCodeQrModal'
import { usePreview } from '@/context/PreviewContext'

const MODE_SVG_MAP: Record<QuizModeRoute, string> = {
  'pilihan-ganda': modeQuizSvg,
  'benar-salah': modeTrophySvg,
  'isian-singkat': modeStopwatchSvg,
  'cocokkan-pasangan': modePuzzleSvg,
  'susun-kata': modeSpinnerSvg,
  'cari-kata': modeQuizSvg,
  'puzzle-gambar': modePuzzleSvg,
}

function getTeacherSubjectIcon(subject: string): { icon: LucideIcon; bg: string } {
  const s = subject.toLowerCase()
  if (s.includes('ipa') || s.includes('sains')) {
    return { icon: FlaskConical, bg: 'bg-[#10b981]' }
  }
  if (s.includes('ips') || s.includes('sejarah')) {
    return { icon: Globe, bg: 'bg-[#f59e0b]' }
  }
  if (s.includes('bahasa')) {
    return { icon: Languages, bg: 'bg-[#8b5cf6]' }
  }
  if (s.includes('informatika') || s.includes('teknologi')) {
    return { icon: Laptop, bg: 'bg-[#246bfd]' }
  }
  return { icon: Bookmark, bg: 'bg-[#246bfd]' }
}

const GAME_MODE_OPTIONS: { id: QuizModeRoute; label: string }[] = [
  { id: 'pilihan-ganda', label: 'Pilihan Ganda' },
  { id: 'benar-salah', label: 'Benar atau Salah' },
  { id: 'isian-singkat', label: 'Isian Singkat' },
  { id: 'cocokkan-pasangan', label: 'Cocokkan Pasangan' },
  { id: 'susun-kata', label: 'Susun Kata' },
  { id: 'cari-kata', label: 'Cari Kata' },
  { id: 'puzzle-gambar', label: 'Puzzle Gambar' },
]

export function TeacherHomePage() {
  const navigate = useNavigate()
  const { user, showToast } = usePreview()
  const { materials, quizzes, classes, createMaterial, createQuiz, createClass } = useAppData()

  const [createMatOpen, setCreateMatOpen] = useState(false)
  const [matTitle, setMatTitle] = useState('')
  const [matDesc, setMatDesc] = useState('')
  const [matClassId, setMatClassId] = useState(classes[0]?.id ?? 'informatika-x')
  const [matQuizMode, setMatQuizMode] = useState<QuizModeRoute>('pilihan-ganda')

  const [createQuizOpen, setCreateQuizOpen] = useState(false)
  const [quizTitle, setQuizTitle] = useState('')
  const [quizMode, setQuizMode] = useState<QuizModeRoute>('pilihan-ganda')
  const [quizClassId, setQuizClassId] = useState(classes[0]?.id ?? 'informatika-x')

  const [createClassOpen, setCreateClassOpen] = useState(false)
  const [classNameInput, setClassNameInput] = useState('')
  const [classSubjectInput, setClassSubjectInput] = useState('')
  const [classSchoolInput, setClassSchoolInput] = useState('SMKN 1 Cibinong')

  const [shareTarget, setShareTarget] = useState<ShareCodeTarget | null>(null)

  const teacherName = user?.name || 'Andi Pratama'
  const publishedMaterials = materials.filter((m) => m.status === 'Terbit').length
  const totalStudents = classes.reduce((sum, c) => sum + c.studentCount, 0)
  const gameModesCount = quizzes.filter((q) => q.category === 'game').length
  const classQuizzes = quizzes.filter((q) => q.category === 'class')

  const handleCreateMaterial = (e: FormEvent) => {
    e.preventDefault()
    if (!matTitle.trim()) {
      showToast('Masukkan judul materi terlebih dahulu.')
      return
    }
    const created = createMaterial({
      title: matTitle,
      description: matDesc,
      classId: matClassId,
      linkedQuizMode: matQuizMode,
    })
    setCreateMatOpen(false)
    setMatTitle('')
    setMatDesc('')
    showToast(`Materi "${created.title}" berhasil dibuat.`)
    navigate(`/teacher/materials/${created.id}/edit`)
  }

  const handleCreateQuiz = (e: FormEvent) => {
    e.preventDefault()
    if (!quizTitle.trim()) {
      showToast('Masukkan judul kuis terlebih dahulu.')
      return
    }
    const created = createQuiz({
      title: quizTitle.trim(),
      modeId: quizMode,
      classId: quizClassId,
      category: 'game',
      questionCount: 1,
      durationMinutes: 15,
      isBlank: true,
    })
    setCreateQuizOpen(false)
    setQuizTitle('')
    showToast(`Kuis "${created.title}" siap! Silakan susun soalmu terlebih dahulu.`)
    navigate(`/teacher/quizzes/${created.modeId}/edit?quizId=${created.id}&fresh=1`)
  }

  const handleCreateClass = (e: FormEvent) => {
    e.preventDefault()
    if (!classNameInput.trim()) {
      showToast('Masukkan nama kelas terlebih dahulu.')
      return
    }
    const created = createClass({
      name: classNameInput,
      subject: classSubjectInput || 'Umum',
      school: classSchoolInput,
      teacher: teacherName,
    })
    setCreateClassOpen(false)
    setClassNameInput('')
    setClassSubjectInput('')
    showToast(`Kelas "${created.name}" dibuat! Kode kelas: ${created.inviteCode}`)
    setShareTarget({
      kind: 'class',
      code: created.inviteCode,
      title: created.name,
      subtitle: `${created.subject} • ${created.school}`,
      joinPath: `/join/${created.inviteCode}`,
      simulatePath: `/join/${created.inviteCode}`,
    })
  }

  const handleCopyInviteCode = async (code: string, className: string) => {
    try {
      await navigator.clipboard.writeText(code)
    } catch {
      // ignore clipboard errors in preview
    }
    showToast(`Kode kelas ${code} (${className}) disalin!`)
  }

  return (
    <TeacherLayout breadcrumb="Ruang guru  /  Beranda" showNotificationBell solidAvatar>
      <div className="mx-auto max-w-[1240px] space-y-6 pt-1">
        {/* Welcome Banner */}
        <section
          className="relative overflow-hidden rounded-[24px] p-6 text-white shadow-[0_14px_34px_rgba(37,99,255,0.24)] sm:px-8 sm:py-7"
          style={{
            backgroundImage: 'linear-gradient(108deg, #1b5dff 0%, #3d7eff 55%, #7ab1ff 100%)',
          }}
        >
          <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h1 className="font-display text-[26px] font-bold leading-tight sm:text-[32px]">
                Selamat datang kembali, {teacherName}!
              </h1>

              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setCreateMatOpen(true)}
                  className="inline-flex h-[44px] items-center gap-2 rounded-[12px] bg-white px-5 font-display text-[14px] font-extrabold text-[#1654ec] shadow-sm transition-transform hover:-translate-y-0.5"
                >
                  <Plus className="size-4 stroke-[2.6]" />
                  <span>Buat Materi Baru</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCreateQuizOpen(true)}
                  className="inline-flex h-[44px] items-center gap-2 rounded-[12px] bg-[#0f3bb8] px-5 font-display text-[14px] font-bold text-white shadow-sm transition-colors hover:bg-[#0c2f99]"
                >
                  <Gamepad2 className="size-4" />
                  <span>Buat Game Quiz</span>
                </button>
                <Link
                  to="/teacher/sessions"
                  className="inline-flex h-[44px] items-center gap-2 rounded-[12px] border border-white/40 bg-white/15 px-5 font-display text-[14px] font-bold text-white backdrop-blur-xs transition-colors hover:bg-white/25"
                >
                  <Radio className="size-4" />
                  <span>Pantau Sesi Live (B7K3F9)</span>
                </Link>
              </div>
            </div>

            <img
              src={girlWavingImg}
              alt="Maskot Guru Brainwall"
              className="hidden h-[156px] w-auto shrink-0 object-contain drop-shadow-[0_12px_24px_rgba(9,36,119,0.28)] md:block"
            />
          </div>
        </section>

        {/* 4 Summary KPI Cards with crisp solid white icons */}
        <section data-reveal className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Link
            to="/teacher/materials"
            className="flex items-center gap-4 rounded-[22px] border border-[#dce6fb] bg-white p-5 shadow-[0_6px_18px_rgba(16,38,120,0.06)] transition-transform hover:-translate-y-0.5"
          >
            <span className="flex size-14 shrink-0 items-center justify-center rounded-[16px] bg-[#10b981] text-white shadow-xs">
              <BookOpen className="size-7" strokeWidth={2.3} />
            </span>
            <div>
              <p className="font-display text-[26px] font-extrabold leading-none text-[#102678]">
                {materials.length}
              </p>
              <p className="mt-1 font-display text-[13px] font-bold text-[#586383]">
                Modul Materi ({publishedMaterials} Terbit)
              </p>
            </div>
          </Link>

          <Link
            to="/teacher/quizzes"
            className="flex items-center gap-4 rounded-[22px] border border-[#dce6fb] bg-white p-5 shadow-[0_6px_18px_rgba(16,38,120,0.06)] transition-transform hover:-translate-y-0.5"
          >
            <span className="flex size-14 shrink-0 items-center justify-center rounded-[16px] bg-[#246bfd] text-white shadow-xs">
              <Gamepad2 className="size-7" strokeWidth={2.3} />
            </span>
            <div>
              <p className="font-display text-[26px] font-extrabold leading-none text-[#102678]">
                {quizzes.length}
              </p>
              <p className="mt-1 font-display text-[13px] font-bold text-[#586383]">
                Game &amp; Kuis ({gameModesCount} Mode)
              </p>
            </div>
          </Link>

          <Link
            to="/teacher/sessions"
            className="flex items-center gap-4 rounded-[22px] border border-[#dce6fb] bg-white p-5 shadow-[0_6px_18px_rgba(16,38,120,0.06)] transition-transform hover:-translate-y-0.5"
          >
            <span className="flex size-14 shrink-0 items-center justify-center rounded-[16px] bg-[#8b5cf6] text-white shadow-xs">
              <Users className="size-7" strokeWidth={2.3} />
            </span>
            <div>
              <p className="font-display text-[26px] font-extrabold leading-none text-[#102678]">
                {totalStudents}
              </p>
              <p className="mt-1 font-display text-[13px] font-bold text-[#586383]">
                Siswa di {classes.length} Kelas
              </p>
            </div>
          </Link>

          <Link
            to="/teacher/analytics"
            className="flex items-center gap-4 rounded-[22px] border border-[#dce6fb] bg-white p-5 shadow-[0_6px_18px_rgba(16,38,120,0.06)] transition-transform hover:-translate-y-0.5"
          >
            <span className="flex size-14 shrink-0 items-center justify-center rounded-[16px] bg-[#f59e0b] text-white shadow-xs">
              <CheckCircle2 className="size-7" strokeWidth={2.3} />
            </span>
            <div>
              <p className="font-display text-[26px] font-extrabold leading-none text-[#102678]">
                86%
              </p>
              <p className="mt-1 font-display text-[13px] font-bold text-[#586383]">
                Rata-rata Ketuntasan
              </p>
            </div>
          </Link>
        </section>

        {/* 2 Wadah Utama Side-by-Side: Wadah Materi & Wadah Game Quiz */}
        <div data-reveal data-reveal-delay="1" className="grid items-start gap-6 lg:grid-cols-2">
          {/* WADAH 1: Materi Pembelajaran */}
          <section className="flex min-w-0 flex-col justify-between rounded-[20px] border border-[#dce6fb] bg-white p-4 shadow-[0_10px_28px_rgba(16,38,120,0.06)] sm:rounded-[24px] sm:p-6">
            <div>
              <div className="flex items-center justify-between gap-2.5">
                <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-[#10b981] text-white shadow-2xs">
                    <Layers className="size-5" strokeWidth={2.3} />
                  </span>
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-[18px] font-bold text-[#102678] sm:text-[20px]">
                      Materi Belajar Saya
                    </h2>
                  </div>
                </div>
                <Link
                  to="/teacher/materials"
                  className="inline-flex h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[12px] bg-[#eef4ff] px-3 font-display text-[12px] font-bold text-[#246bfd] hover:bg-[#dce8ff] sm:h-[36px] sm:px-3.5 sm:text-[12.5px]"
                >
                  <span>Kelola Semua</span>
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>

              <div className="mt-4 space-y-3 sm:mt-5">
                {materials.slice(0, 3).map((mat) => {
                  const visual = getTeacherSubjectIcon(mat.subject)
                  const SubjectIcon = visual.icon
                  return (
                    <div
                      key={mat.id}
                      className="flex flex-col gap-3 rounded-[16px] border border-[#eaf0ff] bg-[#f8faff] p-3.5 transition-colors hover:border-[#246bfd]/40 hover:bg-white sm:flex-row sm:items-center sm:justify-between sm:p-4"
                    >
                      <div className="flex min-w-0 items-center gap-3 sm:flex-1 sm:gap-3.5">
                        <span
                          className={`flex size-11 shrink-0 items-center justify-center rounded-[14px] text-white shadow-2xs sm:size-12 ${visual.bg}`}
                        >
                          <SubjectIcon className="size-5 sm:size-6" strokeWidth={2.2} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                            <span className="rounded-[10px] bg-[#dce8ff] px-2.5 py-0.5 font-display text-[11px] font-extrabold text-[#1647ad]">
                              {mat.babLabel}
                            </span>
                            <span
                              className={`rounded-[10px] px-2.5 py-0.5 font-display text-[11px] font-bold ${
                                mat.status === 'Terbit'
                                  ? 'bg-[#e2f6ef] text-[#007c62]'
                                  : 'bg-[#fff2d6] text-[#9a6300]'
                              }`}
                            >
                              {mat.status}
                            </span>
                          </div>
                          <h3 className="mt-1.5 truncate font-display text-[15.5px] font-bold text-[#102678] sm:text-[16px]">
                            {mat.title}
                          </h3>
                          <p className="font-display text-[12.5px] font-medium text-[#586383]">
                            {mat.className} • {mat.sections.length} sub-materi • {mat.estimatedMinutes} menit
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                        <Link
                          to={`/teacher/materials/${mat.id}/edit`}
                          className="inline-flex h-[36px] items-center whitespace-nowrap rounded-[12px] border border-[#bdd2fa] bg-white px-3.5 font-display text-[13px] font-bold text-[#246bfd] hover:bg-[#edf3ff]"
                        >
                          Edit Materi
                        </Link>
                        <Link
                          to={`/classes/${mat.classId}/materi/${mat.id}`}
                          className="inline-flex h-[36px] items-center whitespace-nowrap rounded-[12px] bg-[#246bfd] px-3.5 font-display text-[13px] font-bold text-white hover:bg-[#1959df]"
                        >
                          Tinjau
                        </Link>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setCreateMatOpen(true)}
              className="mt-5 flex h-[44px] w-full items-center justify-center gap-2 rounded-[12px] bg-[#eef3ff] font-display text-[14px] font-bold text-[#246bfd] transition-colors hover:bg-[#dfe9ff]"
            >
              <Plus className="size-4" />
              <span>Tambah Modul Materi Baru</span>
            </button>
          </section>

          {/* WADAH 2: Game Quiz Soal */}
          <section className="flex min-w-0 flex-col justify-between rounded-[20px] border border-[#dce6fb] bg-white p-4 shadow-[0_10px_28px_rgba(16,38,120,0.06)] sm:rounded-[24px] sm:p-6">
            <div>
              <div className="flex items-center justify-between gap-2.5">
                <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-[#246bfd] text-white shadow-2xs">
                    <Zap className="size-5 fill-current" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-[18px] font-bold text-[#102678] sm:text-[20px]">
                      Game Quiz Soal
                    </h2>
                  </div>
                </div>
                <Link
                  to="/teacher/quizzes"
                  className="inline-flex h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[12px] bg-[#eef4ff] px-3 font-display text-[12px] font-bold text-[#246bfd] hover:bg-[#dce8ff] sm:h-[36px] sm:px-3.5 sm:text-[12.5px]"
                >
                  <span>Kelola Semua</span>
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>

              <div className="mt-4 space-y-3 sm:mt-5">
                {classQuizzes.slice(0, 3).map((quiz) => (
                  <div
                    key={quiz.id}
                    className="flex flex-col gap-3.5 rounded-[16px] border border-[#eaf0ff] bg-[#f8faff] p-3.5 transition-colors hover:border-[#246bfd]/45 hover:bg-white sm:flex-row sm:items-center sm:justify-between sm:rounded-[18px] sm:p-4"
                  >
                    <div className="flex min-w-0 items-center gap-3 sm:flex-1 sm:gap-4">
                      <img
                        src={MODE_SVG_MAP[quiz.modeId] ?? modeQuizSvg}
                        alt={MODE_DISPLAY_LABELS[quiz.modeId]}
                        className="size-[52px] shrink-0 object-contain sm:size-[64px]"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                          <h3 className="truncate font-display text-[16px] font-extrabold leading-tight text-[#102678] sm:text-[18px]">
                            {quiz.title}
                          </h3>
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
                            className="inline-flex shrink-0 items-center gap-1 rounded-[8px] bg-[#eaf2ff] px-2 py-0.5 font-display text-[11px] font-extrabold text-[#246bfd] transition-colors hover:bg-[#dce8ff]"
                            title="Bagikan kode game & QR Code"
                          >
                            <QrCode className="size-3 shrink-0" />
                            <span>Kode {quiz.gameCode}</span>
                          </button>
                        </div>
                        <p className="mt-1 font-display text-[13px] font-semibold text-[#64748b] sm:text-[13.5px]">
                          {quiz.questionCount} soal • {quiz.durationMinutes} mnt
                        </p>
                        <p className="mt-0.5 truncate font-display text-[12px] font-medium text-[#526580]">
                          {quiz.className}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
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
                        className="inline-flex h-[36px] items-center gap-1.5 whitespace-nowrap rounded-[12px] border border-[#bdd2fa] bg-white px-3 font-display text-[12.5px] font-bold text-[#102678] hover:bg-[#edf3ff]"
                      >
                        <QrCode className="size-3.5 text-[#246bfd]" />
                        <span>Kode &amp; QR</span>
                      </button>
                      <Link
                        to={`/teacher/quizzes/${quiz.modeId}/edit?quizId=${quiz.id}`}
                        className="inline-flex h-[36px] items-center whitespace-nowrap rounded-[12px] border border-[#bdd2fa] bg-white px-3.5 font-display text-[13px] font-bold text-[#246bfd] hover:bg-[#edf3ff]"
                      >
                        Edit Soal
                      </Link>
                      <Link
                        to={QUIZ_MODE_PLAY_ROUTES[quiz.modeId] ?? `/teacher/quizzes/${quiz.modeId}/preview`}
                        className="inline-flex h-[36px] items-center gap-1.5 whitespace-nowrap rounded-[12px] bg-[#246bfd] px-3.5 font-display text-[13px] font-bold text-white hover:bg-[#1959df]"
                      >
                        <Play className="size-3.5 fill-current" />
                        <span>Coba</span>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setCreateQuizOpen(true)}
              className="mt-5 flex h-[44px] w-full items-center justify-center gap-2 rounded-[12px] bg-[#eef3ff] font-display text-[14px] font-bold text-[#246bfd] transition-colors hover:bg-[#dfe9ff]"
            >
              <Plus className="size-4" />
              <span>Buat Game Quiz Baru</span>
            </button>
          </section>
        </div>

        {/* Kelas & Kode Undangan Section */}
        <section data-reveal className="rounded-[24px] border border-[#dce6fb] bg-white p-6 shadow-[0_10px_28px_rgba(16,38,120,0.06)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-[12px] bg-[#246bfd] text-white shadow-2xs">
                <KeyRound className="size-5" strokeWidth={2.2} />
              </span>
              <div>
                <h2 className="font-display text-[19px] font-bold text-[#102678]">
                  Kelas &amp; Kode Undangan Siswa
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setCreateClassOpen(true)}
              className="inline-flex h-[40px] items-center gap-2 whitespace-nowrap rounded-[12px] bg-[#246bfd] px-4 font-display text-[13px] font-bold text-white hover:bg-[#1959df]"
            >
              <Plus className="size-4" />
              <span>Tambah Kelas</span>
            </button>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {classes.map((cls) => {
              const visual = getTeacherSubjectIcon(cls.subject)
              const SubjectIcon = visual.icon
              return (
                <div
                  key={cls.id}
                  className="flex flex-col justify-between rounded-[16px] border border-[#e3ecff] bg-[#f8fbff] p-4 transition-colors hover:border-[#246bfd]/40 hover:bg-white"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="rounded-[10px] bg-[#eaf2ff] px-2.5 py-0.5 font-display text-[10.5px] font-bold text-[#246bfd]">
                          {cls.subject}
                        </span>
                        <span className="font-display text-[11px] font-semibold text-[#586383]">
                          {cls.studentCount} siswa
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-[15px] font-bold text-[#102678]">
                        {cls.name}
                      </h3>
                      <p className="mt-0.5 truncate font-display text-[12px] font-medium text-[#586383]">
                        {cls.school}
                      </p>
                    </div>
                    <span className={`flex size-10 shrink-0 items-center justify-center rounded-[12px] text-white shadow-2xs ${visual.bg}`}>
                      <SubjectIcon className="size-5" strokeWidth={2.2} />
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#e7eefb] pt-2.5">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleCopyInviteCode(cls.inviteCode, cls.name)}
                        className="inline-flex items-center gap-1.5 rounded-[10px] bg-white px-2.5 py-1.5 font-display text-[12px] font-extrabold text-[#246bfd] shadow-2xs hover:bg-[#eaf2ff]"
                        title="Salin kode kelas"
                      >
                        <span>{cls.inviteCode}</span>
                        <Copy className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setShareTarget({
                            kind: 'class',
                            code: cls.inviteCode,
                            title: cls.name,
                            subtitle: `${cls.subject} • ${cls.school}`,
                            joinPath: `/join/${cls.inviteCode}`,
                            simulatePath: `/join/${cls.inviteCode}`,
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-[10px] bg-[#eaf2ff] px-2 py-1.5 font-display text-[11.5px] font-bold text-[#102678] transition-colors hover:bg-[#dbe9ff]"
                        title="Tampilkan Kode & QR Kelas"
                      >
                        <QrCode className="size-3.5 text-[#246bfd]" />
                        <span>QR</span>
                      </button>
                    </div>
                    <Link
                      to={`/classes/${cls.id}`}
                      className="font-display text-[12px] font-bold text-[#102678] hover:text-[#246bfd]"
                    >
                      Buka →
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* Bottom Shortcut Strip: Sesi Live & Kuis Kelas */}
        <section data-reveal className="flex flex-wrap items-center justify-between gap-4 rounded-[22px] border border-[#dce6fb] bg-gradient-to-r from-[#eef4ff] to-[#f7faff] p-5 sm:px-7">
          <div className="flex items-center gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-[16px] bg-[#246bfd] text-white shadow-xs">
              <Radio className="size-6" />
            </span>
            <div>
              <p className="font-display text-[17px] font-bold text-[#102678]">
                Sesi Live Kelas Aktif: Kode B7K3F9 • Penggunaan Energi Terbarukan
              </p>
              <p className="font-display text-[13.5px] font-medium text-[#586383]">
                5 dari 10 siswa sedang mengerjakan • Pantau timer dan daftar peserta secara langsung.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/teacher/class-quizzes"
              className="inline-flex h-[42px] items-center whitespace-nowrap rounded-[12px] border border-[#bdd2fa] bg-white px-4 font-display text-[13.5px] font-bold text-[#102678] hover:bg-[#edf3ff]"
            >
              Jadwal &amp; Kuis Kelas
            </Link>
            <Link
              to="/teacher/sessions"
              className="inline-flex h-[42px] items-center gap-2 whitespace-nowrap rounded-[12px] bg-[#246bfd] px-5 font-display text-[13.5px] font-bold text-white hover:bg-[#1959df]"
            >
              <span>Buka Sesi Kelas</span>
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </section>
      </div>

      {/* Modal: Buat Materi Baru */}
      {createMatOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#091846]/60 p-4 backdrop-blur-md"
        >
          <form
            onSubmit={handleCreateMaterial}
            className="w-full max-w-[520px] rounded-[24px] bg-white p-6 shadow-2xl sm:p-7"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[22px] font-extrabold text-[#102678]">
                Buat Modul Materi Baru
              </h2>
              <button
                type="button"
                onClick={() => setCreateMatOpen(false)}
                className="flex size-9 items-center justify-center rounded-xl bg-[#eef3ff] text-[#102678]"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="home-mat-title-input"
                  className="font-display text-[13px] font-bold text-[#102678]"
                >
                  Judul Materi Pembelajaran
                </label>
                <input
                  id="home-mat-title-input"
                  type="text"
                  required
                  value={matTitle}
                  onChange={(e) => setMatTitle(e.target.value)}
                  placeholder="Contoh: Struktur Jaringan LAN & Topologi"
                  className="mt-1.5 h-[44px] w-full rounded-[12px] border border-[#d6e2ff] px-3.5 font-display text-[14px] text-[#102678] focus:border-[#246bfd] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="home-mat-desc-input"
                  className="font-display text-[13px] font-bold text-[#102678]"
                >
                  Deskripsi Singkat
                </label>
                <textarea
                  id="home-mat-desc-input"
                  rows={2}
                  value={matDesc}
                  onChange={(e) => setMatDesc(e.target.value)}
                  placeholder="Ringkasan apa yang akan dipelajari siswa di bab ini..."
                  className="mt-1.5 w-full rounded-[12px] border border-[#d6e2ff] p-3.5 font-display text-[14px] text-[#102678] focus:border-[#246bfd] focus:outline-none"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="home-mat-class-select"
                    className="font-display text-[13px] font-bold text-[#102678]"
                  >
                    Kelas Tujuan
                  </label>
                  <select
                    id="home-mat-class-select"
                    value={matClassId}
                    onChange={(e) => setMatClassId(e.target.value)}
                    className="mt-1.5 h-[44px] w-full rounded-[12px] border border-[#d6e2ff] bg-white px-3 font-display text-[13.5px] font-semibold text-[#102678]"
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
                    htmlFor="home-mat-quiz-select"
                    className="font-display text-[13px] font-bold text-[#102678]"
                  >
                    Hubungkan ke Game Quiz
                  </label>
                  <select
                    id="home-mat-quiz-select"
                    value={matQuizMode}
                    onChange={(e) => setMatQuizMode(e.target.value as QuizModeRoute)}
                    className="mt-1.5 h-[44px] w-full rounded-[12px] border border-[#d6e2ff] bg-white px-3 font-display text-[13.5px] font-semibold text-[#102678]"
                  >
                    {GAME_MODE_OPTIONS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setCreateMatOpen(false)}
                className="h-[44px] rounded-[12px] bg-[#eef3ff] px-5 font-display text-[14px] font-bold text-[#102678]"
              >
                Batal
              </button>
              <button
                type="submit"
                className="h-[44px] rounded-[12px] bg-[#246bfd] px-6 font-display text-[14px] font-extrabold text-white hover:bg-[#1959df]"
              >
                Buat &amp; Mulai Edit
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Buat Game Quiz Baru */}
      {createQuizOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#091846]/60 p-4 backdrop-blur-md"
        >
          <form
            onSubmit={handleCreateQuiz}
            className="w-full max-w-[520px] rounded-[24px] bg-white p-6 shadow-2xl sm:p-7"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[22px] font-extrabold text-[#102678]">
                Buat Game Quiz Soal Baru
              </h2>
              <button
                type="button"
                onClick={() => setCreateQuizOpen(false)}
                className="flex size-9 items-center justify-center rounded-xl bg-[#eef3ff] text-[#102678]"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="home-quiz-title-input"
                  className="font-display text-[13px] font-bold text-[#102678]"
                >
                  Judul Game Quiz
                </label>
                <input
                  id="home-quiz-title-input"
                  type="text"
                  value={quizTitle}
                  onChange={(e) => setQuizTitle(e.target.value)}
                  placeholder="Contoh: Kuis Evaluasi Jaringan Dasar"
                  className="mt-1.5 h-[44px] w-full rounded-[12px] border border-[#d6e2ff] px-3.5 font-display text-[14px] text-[#102678] focus:border-[#246bfd] focus:outline-none"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="home-quiz-mode-select"
                    className="font-display text-[13px] font-bold text-[#102678]"
                  >
                    Pilih Mode Game
                  </label>
                  <select
                    id="home-quiz-mode-select"
                    value={quizMode}
                    onChange={(e) => setQuizMode(e.target.value as QuizModeRoute)}
                    className="mt-1.5 h-[44px] w-full rounded-[12px] border border-[#d6e2ff] bg-white px-3 font-display text-[13.5px] font-semibold text-[#102678]"
                  >
                    {GAME_MODE_OPTIONS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="home-quiz-class-select"
                    className="font-display text-[13px] font-bold text-[#102678]"
                  >
                    Kelas Tujuan
                  </label>
                  <select
                    id="home-quiz-class-select"
                    value={quizClassId}
                    onChange={(e) => setQuizClassId(e.target.value)}
                    className="mt-1.5 h-[44px] w-full rounded-[12px] border border-[#d6e2ff] bg-white px-3 font-display text-[13.5px] font-semibold text-[#102678]"
                  >
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setCreateQuizOpen(false)}
                className="h-[44px] rounded-[12px] bg-[#eef3ff] px-4 font-display text-[14px] font-bold text-[#102678]"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex h-[44px] items-center gap-1.5 rounded-[12px] bg-[#246bfd] px-5 font-display text-[14px] font-extrabold text-white hover:bg-[#1959df]"
              >
                <span>Lanjut Susun Soal →</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Tambah Kelas Baru */}
      {createClassOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#091846]/60 p-4 backdrop-blur-md"
        >
          <form
            onSubmit={handleCreateClass}
            className="w-full max-w-[480px] rounded-[24px] bg-white p-6 shadow-2xl sm:p-7"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[22px] font-extrabold text-[#102678]">
                Buat Kelas Baru
              </h2>
              <button
                type="button"
                onClick={() => setCreateClassOpen(false)}
                className="flex size-9 items-center justify-center rounded-xl bg-[#eef3ff] text-[#102678]"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="home-class-name-input"
                  className="font-display text-[13px] font-bold text-[#102678]"
                >
                  Nama Kelas
                </label>
                <input
                  id="home-class-name-input"
                  type="text"
                  required
                  value={classNameInput}
                  onChange={(e) => setClassNameInput(e.target.value)}
                  placeholder="Contoh: Kelas XI Matematika Peminatan"
                  className="mt-1.5 h-[44px] w-full rounded-[12px] border border-[#d6e2ff] px-3.5 font-display text-[14px] text-[#102678] focus:border-[#246bfd] focus:outline-none"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="home-class-subject-input"
                    className="font-display text-[13px] font-bold text-[#102678]"
                  >
                    Mata Pelajaran
                  </label>
                  <input
                    id="home-class-subject-input"
                    type="text"
                    required
                    value={classSubjectInput}
                    onChange={(e) => setClassSubjectInput(e.target.value)}
                    placeholder="Contoh: Matematika"
                    className="mt-1.5 h-[44px] w-full rounded-[12px] border border-[#d6e2ff] px-3.5 font-display text-[14px] text-[#102678] focus:border-[#246bfd] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="home-class-school-input"
                    className="font-display text-[13px] font-bold text-[#102678]"
                  >
                    Nama Sekolah
                  </label>
                  <input
                    id="home-class-school-input"
                    type="text"
                    value={classSchoolInput}
                    onChange={(e) => setClassSchoolInput(e.target.value)}
                    className="mt-1.5 h-[44px] w-full rounded-[12px] border border-[#d6e2ff] px-3.5 font-display text-[14px] text-[#102678] focus:border-[#246bfd] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setCreateClassOpen(false)}
                className="h-[44px] rounded-[12px] bg-[#eef3ff] px-5 font-display text-[14px] font-bold text-[#102678]"
              >
                Batal
              </button>
              <button
                type="submit"
                className="h-[44px] rounded-[12px] bg-[#246bfd] px-6 font-display text-[14px] font-extrabold text-white hover:bg-[#1959df]"
              >
                Buat Kelas &amp; Kode
              </button>
            </div>
          </form>
        </div>
      )}
      {/* Modal Bagikan Kode & QR Code */}
      <ShareCodeQrModal target={shareTarget} onClose={() => setShareTarget(null)} />
    </TeacherLayout>
  )
}

