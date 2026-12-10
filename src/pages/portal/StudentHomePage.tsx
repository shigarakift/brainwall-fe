import { useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  Bookmark,
  CheckCircle2,
  Clock,
  FlaskConical,
  Gamepad2,
  Globe,
  GraduationCap,
  KeyRound,
  Languages,
  Laptop,
  LayoutGrid,
  Play,
  Search,
  Trophy,
  Users,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import promoCrownGameImg from '@/assets/portal/promo-crown-game.png'
import openClassBadgeSvg from '@/assets/student/open-class-badge.svg'
import modePuzzleSvg from '@/assets/teacher/mode-puzzle.svg'
import modeQuizSvg from '@/assets/teacher/mode-quiz.svg'
import modeSpinnerSvg from '@/assets/teacher/mode-spinner.svg'
import modeStopwatchSvg from '@/assets/teacher/mode-stopwatch.svg'
import modeTrophySvg from '@/assets/teacher/mode-trophy.svg'
import { StudentPortalLayout } from '@/components/portal/StudentPortalLayout'
import { useAppData, type QuizModeRoute } from '@/context/AppDataContext'
import { usePreview } from '@/context/PreviewContext'

const MODE_PLAY_PATHS: Record<QuizModeRoute, string> = {
  'pilihan-ganda': '/play/quiz',
  'benar-salah': '/play/true-false',
  'isian-singkat': '/play/short-answer',
  'cocokkan-pasangan': '/play/matching',
  'susun-kata': '/play/word-order',
  'cari-kata': '/play/word-search',
  'puzzle-gambar': '/play/puzzle-modal',
}

const MODE_ILLUSTRATIONS: Record<QuizModeRoute, string> = {
  'pilihan-ganda': modeQuizSvg,
  'benar-salah': modeTrophySvg,
  'isian-singkat': modeStopwatchSvg,
  'cocokkan-pasangan': modePuzzleSvg,
  'susun-kata': modeSpinnerSvg,
  'cari-kata': modeQuizSvg,
  'puzzle-gambar': modePuzzleSvg,
}

function getSubjectIcon(subject: string): { icon: LucideIcon; bg: string } {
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

const SEVEN_GAME_MODES: {
  id: QuizModeRoute
  label: string
  to: string
  img: string
}[] = [
  { id: 'pilihan-ganda', label: 'Pilihan Ganda', to: '/play/quiz', img: modeQuizSvg },
  { id: 'benar-salah', label: 'Benar / Salah', to: '/play/true-false', img: modeTrophySvg },
  { id: 'isian-singkat', label: 'Isian Singkat', to: '/play/short-answer', img: modeStopwatchSvg },
  { id: 'cocokkan-pasangan', label: 'Pasangan', to: '/play/matching', img: modePuzzleSvg },
  { id: 'susun-kata', label: 'Susun Kata', to: '/play/word-order', img: modeSpinnerSvg },
  { id: 'cari-kata', label: 'Cari Kata', to: '/play/word-search', img: modeQuizSvg },
  { id: 'puzzle-gambar', label: 'Puzzle Gambar', to: '/play/puzzle-modal', img: modePuzzleSvg },
]

export function StudentHomePage() {
  const navigate = useNavigate()
  const { user, openMascotDialog, showToast } = usePreview()
  const { materials, quizzes, classes, readingProgress, joinByCode, studentXp, levelInfo } = useAppData()

  const firstName = (user?.name || 'Nadia Azzahra').split(' ')[0]
  const [joinCode, setJoinCode] = useState('')
  const [materialQuery, setMaterialQuery] = useState('')
  const [materialFilter, setMaterialFilter] = useState<'semua' | 'belum' | 'selesai'>('semua')
  const [quizFilter, setQuizFilter] = useState<'semua' | 'game' | 'class'>('semua')
  const [quizQuery, setQuizQuery] = useState('')

  const publishedMaterials = useMemo(
    () => materials.filter((m) => m.status === 'Terbit'),
    [materials],
  )
  const joinedClasses = useMemo(() => classes.filter((c) => c.joined), [classes])

  const totalSections = publishedMaterials.reduce((acc, m) => acc + m.sections.length, 0)
  const studiedSectionsCount = publishedMaterials.reduce((acc, m) => {
    const studied = readingProgress[m.id]?.studiedSectionIds.length ?? 0
    return acc + studied
  }, 0)

  const filteredMaterials = useMemo(() => {
    const q = materialQuery.trim().toLowerCase()
    return publishedMaterials.filter((mat) => {
      const studiedCount = readingProgress[mat.id]?.studiedSectionIds.length ?? 0
      const total = Math.max(1, mat.sections.length)
      const isDone = studiedCount >= total
      if (materialFilter === 'selesai' && !isDone) return false
      if (materialFilter === 'belum' && isDone) return false
      if (!q) return true
      return (
        mat.title.toLowerCase().includes(q) ||
        mat.subject.toLowerCase().includes(q) ||
        mat.description.toLowerCase().includes(q)
      )
    })
  }, [publishedMaterials, readingProgress, materialFilter, materialQuery])

  const filteredQuizzes = useMemo(() => {
    const q = quizQuery.trim().toLowerCase()
    return quizzes.filter((item) => {
      if (quizFilter !== 'semua' && item.category !== quizFilter) return false
      if (!q) return true
      return (
        item.title.toLowerCase().includes(q) ||
        item.modeLabel.toLowerCase().includes(q) ||
        item.className.toLowerCase().includes(q)
      )
    })
  }, [quizzes, quizFilter, quizQuery])

  const handleJoinClass = (e: FormEvent) => {
    e.preventDefault()
    const clean = joinCode.trim().toUpperCase()
    if (!clean) {
      showToast('Masukkan kode kelas (mis. IPA09B) atau kode game (mis. B7K3F9)')
      return
    }
    const res = joinByCode(clean)
    if (!res) {
      showToast(`Kode "${clean}" tidak ditemukan. Cek kembali kode dari gurumu.`)
      return
    }
    setJoinCode('')
    if (res.kind === 'quiz') {
      openMascotDialog(
        {
          id: 'success',
          title: 'Game Quiz Ditemukan!',
          message: `Kamu siap memainkan "${res.quiz.title}" (${res.quiz.modeLabel} • ${res.quiz.questionCount} soal).`,
          primaryLabel: 'Main Sekarang',
          tone: 'mint',
        },
        () => navigate(res.playPath),
      )
      return
    }
    openMascotDialog({
      id: 'success',
      title: res.alreadyJoined ? 'Sudah Bergabung di Kelas' : 'Berhasil Gabung Kelas!',
      message: res.alreadyJoined
        ? `Kamu sudah terdaftar di kelas "${res.joinedClass.name}".`
        : `Kamu berhasil bergabung ke kelas "${res.joinedClass.name}". Materi & kuis kelas sudah terbuka!`,
      primaryLabel: 'Oke, Siap Belajar',
      tone: 'mint',
    })
  }

  return (
    <StudentPortalLayout
      breadcrumb="Beranda Murid"
      heroTitle={`Halo, ${firstName}! Siap belajar &`}
      heroHighlight="menang?"
      heroSubtitle="Baca materi yang disiapkan gurumu, lalu mainkan Game Quiz untuk mengumpulkan poin XP!"
    >
      {/* Quick Stats Row (crisp solid white icons inside colored rounded boxes) */}
      <section data-reveal className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex h-[109px] items-center gap-4 rounded-[22px] border border-white/80 bg-white/95 px-5 shadow-[0_8px_22px_rgba(17,24,95,0.05)] transition-transform hover:-translate-y-0.5">
          <span className="flex size-[64px] shrink-0 items-center justify-center rounded-[18px] bg-[#246bfd] text-white shadow-[0_6px_14px_rgba(36,107,253,0.22)]">
            <BookOpen className="size-7" strokeWidth={2.3} />
          </span>
          <div className="min-w-0">
            <p className="truncate font-display text-[13px] font-semibold text-[#35509d]">
              Materi Dipelajari
            </p>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="whitespace-nowrap font-display text-[24px] font-extrabold leading-none tracking-tight text-[#080c55]">
                {studiedSectionsCount}/{totalSections || 1}
              </span>
              <span className="font-display text-[11px] font-bold text-[#08ae80]">
                Sub-bab
              </span>
            </div>
          </div>
        </div>

        <div className="flex h-[109px] items-center gap-4 rounded-[22px] border border-white/80 bg-white/95 px-5 shadow-[0_8px_22px_rgba(17,24,95,0.05)] transition-transform hover:-translate-y-0.5">
          <span className="flex size-[64px] shrink-0 items-center justify-center rounded-[18px] bg-[#8b5cf6] text-white shadow-[0_6px_14px_rgba(139,92,246,0.22)]">
            <Gamepad2 className="size-7" strokeWidth={2.3} />
          </span>
          <div className="min-w-0">
            <p className="truncate font-display text-[13px] font-semibold text-[#35509d]">
              Game Quiz Aktif
            </p>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="whitespace-nowrap font-display text-[24px] font-extrabold leading-none tracking-tight text-[#080c55]">
                {quizzes.length}
              </span>
              <span className="font-display text-[11px] font-bold text-[#6d28d9]">
                Siap Main
              </span>
            </div>
          </div>
        </div>

        <div className="flex h-[109px] items-center gap-4 rounded-[22px] border border-white/80 bg-white/95 px-5 shadow-[0_8px_22px_rgba(17,24,95,0.05)] transition-transform hover:-translate-y-0.5">
          <span className="flex size-[64px] shrink-0 items-center justify-center rounded-[18px] bg-[#10b981] text-white shadow-[0_6px_14px_rgba(16,185,129,0.22)]">
            <Trophy className="size-7" strokeWidth={2.3} />
          </span>
          <div className="min-w-0">
            <p className="truncate font-display text-[13px] font-semibold text-[#35509d]">
              Total Poin XP
            </p>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="whitespace-nowrap font-display text-[24px] font-extrabold leading-none tracking-tight text-[#080c55]">
                {studentXp.toLocaleString('id-ID')} XP
              </span>
              <span className="font-display text-[11px] font-bold text-[#08ae80]">
                Lv. {levelInfo.level}
              </span>
            </div>
          </div>
        </div>

        <div className="flex h-[109px] items-center gap-4 rounded-[22px] border border-white/80 bg-white/95 px-5 shadow-[0_8px_22px_rgba(17,24,95,0.05)] transition-transform hover:-translate-y-0.5">
          <span className="flex size-[64px] shrink-0 items-center justify-center rounded-[18px] bg-[#f59e0b] text-white shadow-[0_6px_14px_rgba(245,158,11,0.22)]">
            <Users className="size-7" strokeWidth={2.3} />
          </span>
          <div className="min-w-0">
            <p className="truncate font-display text-[13px] font-semibold text-[#35509d]">
              Kelas Diikuti
            </p>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="whitespace-nowrap font-display text-[24px] font-extrabold leading-none tracking-tight text-[#080c55]">
                {joinedClasses.length} Kelas
              </span>
              <Link
                to="/portal/classes"
                className="font-display text-[11px] font-bold text-[#246bfd] hover:underline"
              >
                Lihat →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Join Class Code + Quick Game Session Challenge Strip */}
      <section data-reveal data-reveal-delay="1" className="mt-5 grid items-stretch gap-4 lg:grid-cols-[1.25fr_1fr]">
        <form
          onSubmit={handleJoinClass}
          className="relative flex flex-col justify-between gap-4 overflow-hidden rounded-[22px] border border-[#246bfd] bg-gradient-to-br from-[#246bfd] to-[#1746b8] p-5 text-white shadow-[0_10px_24px_rgba(36,107,253,0.22)] sm:flex-row sm:items-center"
        >
          <img
            src={openClassBadgeSvg}
            alt=""
            aria-hidden="true"
            className="pointer-events-none -right-4 -top-4 absolute h-24 w-auto opacity-20"
          />
          <div className="relative z-10 min-w-0">
            <div className="inline-flex items-center gap-1.5 rounded-[10px] bg-white/15 px-3 py-1 font-display text-[11px] font-bold uppercase tracking-wider text-white">
              <KeyRound className="size-3.5" />
              <span>Gabung Kelas / Sesi Live</span>
            </div>
            <h2 className="mt-2 font-display text-[18px] font-extrabold">
              Punya kode kelas atau kode game dari gurumu?
            </h2>
            <p className="mt-0.5 font-display text-[12.5px] font-medium text-white/85">
              Masukkan kode kelas (mis. <span className="font-bold">IPA09B</span>) untuk gabung kelas, atau kode game (mis.{' '}
              <span className="font-bold">B7K3F9</span>) untuk langsung main kuis.
            </p>
          </div>

          <div className="relative z-10 flex shrink-0 flex-col gap-2 sm:w-[258px]">
            <div className="flex items-center gap-1.5 rounded-[14px] bg-white p-1.5 shadow-sm">
              <input
                type="text"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
                placeholder="Kode kelas / game..."
                className="w-full bg-transparent px-2.5 font-display text-[13px] font-bold uppercase text-[#172977] placeholder:font-medium placeholder:normal-case placeholder:text-[#8a9cb8] outline-none"
              />
              <button
                type="submit"
                className="shrink-0 whitespace-nowrap rounded-[10px] bg-[#246bfd] px-3.5 py-2 font-display text-[12.5px] font-bold text-white transition-colors hover:bg-[#1a56d6]"
              >
                Gabung
              </button>
            </div>
            <Link
              to="/join"
              className="text-right font-display text-[11.5px] font-semibold text-white/90 underline-offset-2 hover:underline"
            >
              Atau gabung lewat halaman Kode Sesi Game →
            </Link>
          </div>
        </form>

        <div className="relative flex items-center justify-between gap-3 overflow-hidden rounded-[22px] border border-[#dce8fc] bg-white p-5 shadow-[0_8px_22px_rgba(17,24,95,0.05)]">
          <div className="relative z-10 flex min-w-0 flex-1 flex-col justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#fff5db] px-2.5 py-1 font-display text-[11px] font-bold text-[#b45309]">
                <Zap className="size-3.5 fill-current" />
                <span>Tantangan Cepat</span>
              </span>
              <h2 className="mt-2 font-display text-[17px] font-extrabold text-[#172977]">
                Langsung main game quiz!
              </h2>
              <p className="mt-1 font-display text-[12px] font-medium text-[#64748b]">
                Latih ketangkasan dengan 7 mode game Brainwall &amp; kumpulkan XP.
              </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                to="/play/quiz"
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-[12px] bg-[#246bfd] px-4 py-2 font-display text-[12.5px] font-bold text-white transition-colors hover:bg-[#1a56d6]"
              >
                <Play className="size-3.5 fill-current" />
                <span>Main Kuis</span>
              </Link>
              <Link
                to="/play/puzzle-modal"
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-[12px] bg-[#eaf2ff] px-4 py-2 font-display text-[12.5px] font-bold text-[#246bfd] transition-colors hover:bg-[#dce9ff]"
              >
                <LayoutGrid className="size-3.5" />
                <span>Puzzle Monas</span>
              </Link>
            </div>
          </div>

          <img
            src={promoCrownGameImg}
            alt="Ilustrasi game Brainwall"
            className="hidden h-[112px] w-auto shrink-0 object-contain drop-shadow-sm sm:block"
          />
        </div>
      </section>

      {/* 7 Mode Game Cepat Strip */}
      <section data-reveal className="mt-5 rounded-[22px] border border-[#dce8fc] bg-white p-5 shadow-[0_8px_22px_rgba(17,24,95,0.05)]">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-[#246bfd] text-white shadow-xs">
              <Gamepad2 className="size-5" strokeWidth={2.3} />
            </span>
            <div className="min-w-0">
              <h2 className="truncate font-display text-[18px] font-extrabold text-[#172977]">
                Pilih Mode Permainan
              </h2>
              <p className="truncate font-display text-[12px] font-medium text-[#64748b]">
                Akses langsung 7 mode tantangan interaktif Brainwall
              </p>
            </div>
          </div>
          <Link
            to="/portal/explore"
            className="inline-flex h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[12px] bg-[#eef4ff] px-4 font-display text-[12.5px] font-bold text-[#246bfd] transition-colors hover:bg-[#dce8ff]"
          >
            <span>Lihat Semua</span>
            <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {SEVEN_GAME_MODES.map((m) => (
            <Link
              key={m.id}
              to={m.to}
              className="group relative flex flex-col items-center justify-center overflow-hidden rounded-[16px] border border-[#e7eefb] bg-[#f8faff] px-3 py-4 text-center transition-all hover:-translate-y-0.5 hover:border-[#246bfd] hover:bg-white hover:shadow-[0_8px_18px_rgba(36,107,253,0.12)]"
            >
              <img
                src={m.img}
                alt={m.label}
                className="size-[52px] object-contain transition-transform duration-200 group-hover:scale-105"
              />
              <p className="mt-2.5 font-display text-[13.5px] font-bold leading-snug text-[#172977] group-hover:text-[#246bfd]">
                {m.label}
              </p>
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-1/2 h-[3.5px] w-10 -translate-x-1/2 rounded-t-[6px] bg-[#246bfd] opacity-0 transition-opacity group-hover:opacity-100"
              />
            </Link>
          ))}
        </div>
      </section>

      {/* Main 2 Columns: Materi Belajar & Game Quiz Tugas */}
      <section className="mt-5 grid grid-cols-1 items-start gap-5 xl:grid-cols-2">
        {/* Materi Belajar */}
        <div data-reveal className="min-w-0 rounded-[20px] border border-[#dce8fc] bg-white p-4 shadow-[0_8px_22px_rgba(23,41,119,0.05)] sm:rounded-[24px] sm:p-6">
          <div className="flex items-start justify-between gap-2.5 sm:gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-[12px] bg-[#246bfd] text-white shadow-xs">
                <BookOpen className="size-5" strokeWidth={2.3} />
              </span>
              <div className="min-w-0">
                <h2 className="truncate font-display text-[18px] font-extrabold text-[#172977]">
                  Materi Belajar
                </h2>
                <p className="font-display text-[12px] font-medium text-[#64748b]">
                  Baca rangkuman materi dari gurumu sebelum mengerjakan quiz
                </p>
              </div>
            </div>
            <Link
              to="/classes"
              className="inline-flex h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[12px] bg-[#eef4ff] px-3.5 font-display text-[12.5px] font-bold text-[#246bfd] transition-colors hover:bg-[#dce8ff]"
            >
              <span>Lihat Semua</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <label className="relative min-w-[180px] flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#64748b]" />
              <input
                type="search"
                value={materialQuery}
                onChange={(e) => setMaterialQuery(e.target.value)}
                placeholder="Cari judul modul atau mapel..."
                className="h-[40px] w-full rounded-[16px] border border-[#dce8fc] bg-[#f8fbff] pl-10 pr-3 font-display text-[12.5px] font-medium text-[#172977] placeholder:text-[#8a9cb8] outline-none focus:border-[#246bfd] focus:bg-white"
              />
            </label>
            <div className="flex shrink-0 items-center gap-1 rounded-[16px] bg-[#f1f5ff] p-1">
              {(
                [
                  { id: 'semua', label: 'Semua' },
                  { id: 'belum', label: 'Belum' },
                  { id: 'selesai', label: 'Selesai' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMaterialFilter(tab.id)}
                  className={`rounded-[12px] px-3 py-1.5 font-display text-[12px] font-bold transition-colors ${
                    materialFilter === tab.id
                      ? 'bg-[#246bfd] text-white shadow-2xs'
                      : 'text-[#475569] hover:text-[#172977]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 max-h-[520px] space-y-3 overflow-y-auto pr-1.5">
            {filteredMaterials.map((mat) => {
              const studiedCount = readingProgress[mat.id]?.studiedSectionIds.length ?? 0
              const total = Math.max(1, mat.sections.length)
              const pct = Math.min(100, Math.round((studiedCount / total) * 100))
              const visual = getSubjectIcon(mat.subject)
              const SubjectIcon = visual.icon

              return (
                <article
                  key={mat.id}
                  className="group rounded-[16px] border border-[#e7eefb] bg-[#f8fbff] p-4 transition-all hover:border-[#246bfd]/50 hover:bg-white hover:shadow-xs"
                >
                  <div className="flex items-start gap-3.5">
                    <span
                      className={`flex size-12 shrink-0 items-center justify-center rounded-[14px] text-white shadow-2xs ${visual.bg}`}
                    >
                      <SubjectIcon className="size-6" strokeWidth={2.2} />
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-[10px] bg-[#eaf2ff] px-2.5 py-0.5 font-display text-[10.5px] font-bold text-[#246bfd]">
                              {mat.babLabel} • {mat.subject}
                            </span>
                            <span className="inline-flex items-center gap-1 font-display text-[11px] font-semibold text-[#64748b]">
                              <Clock className="size-3.5" />
                              {mat.estimatedMinutes} mnt
                            </span>
                          </div>
                          <h3 className="mt-1.5 font-display text-[15.5px] font-bold text-[#172977] sm:text-[16px]">
                            {mat.title}
                          </h3>
                          <p className="mt-0.5 line-clamp-2 font-display text-[12px] font-medium text-[#64748b]">
                            {mat.description}
                          </p>
                        </div>

                        <Link
                          to={`/classes/${mat.classId}/materi/${mat.id}`}
                          className="inline-flex h-[36px] shrink-0 items-center justify-center gap-1.5 self-start whitespace-nowrap rounded-[12px] bg-[#246bfd] px-3.5 font-display text-[12.5px] font-bold text-white transition-colors hover:bg-[#1a56d6] sm:h-[38px]"
                        >
                          <span>{studiedCount > 0 ? 'Lanjutkan' : 'Baca'}</span>
                          <ArrowRight className="size-3.5" />
                        </Link>
                      </div>

                      <div className="mt-3 flex items-center gap-3">
                        <div className="h-2 flex-1 overflow-hidden rounded-[8px] bg-[#e2ecfc]">
                          <div
                            className="h-full rounded-[8px] bg-[#246bfd] transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="inline-flex items-center gap-1 font-display text-[11px] font-bold text-[#172977]">
                          {pct === 100 && <CheckCircle2 className="size-3.5 text-[#148a52]" />}
                          {studiedCount}/{total} Sub-materi
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              )
            })}

            {filteredMaterials.length === 0 && (
              <div className="rounded-[16px] border border-dashed border-[#cddcff] bg-[#f8fbff] p-5 text-center">
                <p className="font-display text-[13px] font-bold text-[#172977]">
                  Tidak ada modul materi yang cocok.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setMaterialQuery('')
                    setMaterialFilter('semua')
                  }}
                  className="mt-2 rounded-[12px] bg-[#eaf2ff] px-4 py-1.5 font-display text-[12px] font-bold text-[#246bfd]"
                >
                  Tampilkan Semua
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Game Quiz & Tugas */}
        <div data-reveal className="min-w-0 rounded-[20px] border border-[#dce8fc] bg-white p-4 shadow-[0_8px_22px_rgba(23,41,119,0.05)] sm:rounded-[24px] sm:p-6">
          <div className="flex items-start justify-between gap-2.5 sm:gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-[12px] bg-[#246bfd] text-white shadow-xs">
                <Zap className="size-5 fill-current" />
              </span>
              <div className="min-w-0">
                <h2 className="truncate font-display text-[18px] font-extrabold text-[#172977]">
                  Game Quiz &amp; Tugas
                </h2>
                <p className="font-display text-[12px] font-medium text-[#64748b]">
                  Kerjakan kuis kelas dari gurumu atau latihan lewat mode permainan
                </p>
              </div>
            </div>
            <Link
              to="/portal/activities"
              className="inline-flex h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[12px] bg-[#eef4ff] px-3.5 font-display text-[12.5px] font-bold text-[#246bfd] transition-colors hover:bg-[#dce8ff]"
            >
              <span>Aktivitas Saya</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <div className="relative min-w-[180px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#64748b]" />
              <input
                type="search"
                value={quizQuery}
                onChange={(e) => setQuizQuery(e.target.value)}
                placeholder="Cari nama kuis atau mode..."
                className="h-[38px] w-full rounded-[16px] border border-[#dce8fc] bg-[#f8fbff] pl-9 pr-3 font-display text-[12.5px] font-medium text-[#172977] placeholder:text-[#64748b] focus:border-[#246bfd] focus:bg-white focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-1 rounded-[16px] bg-[#f1f5ff] p-1">
              {(
                [
                  { id: 'semua', label: 'Semua' },
                  { id: 'game', label: 'Mode Game' },
                  { id: 'class', label: 'Kuis Kelas' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setQuizFilter(tab.id)}
                  className={`whitespace-nowrap rounded-[12px] px-3 py-1.5 font-display text-[11.5px] font-bold transition-colors ${
                    quizFilter === tab.id ? 'bg-[#246bfd] text-white' : 'text-[#526580] hover:text-[#246bfd]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {filteredQuizzes.slice(0, 6).map((quiz) => {
              const modeSvg = MODE_ILLUSTRATIONS[quiz.modeId] ?? modeQuizSvg
              return (
                <article
                  key={quiz.id}
                  className="group flex min-w-0 flex-col justify-between rounded-[18px] border border-[#e7eefb] bg-[#f8faff] p-4 transition-all hover:border-[#246bfd]/60 hover:bg-white hover:shadow-sm"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="line-clamp-2 font-display text-[19px] font-extrabold leading-tight text-[#172977]">
                        {quiz.title}
                      </h3>
                      <p className="mt-1.5 font-display text-[14px] font-semibold text-[#64748b]">
                        {quiz.questionCount} soal • {quiz.durationMinutes} mnt
                      </p>
                      <p className="mt-1 truncate font-display text-[12.5px] font-medium text-[#526580]">
                        {quiz.className}
                      </p>
                    </div>

                    <img
                      src={modeSvg}
                      alt={quiz.modeLabel}
                      className="size-[72px] shrink-0 object-contain transition-transform duration-200 group-hover:scale-105"
                    />
                  </div>

                  <div className="mt-4">
                    <Link
                      to={
                        quiz.category === 'class'
                          ? `/classes/${quiz.classId}/kuis/${quiz.id}`
                          : (MODE_PLAY_PATHS[quiz.modeId] ?? '/play/quiz')
                      }
                      className="inline-flex h-[42px] w-full items-center justify-center gap-2 rounded-[12px] bg-[#246bfd] font-display text-[13.5px] font-bold text-white shadow-xs transition-colors hover:bg-[#1a56d6]"
                    >
                      <Play className="size-4 fill-current" />
                      <span>Mulai Game</span>
                    </Link>
                  </div>
                </article>
              )
            })}
            {filteredQuizzes.length === 0 && (
              <div className="col-span-full rounded-[16px] border border-dashed border-[#d7e5fc] bg-[#f8fbff] p-6 text-center">
                <p className="font-display text-[13.5px] font-bold text-[#526580]">
                  Tidak ada Game Quiz yang cocok dengan filter pencarian.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuizQuery('')
                    setQuizFilter('semua')
                  }}
                  className="mt-2 font-display text-[12.5px] font-bold text-[#246bfd] hover:underline"
                >
                  Reset filter kuis
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Active Classes Overview */}
      <section data-reveal className="mt-5 rounded-[24px] border border-[#dce8fc] bg-white p-6 shadow-[0_8px_22px_rgba(23,41,119,0.05)]">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex size-10 items-center justify-center rounded-[12px] bg-[#246bfd] text-white shadow-xs">
              <GraduationCap className="size-5" strokeWidth={2.2} />
            </span>
            <h2 className="font-display text-[17px] font-extrabold text-[#172977]">
              Kelas Aktif Saya ({joinedClasses.length})
            </h2>
          </div>
          <Link
            to="/portal/classes"
            className="inline-flex h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[12px] bg-[#eef4ff] px-3.5 font-display text-[12.5px] font-bold text-[#246bfd] transition-colors hover:bg-[#dce8ff]"
          >
            <span>Kelola Kelas</span>
            <ArrowRight className="size-3.5" />
          </Link>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {joinedClasses.map((cls) => {
            const visual = getSubjectIcon(cls.subject)
            const SubjectIcon = visual.icon
            return (
              <Link
                key={cls.id}
                to={`/classes/${cls.id}`}
                className="group flex items-center justify-between gap-3 rounded-[16px] border border-[#e7eefb] bg-[#f8fbff] p-4 transition-all hover:border-[#246bfd]/50 hover:bg-white hover:shadow-xs"
              >
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-display text-[16px] font-extrabold text-[#172977]">
                    {cls.name}
                  </h3>
                  <p className="mt-1 truncate font-display text-[12.5px] font-semibold text-[#64748b]">
                    {cls.teacher} • {cls.studentCount} siswa
                  </p>
                  <p className="mt-1 font-display text-[11.5px] font-bold text-[#246bfd]">
                    Kode: {cls.inviteCode}
                  </p>
                </div>

                <span
                  className={`flex size-12 shrink-0 items-center justify-center rounded-[14px] text-white shadow-2xs ${visual.bg}`}
                >
                  <SubjectIcon className="size-6 transition-transform group-hover:scale-105" strokeWidth={2.2} />
                </span>
              </Link>
            )
          })}
        </div>
      </section>
    </StudentPortalLayout>
  )
}
