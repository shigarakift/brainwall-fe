import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  FlaskConical,
  Gamepad2,
  Globe2,
  Grid2x2,
  HelpCircle,
  KeyRound,
  Laptop,
  LayoutGrid,
  List,
  ListChecks,
  Palette,
  PenLine,
  Play,
  Puzzle,
  Search,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Type,
  type LucideIcon,
} from 'lucide-react'
import promoCrownGameImg from '@/assets/portal/promo-crown-game.png'
import { StudentPortalLayout } from '@/components/portal/StudentPortalLayout'
import {
  MaterialIllustration,
  QuizIllustration,
} from '@/components/student/StudentIllustrations'
import {
  MODE_DISPLAY_LABELS,
  QUIZ_MODE_PLAY_ROUTES,
  useAppData,
  type QuizModeRoute,
} from '@/context/AppDataContext'

interface PortalActivitiesPageProps {
  mode: 'my' | 'explore'
}

interface BrainwallGameModeMeta {
  id: QuizModeRoute
  name: string
  desc: string
  bg: string
  icon: LucideIcon
}

const BRAINWALL_GAME_MODES: BrainwallGameModeMeta[] = [
  {
    id: 'pilihan-ganda',
    name: 'Pilihan Ganda',
    desc: 'Pilih 1 jawaban paling tepat',
    bg: '#246bfd',
    icon: ListChecks,
  },
  {
    id: 'benar-salah',
    name: 'Benar atau Salah',
    desc: 'Tentukan pernyataan tepat',
    bg: '#0ea5e9',
    icon: CheckCircle2,
  },
  {
    id: 'isian-singkat',
    name: 'Isian Singkat',
    desc: 'Ketik jawaban singkat cepat',
    bg: '#f59e0b',
    icon: PenLine,
  },
  {
    id: 'cocokkan-pasangan',
    name: 'Cocokkan Pasangan',
    desc: 'Hubungkan kartu yang cocok',
    bg: '#10b981',
    icon: Shuffle,
  },
  {
    id: 'susun-kata',
    name: 'Susun Kata',
    desc: 'Rangkai kata secara tepat',
    bg: '#8b5cf6',
    icon: Type,
  },
  {
    id: 'cari-kata',
    name: 'Cari Kata',
    desc: 'Temukan istilah tersembunyi',
    bg: '#ef4444',
    icon: Grid2x2,
  },
  {
    id: 'puzzle-gambar',
    name: 'Puzzle Gambar',
    desc: 'Jawab soal, buka potongan',
    bg: '#246bfd',
    icon: Puzzle,
  },
]

const EXPLORE_PILL_TABS = [
  'Semua Aktivitas',
  'Materi Belajar',
  'Game Quiz',
  'Kuis Kelas',
  'Mode Permainan',
] as const

interface UnifiedActivityItem {
  id: string
  kind: 'Materi' | 'Kuis'
  quizCategory?: 'game' | 'class'
  modeId?: QuizModeRoute
  modeLabel?: string
  gameCode?: string
  title: string
  description: string
  className: string
  subject: string
  metaText: string
  durationText: string
  progressPercent: number
  completed: boolean
  ctaLabel: string
  targetPath: string
}

function getSubjectVisual(subject: string): { icon: LucideIcon; bg: string; badgeBg: string; badgeText: string } {
  const lower = subject.toLowerCase()
  if (lower.includes('informatika') || lower.includes('tek')) {
    return { icon: Laptop, bg: '#246bfd', badgeBg: '#eaf2ff', badgeText: '#246bfd' }
  }
  if (lower.includes('ipa')) {
    return { icon: FlaskConical, bg: '#0ea5e9', badgeBg: '#e6f6fe', badgeText: '#0284c7' }
  }
  if (lower.includes('ips') || lower.includes('sejarah')) {
    return { icon: Globe2, bg: '#10b981', badgeBg: '#e6f9f1', badgeText: '#059669' }
  }
  if (lower.includes('seni')) {
    return { icon: Palette, bg: '#f59e0b', badgeBg: '#fff5dc', badgeText: '#d97706' }
  }
  return { icon: BookOpen, bg: '#7c5dfa', badgeBg: '#f0ecff', badgeText: '#6150aa' }
}

