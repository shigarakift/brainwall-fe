import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BookOpen,
  ChevronDown,
  Gamepad2,
  GraduationCap,
  KeyRound,
  LayoutGrid,
  Search,
} from 'lucide-react'
import { PublicHeader } from '@/components/layout/PublicHeader'
import { PublicFooter } from '@/components/layout/PublicFooter'
import { StudentPageBackdrop } from '@/components/layout/StudentPageBackdrop'
import {
  MaterialIllustration,
  QuizIllustration,
} from '@/components/student/StudentIllustrations'
import { MODE_DISPLAY_LABELS, useAppData } from '@/context/AppDataContext'

interface ActivityCardView {
  id: string
  kind: 'Materi' | 'Kuis'
  title: string
  className: string
  modeLabel?: string
  metaText: string
  progressPercent: number
  completed: boolean
  ctaLabel: string
  targetPath: string
}

type TypeFilter = 'all' | 'Materi' | 'Kuis'
type StatusFilter = 'all' | 'pending' | 'completed'
type SortOption = 'default' | 'alpha' | 'progress'

export function ActivitiesPage() {
  const { materials, quizzes, classes, readingProgress } = useAppData()
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [classFilter, setClassFilter] = useState<string>('Semua kelas')
  const [sortBy, setSortBy] = useState<SortOption>('default')
  const [query, setQuery] = useState('')

  const activityItems: ActivityCardView[] = useMemo(() => {
    const matCards: ActivityCardView[] = materials
      .filter((m) => m.status === 'Terbit')
      .map((m) => {
        const studied = readingProgress[m.id]?.studiedSectionIds.length ?? 0
        const total = Math.max(1, m.sections.length)
        const pct = Math.min(100, Math.round((studied / total) * 100))
        return {
          id: `mat-${m.id}`,
          kind: 'Materi',
          title: m.title,
          className: m.className,
          metaText: `${studied} dari ${total} sub-materi dibaca • ${m.estimatedMinutes} menit`,
          progressPercent: pct,
          completed: pct >= 100,
          ctaLabel: pct >= 100 ? 'Baca ulang materi' : studied > 0 ? 'Lanjut belajar' : 'Baca materi',
          targetPath: `/classes/${m.classId}/materi/${m.id}`,
        }
      })

    const quizCards: ActivityCardView[] = quizzes
      .filter((q) => q.category === 'class' || q.category === 'game')
      .map((q, idx) => ({
        id: `quiz-${q.id}`,
        kind: 'Kuis',
        title: q.title,
        className: q.className,
        modeLabel: MODE_DISPLAY_LABELS[q.modeId],
        metaText: `${q.questionCount} soal • ${q.durationMinutes} menit`,
        progressPercent: q.category === 'class' ? (idx === 0 ? 40 : idx === 1 ? 70 : 0) : 0,
        completed: false,
        ctaLabel: 'Mulai Game Quiz',
        targetPath: q.category === 'class' ? `/classes/${q.classId}/kuis/${q.id}` : '/play/quiz',
      }))

    return [...matCards, ...quizCards]
  }, [materials, quizzes, readingProgress])

  const classOptions = useMemo(() => {
    const names = Array.from(new Set(classes.map((c) => c.name)))
    return ['Semua kelas', ...names]
  }, [classes])

  const filteredActivities = useMemo(() => {
    const q = query.trim().toLowerCase()
    const base = activityItems.filter((item) => {
      if (typeFilter !== 'all' && item.kind !== typeFilter) return false
      if (statusFilter === 'pending' && item.completed) return false
      if (statusFilter === 'completed' && !item.completed) return false
      if (classFilter !== 'Semua kelas' && item.className !== classFilter) return false
      if (q) {
        const hay = `${item.title} ${item.className} ${item.modeLabel ?? ''}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })

    if (sortBy === 'alpha') {
      return [...base].sort((a, b) => a.title.localeCompare(b.title))
    }
    if (sortBy === 'progress') {
      return [...base].sort((a, b) => b.progressPercent - a.progressPercent)
    }
    return base
  }, [activityItems, typeFilter, statusFilter, classFilter, query, sortBy])

  const filteredMaterials = useMemo(
    () => filteredActivities.filter((i) => i.kind === 'Materi'),
    [filteredActivities],
  )
  const filteredQuizzes = useMemo(
    () => filteredActivities.filter((i) => i.kind === 'Kuis'),
    [filteredActivities],
  )

  const gridColsForCount = (count: number) => {
    if (count === 1) return 'sm:grid-cols-1 max-w-[460px]'
    if (count === 2) return 'sm:grid-cols-2'
    if (count === 3) return 'sm:grid-cols-2 lg:grid-cols-3'
    return 'sm:grid-cols-2 xl:grid-cols-4'
  }

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-[#faf9ff] text-[#292960]">
      <PublicHeader />

      <StudentPageBackdrop>
        <main className="mx-auto max-w-[1440px] px-4 pb-20 pt-10 sm:px-8 lg:px-[85px] lg:pt-14">
          {/* Intro Row */}
          <div data-reveal className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <h1 className="font-display text-[28px] font-bold leading-[1.35] text-[#292960] sm:text-[32px]">
                Aktivitas Belajarmu
              </h1>
              <p className="mt-1.5 font-display text-[15px] font-medium text-[#3e4279] sm:text-[16px]">
                Pelajari materi dari gurumu, lalu kerjakan game quiz yang belum selesai!
              </p>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
              <Link
                to="/join"
                className="inline-flex h-[46px] w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[12px] border border-[#cad8fb] bg-white px-5 font-display text-[14.5px] font-bold text-[#246bfd] transition-all hover:-translate-y-0.5 hover:bg-[#eef4ff] sm:w-auto"
              >
                <KeyRound className="size-4" />
                <span>Pakai Kode Kelas / Game</span>
              </Link>
              <Link
                to="/classes"
                className="inline-flex h-[46px] w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[12px] bg-brand px-6 font-display text-[14.5px] font-bold text-white shadow-[0_8px_18px_rgba(36,107,253,0.22)] transition-all hover:-translate-y-0.5 hover:bg-brand-hover sm:w-auto"
              >
                <GraduationCap className="size-5" />
                <span>Jelajahi kelas</span>
              </Link>
            </div>
          </div>

          {/* Search, Type, Status & Class Filter Toolbar */}
          <section
            data-reveal
            data-reveal-delay="1"
            className="mt-8 space-y-4 rounded-[18px] border border-[#e6ecfa] bg-white p-4 shadow-[0_8px_22px_rgba(41,41,96,0.05)] sm:p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Type Filter (Materi vs Game Quiz cleanly separated, zero "Wadah" label) */}
              <div className="grid w-full grid-cols-2 gap-1.5 rounded-[14px] bg-[#f4f7ff] p-1.5 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-2">
                {(
                  [
                    { id: 'all', label: 'Semua Aktivitas', icon: LayoutGrid },
                    { id: 'Materi', label: 'Materi Belajar', icon: BookOpen },
                    { id: 'Kuis', label: 'Game Quiz', icon: Gamepad2 },
                  ] as const
                ).map((tab) => {
                  const TabIcon = tab.icon
                  const active = typeFilter === tab.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setTypeFilter(tab.id)}
                      className={`inline-flex h-[38px] items-center justify-center gap-2 whitespace-nowrap rounded-[10px] px-3 font-display text-[13px] font-bold transition-all sm:px-4 sm:text-[13.5px] ${
                        tab.id === 'all' ? 'col-span-2 sm:col-span-1' : ''
                      } ${
                        active
                          ? 'bg-brand text-white shadow-xs'
                          : 'text-[#3e4279] hover:bg-white hover:text-brand'
                      }`}
                    >
                      <TabIcon className="size-4 shrink-0" strokeWidth={2.2} />
                      <span>{tab.label}</span>
                    </button>
                  )
                })}
              </div>

              {/* Search Input */}
              <label className="relative block w-full sm:w-[300px] lg:w-[340px]">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#64738b]" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari materi, kuis, atau mode game..."
                  className="h-[42px] w-full rounded-[14px] border border-[#dce6fb] bg-[#fafcff] pl-10 pr-4 font-display text-[13.5px] font-medium text-[#292960] placeholder:text-[#7c89a6] focus:border-brand focus:bg-white focus:outline-none"
                />
              </label>
            </div>

            <div className="flex flex-col gap-3 border-t border-[#eef2fb] pt-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
              {/* Status Filter */}
              <div className="grid w-full grid-cols-3 gap-1.5 sm:flex sm:w-auto sm:flex-wrap sm:gap-2">
                {(
                  [
                    { id: 'all', label: 'Semua' },
                    { id: 'pending', label: 'Belum selesai' },
                    { id: 'completed', label: 'Sudah selesai' },
                  ] as const
                ).map((tab) => {
                  const active = statusFilter === tab.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setStatusFilter(tab.id)}
                      className={`inline-flex h-[36px] items-center justify-center whitespace-nowrap rounded-[10px] px-2 font-display text-[12px] font-bold transition-colors sm:px-4 sm:text-[13px] ${
                        active
                          ? 'bg-[#e7f0ff] text-brand ring-1 ring-brand/30'
                          : 'bg-[#f5f7fd] text-[#526580] hover:bg-[#eef3ff]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  )
                })}
              </div>

              {/* Class + Sort Dropdowns */}
              <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-2.5">
                <div className="relative">
                  <select
                    aria-label="Filter berdasarkan kelas"
                    value={classFilter}
                    onChange={(e) => setClassFilter(e.target.value)}
                    className="h-[38px] w-full appearance-none truncate rounded-[12px] border border-[#dce6fb] bg-[#fafcff] pl-3 pr-8 font-display text-[12.5px] font-bold text-[#3e4279] focus:border-brand focus:outline-none sm:w-auto sm:pl-3.5 sm:pr-9 sm:text-[13px]"
                  >
                    {classOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-[#3e4279] sm:right-3" />
                </div>

                <div className="relative">
                  <select
                    aria-label="Urutkan aktivitas"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="h-[38px] w-full appearance-none truncate rounded-[12px] border border-[#dce6fb] bg-[#fafcff] pl-3 pr-8 font-display text-[12.5px] font-bold text-[#3e4279] focus:border-brand focus:outline-none sm:w-auto sm:pl-3.5 sm:pr-9 sm:text-[13px]"
                  >
                    <option value="default">Urutan default</option>
                    <option value="alpha">Judul A–Z</option>
                    <option value="progress">Progres tertinggi</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-[#3e4279] sm:right-3" />
                </div>
              </div>
            </div>
          </section>

          {/* Activity Results: Cleanly split into Materi Belajar & Game Quiz */}
          {filteredActivities.length === 0 ? (
            <div data-reveal className="mt-10 rounded-[18px] border border-[#e8e3f6] bg-surface p-10 text-center">
              <p className="font-display text-lg font-bold text-[#292960]">
                Belum ada aktivitas untuk filter ini.
              </p>
              <button
                type="button"
                onClick={() => {
                  setTypeFilter('all')
                  setStatusFilter('all')
                  setClassFilter('Semua kelas')
                  setQuery('')
                }}
                className="mt-4 inline-flex h-10 items-center justify-center rounded-[12px] bg-brand px-5 font-display text-sm font-bold text-white hover:bg-brand-hover"
              >
                Reset Filter Aktivitas
              </button>
            </div>
          ) : (
            <div className="mt-10 space-y-12">
              {filteredMaterials.length > 0 && (
                <section data-reveal>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-[12px] bg-[#246bfd] text-white shadow-[0_6px_14px_rgba(36,107,253,0.22)]">
                        <BookOpen className="size-5" strokeWidth={2.3} />
                      </span>
                      <div>
                        <div className="flex items-center gap-2.5">
                          <h2 className="font-display text-[21px] font-bold text-[#292960]">
                            Materi Belajar
                          </h2>
                          <span className="rounded-[8px] bg-[#eef1ff] px-2.5 py-0.5 font-display text-[12px] font-extrabold text-[#246bfd]">
                            {filteredMaterials.length} modul
                          </span>
                        </div>
                        <p className="font-display text-[13.5px] font-medium text-[#526580]">
                          Baca modul pembelajaran dari gurumu sebelum mengerjakan kuis.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className={`mt-5 grid gap-[24px] ${gridColsForCount(filteredMaterials.length)}`}>
                    {filteredMaterials.map((item) => (
                      <ActivityCard key={item.id} item={item} />
                    ))}
                  </div>
                </section>
              )}

              {filteredQuizzes.length > 0 && (
                <section data-reveal>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-[12px] bg-[#246bfd] text-white shadow-[0_6px_14px_rgba(36,107,253,0.22)]">
                        <Gamepad2 className="size-5" strokeWidth={2.3} />
                      </span>
                      <div>
                        <div className="flex items-center gap-2.5">
                          <h2 className="font-display text-[21px] font-bold text-[#292960]">
                            Game Quiz
                          </h2>
                          <span className="rounded-[8px] bg-[#eef1ff] px-2.5 py-0.5 font-display text-[12px] font-extrabold text-[#246bfd]">
                            {filteredQuizzes.length} kuis
                          </span>
                        </div>
                        <p className="font-display text-[13.5px] font-medium text-[#526580]">
                          Kerjakan kuis dari kelas atau pilih mode game untuk melatih pemahamanmu.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className={`mt-5 grid gap-[24px] ${gridColsForCount(filteredQuizzes.length)}`}>
                    {filteredQuizzes.map((item) => (
                      <ActivityCard key={item.id} item={item} />
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}

          {/* Bottom Help Banner */}
          <section
            data-reveal
            className="mt-16 flex flex-col justify-between gap-5 rounded-[18px] bg-[#eef1ff] px-6 py-7 sm:flex-row sm:items-center sm:px-7"
          >
            <div>
              <h2 className="font-display text-[20px] font-bold text-[#292960] sm:text-[22px]">
                Punya kode kelas atau kode game dari gurumu?
              </h2>
              <p className="mt-1.5 font-display text-[15px] font-medium text-[#3e4279] sm:text-[16px]">
                Masukkan kodenya untuk langsung membuka materi kelas atau bergabung ke sesi game quiz.
              </p>
            </div>
            <Link
              to="/join"
              className="inline-flex h-[46px] shrink-0 items-center justify-center whitespace-nowrap rounded-[12px] bg-brand px-7 font-display text-[15px] font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-brand-hover"
            >
              Masukkan Kode Kelas
            </Link>
          </section>
        </main>
      </StudentPageBackdrop>

      <PublicFooter />
    </div>
  )
}

function ActivityCard({ item }: { item: ActivityCardView }) {
  const isMateri = item.kind === 'Materi'

  return (
    <article
      data-reveal
      className="flex h-full flex-col justify-between overflow-hidden rounded-[18px] border border-[#e8e3f6] bg-surface transition-all duration-300 hover:-translate-y-1 hover:border-[#c9d8fb] hover:shadow-[0_14px_30px_rgba(36,107,253,0.12)]"
    >
      <div>
        <div className="relative">
          <div
            className={`flex h-[138px] items-center justify-center rounded-t-[18px] ${
              isMateri ? 'bg-[#f0ecff]' : 'bg-[#eef2ff]'
            }`}
          >
            {isMateri ? <MaterialIllustration /> : <QuizIllustration />}
          </div>

          <span
            className={`absolute -bottom-2.5 left-[17px] inline-flex h-[28px] items-center rounded-[8px] px-3 font-display text-[13px] font-bold ${
              isMateri ? 'bg-[#ede8ff] text-[#6150aa]' : 'bg-[#e6f0ff] text-[#246bfd]'
            }`}
          >
            {item.modeLabel || item.kind}
          </span>
        </div>

        <div className="px-[19px] pt-6">
          <h3 className="min-h-[54px] font-display text-[19px] font-bold leading-[1.35] text-[#292960]">
            {item.title}
          </h3>
          <p className="mt-1.5 font-display text-[13.5px] font-medium text-[#3e4279]">
            {item.className}
          </p>
        </div>
      </div>

      <div className="px-[19px] pb-5 pt-4">
        <p className="font-display text-[13.5px] font-bold text-[#3e4279]">{item.metaText}</p>
        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-[4px] bg-[#eae5fa]">
          <div
            className={`h-full rounded-[4px] transition-all duration-500 ${
              isMateri ? 'bg-[#8f7ae8]' : 'bg-[#246bfd]'
            }`}
            style={{ width: `${item.progressPercent}%` }}
          />
        </div>

        <Link
          to={item.targetPath}
          className={`mt-4 flex h-[44px] w-full items-center justify-center rounded-[12px] font-display text-[14.5px] font-bold transition-colors ${
            item.completed
              ? 'bg-[#eef1ff] text-brand hover:bg-[#e1e7ff]'
              : 'bg-brand text-white hover:bg-brand-hover'
          }`}
        >
          {item.ctaLabel}
        </Link>
      </div>
    </article>
  )
}
