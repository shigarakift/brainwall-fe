import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Gamepad2,
  LayoutGrid,
  Search,
  Users,
} from 'lucide-react'
import graduationCapImg from '@/assets/student/graduation-cap.svg'
import { PublicHeader } from '@/components/layout/PublicHeader'
import { PublicFooter } from '@/components/layout/PublicFooter'
import { StudentPageBackdrop } from '@/components/layout/StudentPageBackdrop'
import {
  MaterialIllustration,
  QuizIllustration,
} from '@/components/student/StudentIllustrations'
import { MODE_DISPLAY_LABELS, useAppData } from '@/context/AppDataContext'

type SectionMode = 'all' | 'materi' | 'kuis'

export function ClassDetailPage() {
  const { classId } = useParams<{ classId?: string }>()
  const { materials, quizzes, classes, readingProgress } = useAppData()
  const [sectionMode, setSectionMode] = useState<SectionMode>('all')
  const [query, setQuery] = useState('')

  const cls = classes.find((c) => c.id === classId) ?? classes[0]!

  const baseMaterials = useMemo(() => {
    const own = materials.filter((m) => m.status === 'Terbit' && (m.classId === cls.id || !classId))
    return own.length > 0 ? own : materials.filter((m) => m.status === 'Terbit')
  }, [materials, cls.id, classId])

  const baseQuizzes = useMemo(() => {
    const own = quizzes.filter((q) => q.classId === cls.id || q.category === 'class')
    return own.length > 0 ? own : quizzes.slice(0, 3)
  }, [quizzes, cls.id])

  const visibleMaterials = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return baseMaterials
    return baseMaterials.filter((m) =>
      `${m.title} ${m.description} ${m.babLabel}`.toLowerCase().includes(q),
    )
  }, [baseMaterials, query])

  const visibleQuizzes = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return baseQuizzes
    return baseQuizzes.filter((qz) =>
      `${qz.title} ${MODE_DISPLAY_LABELS[qz.modeId]}`.toLowerCase().includes(q),
    )
  }, [baseQuizzes, query])

  const showMaterials = (sectionMode === 'all' || sectionMode === 'materi') && visibleMaterials.length > 0
  const showQuizzes = (sectionMode === 'all' || sectionMode === 'kuis') && visibleQuizzes.length > 0

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-[#faf9ff] text-[#292960]">
      <PublicHeader />

      <StudentPageBackdrop>
        <main className="mx-auto max-w-[1440px] px-4 pb-20 pt-8 sm:px-8 lg:px-[85px] lg:pt-12">
          {/* Back Link */}
          <Link
            to="/classes"
            className="inline-flex items-center gap-1.5 font-display text-[15px] font-bold text-brand hover:underline"
          >
            <ChevronLeft className="size-4" />
            <span>Kembali ke Kelas Anda</span>
          </Link>

          {/* Class Identity Hero Banner */}
          <section
            data-reveal
            className="mt-5 flex flex-col justify-between gap-6 rounded-[22px] bg-[#f0ecff] p-6 shadow-[0_10px_28px_rgba(97,80,170,0.08)] sm:flex-row sm:items-center sm:px-8 sm:py-7"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-7">
              <img
                src={graduationCapImg}
                alt=""
                className="h-[94px] w-[102px] shrink-0 sm:h-[124px] sm:w-[136px]"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex h-[28px] items-center rounded-[8px] bg-white/85 px-3 font-display text-[13px] font-bold text-[#6150aa]">
                    Kelas aktif
                  </span>
                  <span className="inline-flex h-[28px] items-center rounded-[8px] bg-[#e6efff] px-3 font-display text-[12.5px] font-bold text-[#246bfd]">
                    Kode Kelas: {cls.inviteCode}
                  </span>
                </div>
                <h1 className="mt-2.5 font-display text-[26px] font-bold leading-tight text-[#292960] sm:text-[32px]">
                  {cls.name}
                </h1>
                <p className="mt-1.5 font-display text-[15px] font-medium text-[#3e4279] sm:text-[16px]">
                  {cls.school} &nbsp;•&nbsp; Bersama {cls.teacher} &nbsp;•&nbsp; {cls.studentCount}{' '}
                  siswa
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 self-start rounded-[14px] bg-white/80 px-4 py-3 text-[#6150aa] sm:self-center">
              <span className="flex size-10 items-center justify-center rounded-[10px] bg-[#246bfd] text-white">
                <Users className="size-5" />
              </span>
              <div className="font-display leading-tight">
                <p className="text-[12px] font-bold text-[#6150aa]/80">Total Belajar</p>
                <p className="text-[15px] font-extrabold text-[#292960]">
                  {baseMaterials.length} Materi • {baseQuizzes.length} Game Quiz
                </p>
              </div>
            </div>
          </section>

          {/* Clean Student Switcher & Search Bar (no "Wadah" & no "Materi • 1") */}
          <section
            data-reveal
            data-reveal-delay="1"
            className="mt-8 rounded-[18px] border border-[#e6ecfa] bg-white p-4 shadow-[0_8px_22px_rgba(41,41,96,0.05)] sm:p-5"
          >
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <h2 className="font-display text-[20px] font-bold text-[#292960] sm:text-[22px]">
                  Mau belajar apa hari ini?
                </h2>
                <p className="mt-0.5 font-display text-[13.5px] font-medium text-[#526580]">
                  Baca materi dari gurumu terlebih dahulu, lalu kerjakan game quiz yang tersedia.
                </p>
              </div>

              <label className="relative block w-full lg:w-[320px]">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#64738b]" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari materi atau kuis di kelas ini..."
                  className="h-[42px] w-full rounded-[14px] border border-[#dce6fb] bg-[#fafcff] pl-10 pr-4 font-display text-[13.5px] font-medium text-[#292960] placeholder:text-[#7c89a6] focus:border-brand focus:bg-white focus:outline-none"
                />
              </label>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#eef2fb] pt-4 sm:flex sm:flex-wrap">
              {(
                [
                  {
                    id: 'all',
                    label: 'Semua',
                    count: baseMaterials.length + baseQuizzes.length,
                    icon: LayoutGrid,
                  },
                  {
                    id: 'materi',
                    label: 'Materi Belajar',
                    count: baseMaterials.length,
                    icon: BookOpen,
                  },
                  {
                    id: 'kuis',
                    label: 'Game Quiz',
                    count: baseQuizzes.length,
                    icon: Gamepad2,
                  },
                ] as const
              ).map((tab) => {
                const TabIcon = tab.icon
                const active = sectionMode === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSectionMode(tab.id)}
                    className={`inline-flex h-[40px] items-center justify-center gap-2 whitespace-nowrap rounded-[12px] px-3 font-display text-[13px] font-bold transition-all sm:h-[42px] sm:justify-start sm:px-4 sm:text-[14px] ${
                      tab.id === 'all' ? 'col-span-2 sm:col-span-1' : ''
                    } ${
                      active
                        ? 'bg-brand text-white shadow-[0_6px_14px_rgba(36,107,253,0.22)]'
                        : 'bg-[#f4f7ff] text-[#3e4279] hover:bg-[#e8efff] hover:text-brand'
                    }`}
                  >
                    <TabIcon className="size-4 shrink-0" strokeWidth={2.2} />
                    <span>{tab.label}</span>
                    <span
                      className={`inline-flex min-w-[24px] items-center justify-center rounded-[8px] px-1.5 py-0.5 text-[11.5px] font-extrabold ${
                        active ? 'bg-white/20 text-white' : 'bg-white text-brand'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                )
              })}
            </div>
          </section>

          {!showMaterials && !showQuizzes && (
            <div data-reveal className="mt-10 rounded-[18px] border border-[#e8e3f6] bg-white p-10 text-center">
              <p className="font-display text-lg font-bold text-[#292960]">
                Tidak ada materi atau kuis yang cocok dengan &quot;{query}&quot;.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  setSectionMode('all')
                }}
                className="mt-4 inline-flex h-10 items-center justify-center rounded-[12px] bg-brand px-5 font-display text-sm font-bold text-white hover:bg-brand-hover"
              >
                Tampilkan Semua Konten
              </button>
            </div>
          )}

          {/* Materi Kelas */}
          {showMaterials && (
            <section data-reveal className="mt-10">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-[12px] bg-[#246bfd] text-white shadow-[0_6px_14px_rgba(36,107,253,0.22)]">
                    <BookOpen className="size-5" strokeWidth={2.3} />
                  </span>
                  <div>
                    <h2 className="font-display text-[22px] font-bold text-[#292960] sm:text-[24px]">
                      Materi Kelas
                    </h2>
                    <p className="font-display text-[13.5px] font-medium text-[#526580]">
                      Pelajari modul dari gurumu sebelum mengerjakan Game Quiz
                    </p>
                  </div>
                </div>
                {sectionMode !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setSectionMode('all')}
                    className="inline-flex h-[36px] shrink-0 items-center gap-1 whitespace-nowrap rounded-[12px] bg-[#eef4ff] px-3.5 font-display text-[13px] font-bold text-brand hover:bg-[#e1ecff]"
                  >
                    <span>Lihat semua</span>
                    <ChevronRight className="size-4" />
                  </button>
                )}
              </div>

              {visibleMaterials.length === 1 ? (
                (() => {
                  const mat = visibleMaterials[0]!
                  const studied = readingProgress[mat.id]?.studiedSectionIds.length ?? 0
                  const total = Math.max(1, mat.sections.length)
                  const progressPercent = Math.min(100, Math.round((studied / total) * 100))
                  return (
                    <article
                      data-reveal
                      className="mt-5 grid overflow-hidden rounded-[20px] border border-[#e8e3f6] bg-white shadow-[0_8px_24px_rgba(41,41,96,0.06)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(36,107,253,0.12)] md:grid-cols-[300px_minmax(0,1fr)]"
                    >
                      <div className="relative flex min-h-[190px] items-center justify-center bg-gradient-to-br from-[#f2eeff] to-[#e9e3ff] p-6">
                        <MaterialIllustration className="h-[118px] w-[200px]" />
                        <span className="absolute left-4 top-4 inline-flex h-[28px] items-center rounded-[8px] bg-white/90 px-3 font-display text-[13px] font-bold text-[#6150aa] shadow-2xs">
                          {mat.babLabel}
                        </span>
                      </div>

                      <div className="flex flex-col justify-between p-6 sm:p-7">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 font-display text-[13px] font-bold text-[#6150aa]">
                            <span className="rounded-[8px] bg-[#f4f1ff] px-2.5 py-1">
                              {mat.sections.length} sub-materi
                            </span>
                            <span className="rounded-[8px] bg-[#eef4ff] px-2.5 py-1 text-[#246bfd]">
                              Estimasi {mat.estimatedMinutes} menit
                            </span>
                            <span
                              className={`rounded-[8px] px-2.5 py-1 ${
                                progressPercent >= 100
                                  ? 'bg-[#e6f9f0] text-[#138252]'
                                  : 'bg-[#fff5db] text-[#b45309]'
                              }`}
                            >
                              {progressPercent >= 100 ? 'Sudah selesai' : 'Belum selesai'}
                            </span>
                          </div>
                          <h3 className="mt-3 font-display text-[22px] font-bold leading-snug text-[#292960] sm:text-[24px]">
                            {mat.title}
                          </h3>
                          <p className="mt-2 max-w-2xl font-display text-[14.5px] font-medium leading-relaxed text-[#526580]">
                            {mat.description}
                          </p>
                        </div>

                        <div className="mt-6 flex flex-col gap-4 border-t border-[#eef2fb] pt-5 sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex-1 sm:max-w-[340px]">
                            <div className="flex items-center justify-between font-display text-[13px] font-bold text-[#3e4279]">
                              <span>Progres membaca</span>
                              <span className="text-[#6150aa]">
                                {studied} / {total} sub-materi
                              </span>
                            </div>
                            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#eae5fa]">
                              <div
                                className="h-full rounded-full bg-[#8f7ae8] transition-all duration-500"
                                style={{ width: `${progressPercent}%` }}
                              />
                            </div>
                          </div>

                          <Link
                            to={`/classes/${cls.id}/materi/${mat.id}`}
                            className="inline-flex h-[46px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[12px] bg-brand px-7 font-display text-[15px] font-bold text-white shadow-[0_8px_18px_rgba(36,107,253,0.22)] transition-colors hover:bg-brand-hover"
                          >
                            <span>{studied > 0 ? 'Lanjut belajar' : 'Buka materi'}</span>
                            <ChevronRight className="size-4" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  )
                })()
              ) : (
                <div
                  className={`mt-5 grid gap-[24px] ${
                    visibleMaterials.length === 2
                      ? 'md:grid-cols-2'
                      : visibleMaterials.length === 3
                        ? 'md:grid-cols-2 lg:grid-cols-3'
                        : 'sm:grid-cols-2 xl:grid-cols-4'
                  }`}
                >
                  {visibleMaterials.map((mat) => {
                    const studied = readingProgress[mat.id]?.studiedSectionIds.length ?? 0
                    const total = Math.max(1, mat.sections.length)
                    const progressPercent = Math.min(100, Math.round((studied / total) * 100))
                    return (
                      <article
                        key={mat.id}
                        data-reveal
                        className="flex h-full flex-col justify-between overflow-hidden rounded-[18px] border border-[#e8e3f6] bg-surface transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_30px_rgba(36,107,253,0.12)]"
                      >
                        <div>
                          <div className="relative flex h-[116px] items-center justify-center bg-[#f0ecff]">
                            <MaterialIllustration className="h-[86px] w-[154px]" />
                            <span className="absolute -bottom-2.5 left-4 inline-flex h-[28px] min-w-[77px] items-center rounded-[8px] bg-[#ede8ff] px-2.5 font-display text-[13px] font-bold text-[#6150aa]">
                              {mat.babLabel}
                            </span>
                          </div>

                          <div className="px-5 pt-6">
                            <h3 className="min-h-[58px] font-display text-[19px] font-bold leading-[1.35] text-[#292960]">
                              {mat.title}
                            </h3>
                            <p className="mt-2 font-display text-[14px] font-medium text-[#3e4279]">
                              {mat.sections.length} sub-materi • {mat.estimatedMinutes} menit
                            </p>
                          </div>
                        </div>

                        <div className="px-5 pb-5 pt-5">
                          <p className="font-display text-[14px] font-bold text-[#3e4279]">
                            {studied} dari {total} sub-materi dibaca
                          </p>
                          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-[4px] bg-[#eae5fa]">
                            <div
                              className="h-full rounded-[4px] bg-[#8f7ae8]"
                              style={{ width: `${progressPercent}%` }}
                            />
                          </div>

                          <Link
                            to={`/classes/${cls.id}/materi/${mat.id}`}
                            className={`mt-4 flex h-[44px] w-full items-center justify-center rounded-[12px] font-display text-[14.5px] font-bold transition-colors ${
                              studied > 0
                                ? 'bg-brand text-white hover:bg-brand-hover'
                                : 'bg-[#eef1ff] text-brand hover:bg-[#e1e7ff]'
                            }`}
                          >
                            {studied > 0 ? 'Lanjut belajar' : 'Buka materi'}
                          </Link>
                        </div>
                      </article>
                    )
                  })}
                </div>
              )}
            </section>
          )}

          {/* Kuis Kelas */}
          {showQuizzes && (
            <section data-reveal className="mt-14">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-[12px] bg-[#246bfd] text-white shadow-[0_6px_14px_rgba(36,107,253,0.22)]">
                    <Gamepad2 className="size-5" strokeWidth={2.3} />
                  </span>
                  <div>
                    <h2 className="font-display text-[22px] font-bold text-[#292960] sm:text-[24px]">
                      Game Quiz Kelas
                    </h2>
                    <p className="mt-0.5 font-display text-[14px] font-medium text-[#3e4279] sm:text-[15px]">
                      Kerjakan tantangan kuis dari gurumu untuk menguji pemahaman.
                    </p>
                  </div>
                </div>
                {sectionMode === 'kuis' && (
                  <button
                    type="button"
                    onClick={() => setSectionMode('all')}
                    className="inline-flex h-[36px] shrink-0 items-center gap-1 whitespace-nowrap rounded-[12px] bg-[#eef4ff] px-3.5 font-display text-[13px] font-bold text-brand hover:bg-[#e1ecff]"
                  >
                    <span>Tampilkan semua</span>
                    <ChevronRight className="size-4" />
                  </button>
                )}
              </div>

              <div
                className={`mt-5 grid gap-[24px] ${
                  visibleQuizzes.length === 1
                    ? 'max-w-[460px]'
                    : visibleQuizzes.length === 2
                      ? 'md:grid-cols-2'
                      : 'md:grid-cols-3'
                }`}
              >
                {visibleQuizzes.map((quiz) => (
                  <article
                    key={quiz.id}
                    data-reveal
                    className="flex flex-col justify-between overflow-hidden rounded-[18px] border border-[#e8e3f6] bg-surface transition-all duration-300 hover:-translate-y-1 hover:border-[#c9d8fb] hover:shadow-[0_14px_30px_rgba(36,107,253,0.12)]"
                  >
                    <div>
                      <div className="relative flex h-[108px] items-center justify-center bg-[#eef2ff]">
                        <QuizIllustration className="h-[84px] w-[148px]" />
                        <span className="absolute -bottom-2.5 left-[18px] inline-flex h-[28px] min-w-[62px] items-center rounded-[8px] bg-[#e6f0ff] px-2.5 font-display text-[13px] font-bold text-[#246bfd]">
                          {MODE_DISPLAY_LABELS[quiz.modeId]}
                        </span>
                      </div>

                      <div className="px-5 pt-5">
                        <h3 className="font-display text-[20px] font-bold leading-snug text-[#292960]">
                          {quiz.title}
                        </h3>
                        <p className="mt-2 font-display text-[14px] font-medium text-[#3e4279]">
                          {quiz.questionCount} soal • {quiz.durationMinutes} menit
                        </p>
                      </div>
                    </div>

                    <div className="px-5 pb-5 pt-6">
                      <Link
                        to={`/classes/${cls.id}/kuis/${quiz.id}`}
                        className="flex h-[44px] w-full items-center justify-center rounded-[12px] bg-brand font-display text-[14.5px] font-bold text-white transition-colors hover:bg-brand-hover"
                      >
                        Mulai Game Quiz
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
        </main>
      </StudentPageBackdrop>

      <PublicFooter />
    </div>
  )
}