export function PortalActivitiesPage({ mode }: PortalActivitiesPageProps) {
  const navigate = useNavigate()
  const { materials, quizzes, classes, readingProgress } = useAppData()

  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<'Semua Aktivitas' | 'Materi Belajar' | 'Game Quiz'>('Semua Aktivitas')
  const [classFilter, setClassFilter] = useState('Semua Kelas')
  const [subjectFilter, setSubjectFilter] = useState('Semua Mapel')
  const [gameModeFilter, setGameModeFilter] = useState<'all' | QuizModeRoute>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all')
  const [sortOrder, setSortOrder] = useState<'default' | 'alpha' | 'progress'>('default')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [exploreTab, setExploreTab] = useState<(typeof EXPLORE_PILL_TABS)[number]>('Semua Aktivitas')

  const allActivities: UnifiedActivityItem[] = useMemo(() => {
    const matItems: UnifiedActivityItem[] = materials
      .filter((m) => m.status === 'Terbit')
      .map((m) => {
        const studied = readingProgress[m.id]?.studiedSectionIds.length ?? 0
        const total = Math.max(1, m.sections.length)
        const pct = Math.min(100, Math.round((studied / total) * 100))
        return {
          id: `mat-${m.id}`,
          kind: 'Materi',
          title: m.title,
          description: m.description,
          className: m.className,
          subject: m.subject,
          metaText: `${studied} dari ${total} sub-materi dibaca`,
          durationText: `${m.estimatedMinutes} menit`,
          progressPercent: pct,
          completed: pct >= 100,
          ctaLabel: pct >= 100 ? 'Baca ulang materi' : studied > 0 ? 'Lanjut belajar' : 'Baca materi',
          targetPath: `/classes/${m.classId}/materi/${m.id}`,
        }
      })

    const quizItems: UnifiedActivityItem[] = quizzes.map((q, idx) => {
      const progressPercent = q.category === 'class' ? (idx % 2 === 0 ? 45 : 70) : 0
      return {
        id: `quiz-${q.id}`,
        kind: 'Kuis',
        quizCategory: q.category,
        modeId: q.modeId,
        modeLabel: MODE_DISPLAY_LABELS[q.modeId],
        gameCode: q.gameCode,
        title: q.title,
        description:
          q.category === 'class'
            ? `${q.statusText} • ${q.className}`
            : `Latihan interaktif mode ${MODE_DISPLAY_LABELS[q.modeId]} bersama Brainwall.`,
        className: q.className,
        subject: q.subject,
        metaText: `${q.questionCount} soal • Kode ${q.gameCode}`,
        durationText: `${q.durationMinutes} menit`,
        progressPercent,
        completed: false,
        ctaLabel: 'Mulai Game Quiz',
        targetPath:
          q.category === 'class'
            ? `/classes/${q.classId}/kuis/${q.id}`
            : QUIZ_MODE_PLAY_ROUTES[q.modeId] ?? '/play/quiz',
      }
    })

    return [...quizItems, ...matItems]
  }, [materials, quizzes, readingProgress])

  const classOptions = useMemo(
    () => ['Semua Kelas', ...Array.from(new Set(classes.map((c) => c.name)))],
    [classes],
  )

  const subjectCategories = useMemo(() => {
    const unique = Array.from(new Set(allActivities.map((item) => item.subject)))
    return unique.map((subject) => ({
      subject,
      ...getSubjectVisual(subject),
    }))
  }, [allActivities])

  const recommendations = useMemo(() => {
    const picks = allActivities.slice(0, 4)
    return picks.map((item) => {
      const visual = getSubjectVisual(item.subject)
      return {
        id: item.id,
        title: item.title,
        meta: `${item.modeLabel || item.kind} • ${item.durationText}`,
        icon: item.kind === 'Materi' ? BookOpen : Gamepad2,
        bg: visual.bg,
        targetPath: item.targetPath,
      }
    })
  }, [allActivities])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const base = allActivities.filter((item) => {
      if (mode === 'my') {
        if (typeFilter === 'Materi Belajar' && item.kind !== 'Materi') return false
        if (typeFilter === 'Game Quiz' && item.kind !== 'Kuis') return false
      } else {
        if (exploreTab === 'Materi Belajar' && item.kind !== 'Materi') return false
        if (exploreTab === 'Game Quiz' && item.kind !== 'Kuis') return false
        if (exploreTab === 'Kuis Kelas' && item.quizCategory !== 'class') return false
        if (exploreTab === 'Mode Permainan' && item.quizCategory !== 'game') return false
      }

      if (classFilter !== 'Semua Kelas' && item.className !== classFilter) return false
      if (subjectFilter !== 'Semua Mapel' && item.subject !== subjectFilter) return false
      if (gameModeFilter !== 'all' && item.modeId !== gameModeFilter) return false
      if (statusFilter === 'pending' && item.completed) return false
      if (statusFilter === 'completed' && !item.completed) return false

      if (q) {
        const hay = `${item.title} ${item.subject} ${item.className} ${item.modeLabel ?? ''} ${item.gameCode ?? ''}`.toLowerCase()
        if (!hay.includes(q)) return false
      }

      return true
    })

    if (sortOrder === 'alpha') {
      return [...base].sort((a, b) => a.title.localeCompare(b.title))
    }
    if (sortOrder === 'progress') {
      return [...base].sort((a, b) => b.progressPercent - a.progressPercent)
    }
    return base
  }, [
    allActivities,
    classFilter,
    exploreTab,
    gameModeFilter,
    mode,
    search,
    sortOrder,
    statusFilter,
    subjectFilter,
    typeFilter,
  ])

  const resetAllFilters = () => {
    setSearch('')
    setTypeFilter('Semua Aktivitas')
    setClassFilter('Semua Kelas')
    setSubjectFilter('Semua Mapel')
    setGameModeFilter('all')
    setStatusFilter('all')
    setSortOrder('default')
    setExploreTab('Semua Aktivitas')
  }

  return (
    <StudentPortalLayout
      breadcrumb={mode === 'my' ? 'Aktivitas Saya' : 'Jelajahi Aktivitas'}
      heroTitle={mode === 'my' ? 'Aktivitas' : 'Jelajahi'}
      heroHighlight={mode === 'my' ? 'Saya' : 'Aktivitas'}
      heroSubtitle="Pelajari materi dari gurumu dan mainkan seluruh mode Game Quiz Brainwall."
    >
      {mode === 'my' ? (
        <>
          {/* Filter Toolbar */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-[#e3ecff] bg-white/95 p-3.5 shadow-[0_6px_18px_rgba(17,24,95,0.05)]">
            <label className="flex h-[42px] w-full items-center gap-2.5 rounded-[14px] border border-[#dce8fc] bg-[#f8fbff] px-3.5 sm:w-[270px]">
              <Search className="size-4 shrink-0 text-[#506ba6]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari materi, kuis, atau kode game..."
                className="w-full bg-transparent font-display text-[12.5px] font-medium text-[#11185f] placeholder:text-[#71829e] outline-none"
              />
            </label>

            <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-2.5">
              <div className="relative">
                <select
                  aria-label="Filter tipe aktivitas"
                  value={typeFilter}
                  onChange={(e) =>
                    setTypeFilter(
                      e.target.value as 'Semua Aktivitas' | 'Materi Belajar' | 'Game Quiz',
                    )
                  }
                  className="h-[40px] w-full appearance-none truncate rounded-[14px] border border-[#dce8fc] bg-white pl-3 pr-7 font-display text-[12px] font-bold text-[#172977] outline-none focus:border-[#246bfd] sm:w-auto sm:pl-3.5 sm:pr-8 sm:text-[12.5px]"
                >
                  <option value="Semua Aktivitas">Semua Aktivitas</option>
                  <option value="Materi Belajar">Materi Belajar</option>
                  <option value="Game Quiz">Game Quiz</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-[#506ba6]" />
              </div>

              <div className="relative">
                <select
                  aria-label="Filter berdasarkan kelas"
                  value={classFilter}
                  onChange={(e) => setClassFilter(e.target.value)}
                  className="h-[40px] w-full appearance-none truncate rounded-[14px] border border-[#dce8fc] bg-white pl-3 pr-7 font-display text-[12px] font-bold text-[#172977] outline-none focus:border-[#246bfd] sm:w-auto sm:pl-3.5 sm:pr-8 sm:text-[12.5px]"
                >
                  {classOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-[#506ba6]" />
              </div>

              <div className="relative">
                <select
                  aria-label="Filter jenis permainan Brainwall"
                  value={gameModeFilter}
                  onChange={(e) =>
                    setGameModeFilter(e.target.value as 'all' | QuizModeRoute)
                  }
                  className="h-[40px] w-full appearance-none truncate rounded-[14px] border border-[#dce8fc] bg-white pl-3 pr-7 font-display text-[12px] font-bold text-[#172977] outline-none focus:border-[#246bfd] sm:w-auto sm:pl-3.5 sm:pr-8 sm:text-[12.5px]"
                >
                  <option value="all">Semua Jenis Game</option>
                  {BRAINWALL_GAME_MODES.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-[#506ba6]" />
              </div>

              <div className="relative">
                <select
                  aria-label="Filter status penyelesaian"
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as 'all' | 'pending' | 'completed')
                  }
                  className="h-[40px] w-full appearance-none truncate rounded-[14px] border border-[#dce8fc] bg-white pl-3 pr-7 font-display text-[12px] font-bold text-[#172977] outline-none focus:border-[#246bfd] sm:w-auto sm:pl-3.5 sm:pr-8 sm:text-[12.5px]"
                >
                  <option value="all">Semua Status</option>
                  <option value="pending">Belum Selesai</option>
                  <option value="completed">Sudah Selesai</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-[#506ba6]" />
              </div>

              <div className="relative col-span-2 sm:col-span-1">
                <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-[#506ba6]" />
                <select
                  value={sortOrder}
                  onChange={(e) =>
                    setSortOrder(e.target.value as 'default' | 'alpha' | 'progress')
                  }
                  aria-label="Urutkan aktivitas"
                  className="h-[40px] w-full appearance-none rounded-[14px] border border-[#dce8fc] bg-white pl-8 pr-8 font-display text-[12px] font-bold text-[#172977] outline-none focus:border-[#246bfd] sm:w-auto sm:text-[12.5px]"
                >
                  <option value="default">Urutan Default</option>
                  <option value="alpha">Judul A–Z</option>
                  <option value="progress">Progres Tertinggi</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-[#506ba6]" />
              </div>
            </div>
          </div>

          {/* Hero Promo Card + Recommendations */}
          <div className="mb-7 grid gap-5 lg:grid-cols-[minmax(0,1fr)_270px]">
            <div
              className="relative flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-[22px] px-7 py-6 text-white shadow-[0_14px_30px_rgba(22,96,255,0.22)]"
              style={{
                backgroundImage: 'linear-gradient(115deg, #2371ff 0%, #317fff 48%, #68a5ff 100%)',
              }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-12 size-64 rounded-full bg-[#c5e7ff]/15"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-[-70px] right-[180px] size-56 rounded-full bg-[#1261f7]/25"
              />

              <div className="relative z-10 flex max-w-[490px] flex-col items-start">
                <h2 className="font-display text-[25px] font-extrabold leading-[1.18] sm:text-[29px]">
                  Lanjutkan materi &amp; game quiz{' '}
                  <span className="text-[#c5e0ff]">belajarmu!</span>
                </h2>

                <p className="mt-2 font-display text-[13px] font-medium text-white/90">
                  Pelajari modul dari gurumu, kumpulkan poin XP dari 7 mode game Brainwall, atau
                  masukkan kode kelas &amp; kode game.
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => navigate('/portal/explore')}
                    className="inline-flex h-[38px] items-center gap-2 rounded-[12px] bg-white px-4 font-display text-[12.5px] font-bold text-[#1660ff] shadow-xs transition-colors hover:bg-[#eef5ff]"
                  >
                    <ArrowRight className="size-3.5" />
                    <span>Jelajahi Semua Aktivitas</span>
                  </button>
                  <Link
                    to="/join"
                    className="inline-flex h-[38px] items-center gap-2 rounded-[12px] border border-white/40 bg-white/15 px-4 font-display text-[12.5px] font-bold text-white backdrop-blur-xs transition-colors hover:bg-white/25"
                  >
                    <KeyRound className="size-3.5" />
                    <span>Masukkan Kode</span>
                  </Link>
                </div>
              </div>

              <div className="relative z-10 flex items-center gap-2 self-end sm:-mb-6">
                <Sparkles className="mb-20 size-5 text-[#ffd34d]" />
                <img
                  src={promoCrownGameImg}
                  alt="Ilustrasi permainan pembelajaran Brainwall"
                  className="h-[168px] w-auto object-contain drop-shadow-md"
                />
              </div>
            </div>

            <aside className="flex flex-col justify-between rounded-[20px] border border-[#e3ecff] bg-white px-4 py-4 shadow-[0_6px_18px_rgba(17,24,95,0.05)]">
              <div>
                <h3 className="font-display text-[15px] font-extrabold text-[#15284b]">
                  Rekomendasi Untukmu
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {recommendations.map((rec) => {
                    const RecIcon = rec.icon
                    return (
                      <li key={rec.id}>
                        <button
                          type="button"
                          onClick={() => navigate(rec.targetPath)}
                          className="group flex w-full items-center gap-2.5 rounded-[12px] p-1 text-left transition-colors hover:bg-[#f4f8ff]"
                        >
                          <span
                            className="flex size-8 shrink-0 items-center justify-center rounded-[10px] text-white shadow-2xs"
                            style={{ backgroundColor: rec.bg }}
                          >
                            <RecIcon className="size-4" strokeWidth={2.2} />
                          </span>
                          <span className="min-w-0 flex-1 leading-tight">
                            <span className="block truncate font-display text-[12px] font-extrabold text-[#15284b] group-hover:text-[#246bfd]">
                              {rec.title}
                            </span>
                            <span className="block truncate font-display text-[10.5px] font-semibold text-[#6b7d9e]">
                              {rec.meta}
                            </span>
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </div>
              <button
                type="button"
                onClick={resetAllFilters}
                className="mt-3 text-right font-display text-[11px] font-bold text-[#246bfd] hover:underline"
              >
                Tampilkan Semua →
              </button>
            </aside>
          </div>

          {/* Mata Pelajaran Brainwall */}
          <div className="mb-7">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-[18px] font-extrabold text-[#15284b]">
                Mata Pelajaran
              </h2>
              <button
                type="button"
                onClick={() => setSubjectFilter('Semua Mapel')}
                className="font-display text-[12px] font-bold text-[#246bfd] hover:underline"
              >
                Lihat Semua
              </button>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => setSubjectFilter('Semua Mapel')}
                className={`inline-flex h-[42px] items-center gap-2 rounded-[14px] px-4 font-display text-[13px] font-bold shadow-2xs transition-all ${
                  subjectFilter === 'Semua Mapel'
                    ? 'bg-[#246bfd] text-white'
                    : 'border border-[#dce8fc] bg-white text-[#15284b] hover:bg-[#f4f8ff]'
                }`}
              >
                <LayoutGrid className="size-4" />
                <span>Semua Mapel</span>
              </button>
              {subjectCategories.map((cat) => {
                const CatIcon = cat.icon
                const active = subjectFilter === cat.subject
                return (
                  <button
                    key={cat.subject}
                    type="button"
                    onClick={() =>
                      setSubjectFilter((prev) =>
                        prev === cat.subject ? 'Semua Mapel' : cat.subject,
                      )
                    }
                    className={`inline-flex h-[42px] items-center gap-2 rounded-[14px] px-4 font-display text-[13px] font-bold shadow-2xs transition-all ${
                      active
                        ? 'bg-[#246bfd] text-white'
                        : 'border border-[#dce8fc] bg-white text-[#15284b] hover:bg-[#f4f8ff]'
                    }`}
                  >
                    <span
                      className="flex size-6 items-center justify-center rounded-[8px]"
                      style={{
                        backgroundColor: active ? 'rgba(255,255,255,0.2)' : cat.badgeBg,
                        color: active ? '#ffffff' : cat.badgeText,
                      }}
                    >
                      <CatIcon className="size-3.5" strokeWidth={2.3} />
                    </span>
                    <span>{cat.subject}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* 7 Jenis Permainan Brainwall */}
          <div className="mb-7">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-[18px] font-extrabold text-[#15284b]">
                  Jenis Permainan Brainwall (7 Mode)
                </h2>
                <p className="font-display text-[12px] font-medium text-[#5c6e91]">
                  Klik salah satu mode untuk memfilter Game Quiz atau langsung mencobanya.
                </p>
              </div>
              <div className="flex items-center gap-2">
                {gameModeFilter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setGameModeFilter('all')}
                    className="rounded-[10px] bg-[#eaf2ff] px-3 py-1.5 font-display text-[11.5px] font-bold text-[#246bfd] hover:bg-[#dce8ff]"
                  >
                    Reset Mode
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Tampilan kisi"
                  onClick={() => setViewMode('grid')}
                  className={`flex size-9 items-center justify-center rounded-[10px] border shadow-2xs transition-colors ${
                    viewMode === 'grid'
                      ? 'border-[#246bfd] bg-[#246bfd] text-white'
                      : 'border-[#dce8fc] bg-white text-[#506ba6] hover:bg-[#f4f8ff]'
                  }`}
                >
                  <LayoutGrid className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label="Tampilan daftar"
                  onClick={() => setViewMode('list')}
                  className={`flex size-9 items-center justify-center rounded-[10px] border shadow-2xs transition-colors ${
                    viewMode === 'list'
                      ? 'border-[#246bfd] bg-[#246bfd] text-white'
                      : 'border-[#dce8fc] bg-white text-[#506ba6] hover:bg-[#f4f8ff]'
                  }`}
                >
                  <List className="size-4" />
                </button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-7">
              {BRAINWALL_GAME_MODES.map((g) => {
                const ModeIcon = g.icon
                const active = gameModeFilter === g.id
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() =>
                      setGameModeFilter((prev) => (prev === g.id ? 'all' : g.id))
                    }
                    className={`flex items-center gap-3 rounded-[16px] border px-3.5 py-3 text-left shadow-[0_4px_12px_rgba(17,24,95,0.04)] transition-all hover:-translate-y-0.5 ${
                      active
                        ? 'border-[#246bfd] bg-[#f4f8ff] ring-2 ring-[#246bfd]/25'
                        : 'border-[#e6ecfa] bg-white hover:border-[#c9d8fb]'
                    }`}
                  >
                    <span
                      className="flex size-9 shrink-0 items-center justify-center rounded-[11px] text-white shadow-2xs"
                      style={{ backgroundColor: g.bg }}
                    >
                      <ModeIcon className="size-[18px]" strokeWidth={2.2} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-display text-[12.5px] font-extrabold text-[#15284b]">
                        {g.name}
                      </p>
                      <p className="truncate font-display text-[10.5px] font-medium text-[#6c7fa3]">
                        {g.desc}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        </>
      ) : (
        /* Explore Mode Pill Tabs */
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-2.5">
            {EXPLORE_PILL_TABS.map((tab, idx) => {
              const active = exploreTab === tab
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setExploreTab(tab)}
                  className={`h-[40px] whitespace-nowrap rounded-[14px] px-3 font-display text-[13px] font-bold transition-colors sm:h-[42px] sm:px-4 sm:text-[13.5px] ${
                    idx === 0 ? 'col-span-2 sm:col-span-1' : ''
                  } ${
                    active
                      ? 'bg-[#246bfd] text-white shadow-[0_8px_18px_rgba(36,107,253,0.24)]'
                      : 'border border-[#dce8fc] bg-white text-[#506ba6] shadow-2xs hover:bg-[#eaf2ff]'
                  }`}
                >
                  {tab}
                </button>
              )
            })}
          </div>

          <label className="flex h-[42px] w-full items-center gap-2 rounded-[14px] border border-[#dce8fc] bg-white px-3.5 sm:w-[270px]">
            <Search className="size-4 shrink-0 text-[#506ba6]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari aktivitas Brainwall..."
              className="w-full bg-transparent font-display text-[12.5px] font-medium text-[#11185f] placeholder:text-[#71829e] outline-none"
            />
          </label>
        </div>
      )}

      {/* Results Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="font-display text-[14px] font-bold text-[#15285a]">
          Menampilkan {filtered.length} aktivitas
          {gameModeFilter !== 'all' ? ` • Mode ${MODE_DISPLAY_LABELS[gameModeFilter]}` : ''}
        </p>
        {(search ||
          typeFilter !== 'Semua Aktivitas' ||
          classFilter !== 'Semua Kelas' ||
          subjectFilter !== 'Semua Mapel' ||
          gameModeFilter !== 'all' ||
          statusFilter !== 'all') && (
          <button
            type="button"
            onClick={resetAllFilters}
            className="font-display text-[12.5px] font-bold text-[#246bfd] hover:underline"
          >
            Reset semua filter
          </button>
        )}
      </div>

      {/* Activity Cards Grid / List (Matching Public ActivitiesPage Illustrations & Design) */}
      {filtered.length === 0 ? (
        <div className="rounded-[20px] border border-[#e6ecfa] bg-white p-10 text-center shadow-2xs">
          <HelpCircle className="mx-auto size-10 text-[#9cb4e8]" />
          <p className="mt-3 font-display text-[17px] font-bold text-[#15285a]">
            Belum ada aktivitas yang cocok dengan filter ini.
          </p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="mt-4 inline-flex h-[40px] items-center justify-center rounded-[12px] bg-[#246bfd] px-5 font-display text-[13px] font-bold text-white hover:bg-[#1959df]"
          >
            Tampilkan Semua Aktivitas
          </button>
        </div>
      ) : (
        <div
          className={
            mode === 'my' && viewMode === 'list'
              ? 'grid gap-4'
              : 'grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
          }
        >
          {filtered.map((item) => {
            const isMateri = item.kind === 'Materi'
            const isList = mode === 'my' && viewMode === 'list'
            const subj = getSubjectVisual(item.subject)
            const SubjectIcon = subj.icon

            return (
              <article
                key={item.id}
                className={`group flex overflow-hidden rounded-[18px] border border-[#e6ecfa] bg-white shadow-[0_6px_18px_rgba(17,24,95,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-[#c9d8fb] hover:shadow-[0_14px_30px_rgba(36,107,253,0.12)] ${
                  isList ? 'flex-col sm:flex-row sm:items-stretch' : 'h-full flex-col justify-between'
                }`}
              >
                {/* Public Page Vector Illustration Banner */}
                <div
                  className={`relative shrink-0 ${
                    isList
                      ? 'flex h-[140px] items-center justify-center sm:h-auto sm:w-[220px]'
                      : 'flex h-[138px] items-center justify-center rounded-t-[18px]'
                  } ${isMateri ? 'bg-[#f0ecff]' : 'bg-[#eef2ff]'}`}
                >
                  <div className="transition-transform duration-300 group-hover:scale-105">
                    {isMateri ? <MaterialIllustration /> : <QuizIllustration />}
                  </div>

                  {/* Overlapping Mode/Type Badge (matches public ActivitiesPage) */}
                  <span
                    className={`absolute -bottom-2.5 left-4 z-10 inline-flex h-[26px] items-center rounded-[8px] px-3 font-display text-[12px] font-bold shadow-2xs ${
                      isMateri ? 'bg-[#ede8ff] text-[#6150aa]' : 'bg-[#e6f0ff] text-[#246bfd]'
                    }`}
                  >
                    {item.modeLabel || item.kind}
                  </span>

                  {/* Subtle top-right code or duration pill */}
                  {item.gameCode ? (
                    <span className="absolute right-3 top-3 rounded-[8px] bg-white/90 px-2.5 py-0.5 font-display text-[10.5px] font-extrabold text-[#246bfd] shadow-2xs backdrop-blur-xs">
                      Kode: {item.gameCode}
                    </span>
                  ) : (
                    <span className="absolute right-3 top-3 rounded-[8px] bg-white/90 px-2.5 py-0.5 font-display text-[10.5px] font-extrabold text-[#6150aa] shadow-2xs backdrop-blur-xs">
                      Modul Belajar
                    </span>
                  )}
                </div>

                {/* Card Content */}
                <div className="flex flex-1 flex-col justify-between p-4 pt-5">
                  <div>
                    <h3 className="line-clamp-2 min-h-[46px] font-display text-[17.5px] font-extrabold leading-[1.32] text-[#15285a]">
                      {item.title}
                    </h3>

                    <div className="mt-1.5 flex items-center gap-1.5 font-display text-[12px] font-semibold text-[#506ba6]">
                      <SubjectIcon className="size-3.5 shrink-0 text-[#246bfd]" />
                      <span className="truncate">
                        {item.className} • {item.subject}
                      </span>
                    </div>

                    <p className="mt-2 line-clamp-2 font-display text-[12.5px] leading-relaxed text-[#5c6e91]">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center justify-between gap-2 font-display text-[12px] font-bold text-[#3e4279]">
                      <span className="truncate">{item.metaText}</span>
                      <span className="inline-flex shrink-0 items-center gap-1 text-[#506ba6]">
                        <Clock className="size-3.5" />
                        <span>{item.durationText}</span>
                      </span>
                    </div>

                    <div className="mt-2 h-2 w-full overflow-hidden rounded-[6px] bg-[#eae5fa]">
                      <div
                        className={`h-full rounded-[6px] transition-all duration-500 ${
                          isMateri ? 'bg-[#8f7ae8]' : 'bg-[#246bfd]'
                        }`}
                        style={{ width: `${item.progressPercent}%` }}
                      />
                    </div>

                    <Link
                      to={item.targetPath}
                      className={`mt-4 flex h-[42px] w-full items-center justify-center gap-2 rounded-[12px] font-display text-[13.5px] font-bold transition-colors ${
                        item.completed
                          ? 'bg-[#eef1ff] text-[#246bfd] hover:bg-[#e1e7ff]'
                          : 'bg-[#246bfd] text-white hover:bg-[#1959df]'
                      }`}
                    >
                      {!isMateri && <Play className="size-3.5 fill-current" />}
                      <span>{item.ctaLabel}</span>
                    </Link>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </StudentPortalLayout>
  )
}
