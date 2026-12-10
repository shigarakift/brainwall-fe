import { useMemo, useState, type ComponentType, type SVGProps } from 'react'
import { useNavigate } from 'react-router-dom'
import boySmilingBustImg from '@/assets/dashboard/boy-smiling-bust.png'
import yangSemangatImg from '@/assets/dashboard/yang-semangat.png'
import templateCardBookSvg from '@/assets/teacher/template-card-book.svg'
import { TeacherLayout } from '@/components/layout/TeacherLayout'
import {
  IconEditorClock,
  IconPlus,
  IconTemplateGrid,
  IconTplArt,
  IconTplBannerWave,
  IconTplCalendar,
  IconTplClockSmall,
  IconTplFileHeader,
  IconTplFileTile,
  IconTplLanguage,
  IconTplLightbulb,
  IconTplMath,
  IconTplMoreDots,
  IconTplScience,
  IconTplSearch,
  IconTplSectionWave,
  IconTplSidebarWave,
  IconTplSocial,
} from '@/components/teacher/FigmaIcons'
import { useAppData, type QuizModeRoute } from '@/context/AppDataContext'
import { usePreview } from '@/context/PreviewContext'
import { MOCK_QUIZ_TEMPLATES, type QuizTemplateItem } from '@/data/mockPart3'

function mapTemplateToMode(tpl: QuizTemplateItem): QuizModeRoute {
  const txt = `${tpl.title} ${tpl.description}`.toLowerCase()
  if (txt.includes('puzzle')) return 'puzzle-gambar'
  if (txt.includes('pasangan') || txt.includes('cocok')) return 'cocokkan-pasangan'
  if (txt.includes('benar')) return 'benar-salah'
  if (txt.includes('kata')) return 'cari-kata'
  if (txt.includes('isian')) return 'isian-singkat'
  return 'pilihan-ganda'
}

type CategoryKey = 'Semua' | QuizTemplateItem['subject']
type SvgIconComponent = ComponentType<SVGProps<SVGSVGElement>>

const SUBJECT_META: Record<
  QuizTemplateItem['subject'],
  { icon: SvgIconComponent; tileBg: string; iconColor: string }
> = {
  Matematika: { icon: IconTplMath, tileBg: 'bg-[#e8f2ff]', iconColor: 'text-[#2563ff]' },
  Bahasa: { icon: IconTplLanguage, tileBg: 'bg-[#ede9fe]', iconColor: 'text-[#7c3aed]' },
  IPA: { icon: IconTplScience, tileBg: 'bg-[#d6f5e3]', iconColor: 'text-[#059669]' },
  IPS: { icon: IconTplSocial, tileBg: 'bg-[#fff3d6]', iconColor: 'text-[#d97706]' },
  'Seni & Budaya': { icon: IconTplArt, tileBg: 'bg-[#fce7f3]', iconColor: 'text-[#db2777]' },
  Lainnya: { icon: IconTplMoreDots, tileBg: 'bg-[#eef2ff]', iconColor: 'text-[#4f46e5]' },
}

const CATEGORIES: { key: CategoryKey; icon?: SvgIconComponent }[] = [
  { key: 'Semua' },
  { key: 'Matematika', icon: IconTplMath },
  { key: 'Bahasa', icon: IconTplLanguage },
  { key: 'IPA', icon: IconTplScience },
  { key: 'IPS', icon: IconTplSocial },
  { key: 'Seni & Budaya', icon: IconTplArt },
  { key: 'Lainnya', icon: IconTplMoreDots },
]

export function TeacherTemplatesPage() {
  const navigate = useNavigate()
  const { showToast } = usePreview()
  const { classes, createQuiz } = useAppData()
  const [selectedCat, setSelectedCat] = useState<CategoryKey>('Semua')
  const [query, setQuery] = useState('')
  const [sortOrder, setSortOrder] = useState<'Terbaru' | 'Populer'>('Terbaru')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const base = MOCK_QUIZ_TEMPLATES.filter((t) => {
      if (selectedCat !== 'Semua' && t.subject !== selectedCat) return false
      if (!q) return true
      return (
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q)
      )
    })
    return sortOrder === 'Terbaru' ? base : [...base].sort((a, b) => b.questions - a.questions)
  }, [selectedCat, query, sortOrder])

  const featuredTemplates = filtered.filter((t) => t.featured)
  const collectionTemplates = filtered.filter((t) => !t.featured)
  const visibleCollection = collectionTemplates.length > 0 ? collectionTemplates : filtered

  const handleUseTemplate = (tpl: QuizTemplateItem) => {
    const modeId = mapTemplateToMode(tpl)
    const created = createQuiz({
      title: tpl.title,
      modeId,
      classId: classes[0]?.id ?? 'informatika-x',
      category: 'game',
      questionCount: tpl.questions,
      durationMinutes: 15,
    })
    showToast(`Template "${tpl.title}" dibuat sebagai kuis baru dan siap diedit!`)
    navigate(`/teacher/quizzes/${created.modeId}/edit?quizId=${created.id}`)
  }

  const renderTemplateCard = (tpl: QuizTemplateItem, compact: boolean) => {
    const SubjectIcon = SUBJECT_META[tpl.subject].icon
    return (
      <article
        key={compact ? `col-${tpl.id}` : tpl.id}
        className="flex flex-col justify-between rounded-[16px] border border-[#eef2fc] bg-white p-2.5 shadow-sm transition-transform hover:-translate-y-0.5"
      >
        <div>
          <div
            className={`relative flex items-start justify-start overflow-hidden rounded-[13px] p-2.5 ${
              compact ? 'h-[80px]' : 'h-[92px]'
            }`}
            style={{ backgroundImage: tpl.gradient }}
          >
            <IconTplBannerWave className="pointer-events-none absolute bottom-0 right-0 h-[76px] w-[155px] text-white/30" />
            <img
              src={templateCardBookSvg}
              alt=""
              aria-hidden="true"
              className={`pointer-events-none absolute bottom-1 right-1.5 z-10 w-auto object-contain ${
                compact ? 'h-[50px]' : 'h-[56px]'
              }`}
            />
            <span
              className="relative z-10 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 font-display text-[10px] font-bold shadow-sm"
              style={{ color: tpl.badgeColor }}
            >
              <SubjectIcon className="size-3 shrink-0" />
              <span>{tpl.subject}</span>
            </span>
          </div>

          <h3 className="mt-2.5 px-1 font-display text-[14px] font-bold leading-snug text-[#172977]">
            {tpl.title}
          </h3>
          {!compact && (
            <p className="mt-1 line-clamp-2 px-1 font-display text-[11px] font-medium text-[#697693]">
              {tpl.description}
            </p>
          )}
        </div>

        <div className="mt-3 px-1">
          <div className="flex items-center gap-2 font-display text-[10px] font-semibold text-[#8197bd]">
            <span className="inline-flex items-center gap-1">
              <IconTplCalendar className="size-3 shrink-0" />
              {tpl.questions} soal
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <IconTplClockSmall className="size-3 shrink-0" />
              {tpl.minutes} menit
            </span>
          </div>

          <button
            type="button"
            onClick={() => handleUseTemplate(tpl)}
            className="mt-2.5 h-[32px] w-full rounded-[10px] border border-[#d7e2f8] bg-white font-display text-[12px] font-bold text-[#2563ff] transition-colors hover:bg-[#eaf2ff]"
          >
            Pakai Template
          </button>
        </div>
      </article>
    )
  }

  return (
    <TeacherLayout breadcrumb="Ruang guru  /  Template">
      <div className="mx-auto grid max-w-[1250px] gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
          {/* Main Column */}
          <div className="min-w-0 space-y-5">
            {/* Top Hero + Floating Mascots + Search Panel */}
            <section className="relative pt-1">
              <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div className="flex items-start gap-4 pb-3">
                  <span className="flex size-[50px] shrink-0 items-center justify-center rounded-[15px] bg-[#2d64ff] text-white shadow-[0_6px_14px_rgba(45,100,255,0.28)]">
                    <IconTemplateGrid className="size-6" />
                  </span>
                  <div className="min-w-0">
                    <h1 className="font-display text-[28px] font-bold leading-tight text-[#172977] sm:text-[32px]">
                      Template
                    </h1>
                    <p className="mt-1 max-w-[390px] font-display text-[13px] font-medium leading-relaxed text-[#6385d4]">
                      Pilih template yang sesuai dengan kebutuhanmu, atau buat template sendiri untuk
                      pengalaman belajar yang lebih seru!
                    </p>
                  </div>
                </div>

                <img
                  src={yangSemangatImg}
                  alt="Yuk, Semangat! Kamu pasti bisa!"
                  className="-mb-[2px] hidden h-[96px] w-auto shrink-0 object-contain md:block lg:h-[106px]"
                />
              </div>

              {/* Search + Category Bar */}
              <div className="relative z-10 rounded-[18px] bg-white p-3.5 shadow-[0_6px_18px_rgba(45,100,255,0.06)]">
                <div className="flex flex-wrap items-center gap-3">
                  <label className="relative min-w-[200px] flex-1">
                    <IconTplSearch className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#9db2cc]" />
                    <input
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Cari template berdasarkan nama, topik, atau kategori..."
                      className="h-[42px] w-full rounded-[10px] border border-[#dce7f6] pl-10 pr-4 font-display text-[13px] font-medium text-[#172977] placeholder:text-[#9db2cc] focus:border-[#2d64ff] focus:outline-none"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      navigate('/teacher/quizzes/new')
                    }}
                    className="inline-flex h-[42px] items-center gap-1.5 rounded-[10px] px-4 font-display text-[13px] font-bold text-white shadow-sm hover:opacity-95"
                    style={{ backgroundImage: 'linear-gradient(90deg, #2193ff 0%, #007bff 100%)' }}
                  >
                    <IconPlus className="size-4" />
                    <span>Buat Template</span>
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {CATEGORIES.map(({ key, icon: Icon }) => {
                    const active = selectedCat === key
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setSelectedCat(key)}
                        className={`inline-flex h-[36px] items-center gap-1.5 rounded-[10px] border px-3.5 font-display text-[12px] font-semibold transition-colors ${
                          active
                            ? 'border-[#2d64ff] bg-[#2d64ff] text-white'
                            : 'border-[#e6edfa] bg-white text-[#172977] hover:bg-[#f4f7ff]'
                        }`}
                      >
                        {Icon && <Icon className="size-4 shrink-0" />}
                        <span>{key}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </section>

            {/* Featured Templates Section */}
            {featuredTemplates.length > 0 && (
              <section className="relative overflow-hidden rounded-[20px] bg-white p-5 shadow-[0_6px_18px_rgba(23,41,119,0.06)]">
                <IconTplSectionWave className="pointer-events-none absolute right-0 top-0 h-[95px] w-[230px] opacity-35" />

                <div className="relative z-10 flex items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-[17px] font-bold text-[#172977]">
                      Template Unggulan
                    </h2>
                    <p className="font-display text-[12px] font-medium text-[#6b89d2]">
                      Template pilihan untuk memulai pembelajaran dengan lebih mudah.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedCat('Semua')}
                    className="font-display text-[12px] font-bold text-[#007fff] hover:underline"
                  >
                    Lihat Semua
                  </button>
                </div>

                <div className="relative z-10 mt-4 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                  {featuredTemplates.map((tpl) => renderTemplateCard(tpl, false))}
                </div>
              </section>
            )}

            {/* Koleksi Template Section */}
            <section className="relative overflow-hidden rounded-[20px] bg-white p-5 shadow-[0_6px_18px_rgba(23,41,119,0.06)]">
              <IconTplSectionWave className="pointer-events-none absolute right-0 top-0 h-[95px] w-[230px] opacity-35" />

              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-[17px] font-bold text-[#172977]">
                    Koleksi Template
                  </h2>
                  <p className="font-display text-[12px] font-medium text-[#6b89d2]">
                    Jelajahi semua template yang tersedia. Temukan yang paling cocok untuk kelasmu.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSortOrder((s) => (s === 'Terbaru' ? 'Populer' : 'Terbaru'))}
                  className="h-[34px] rounded-[10px] border border-[#dce7f6] bg-white/90 px-3 font-display text-[12px] font-semibold text-[#4475cf] hover:bg-[#f4f7ff]"
                >
                  {sortOrder}
                </button>
              </div>

              {visibleCollection.length === 0 ? (
                <div className="relative z-10 mt-4 rounded-[14px] bg-[#f8fbff] p-6 text-center">
                  <p className="font-display text-[14px] font-bold text-[#172977]">
                    Tidak ada template yang cocok.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCat('Semua')
                      setQuery('')
                    }}
                    className="mt-2 rounded-lg bg-[#2d64ff] px-3 py-1.5 font-display text-[12px] font-bold text-white"
                  >
                    Tampilkan Semua
                  </button>
                </div>
              ) : (
                <div className="relative z-10 mt-4 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                  {visibleCollection.map((tpl) => renderTemplateCard(tpl, true))}
                </div>
              )}
            </section>
          </div>

          {/* Right Sidebar Panels */}
          <aside className="space-y-4">
            {/* Template Saya */}
            <div className="relative overflow-hidden rounded-[18px] bg-white p-3.5 shadow-[0_6px_18px_rgba(23,41,119,0.06)]">
              <IconTplSidebarWave className="pointer-events-none absolute bottom-0 right-0 h-[75px] w-[150px] opacity-35" />

              <div
                className="relative z-10 flex items-center justify-between rounded-[13px] px-4 py-3 text-white"
                style={{ backgroundImage: 'linear-gradient(90deg, #389dff 0%, #007aff 100%)' }}
              >
                <div className="flex items-center gap-2">
                  <IconTplFileHeader className="size-[18px]" />
                  <span className="font-display text-[14px] font-bold">Template Saya</span>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/teacher/quizzes')}
                  className="font-display text-[11px] font-bold text-white/95 hover:underline"
                >
                  Lihat Semua
                </button>
              </div>

              <div className="relative z-10 mt-3 rounded-[14px] bg-[#f4f9fe] p-3.5">
                <div className="flex items-center gap-3.5">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-[#e8f2ff] text-[#2563ff]">
                    <IconTplFileTile className="size-[21px]" />
                  </span>
                  <div>
                    <p className="font-display text-[22px] font-bold leading-none text-[#172977]">5</p>
                    <p className="mt-1 font-display text-[11px] font-medium text-[#697693]">
                      Template yang kamu buat
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('/teacher/quizzes')}
                className="relative z-10 mt-3 h-[39px] w-full rounded-[10px] font-display text-[14px] font-bold text-white hover:opacity-95"
                style={{ backgroundImage: 'linear-gradient(90deg, #2193ff 0%, #007bff 100%)' }}
              >
                Kelola Template
              </button>
            </div>

            {/* Tips Menggunakan Template */}
            <div className="relative overflow-hidden rounded-[18px] bg-white p-4 pb-5 shadow-[0_6px_18px_rgba(23,41,119,0.06)]">
              <IconTplSidebarWave className="pointer-events-none absolute bottom-0 right-0 h-[75px] w-[150px] opacity-30" />

              <div className="relative z-10 flex items-center gap-2">
                <IconTplLightbulb className="size-[18px] shrink-0 text-[#2563ff]" />
                <h3 className="font-display text-[14px] font-bold text-[#172977]">
                  Tips Menggunakan Template
                </h3>
              </div>

              <ul className="relative z-10 mt-3.5 space-y-3">
                {[
                  'Pilih template yang sesuai dengan tujuan pembelajaran.',
                  'Kamu bisa mengedit template sesuai kebutuhan.',
                  'Gunakan gambar dan media untuk hasil yang lebih menarik.',
                ].map((tip, idx) => (
                  <li
                    key={tip}
                    className={`flex items-start gap-2.5 ${
                      idx === 1 ? 'pr-16' : idx === 2 ? 'pr-[78px]' : 'pr-2'
                    }`}
                  >
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#e8f2ff] font-display text-[11px] font-bold text-[#2563ff]">
                      {idx + 1}
                    </span>
                    <span className="font-display text-[12px] font-medium leading-snug text-[#697693]">
                      {tip}
                    </span>
                  </li>
                ))}
              </ul>

              <img
                src={boySmilingBustImg}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 right-1 z-10 h-[99px] w-[80px] object-contain"
              />
            </div>

            {/* Template Terakhir */}
            <div className="relative overflow-hidden rounded-[18px] bg-white p-4 shadow-[0_6px_18px_rgba(23,41,119,0.06)]">
              <IconTplSidebarWave className="pointer-events-none absolute bottom-0 right-0 h-[75px] w-[150px] opacity-35" />

              <div className="relative z-10 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <IconEditorClock className="size-[17px] text-[#2563ff]" />
                  <h3 className="font-display text-[14px] font-bold text-[#172977]">
                    Template Terakhir
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCat('Semua')}
                  className="font-display text-[11px] font-semibold text-[#007fff] hover:underline"
                >
                  Lihat Semua
                </button>
              </div>

              <div className="relative z-10 mt-3.5 space-y-2.5">
                {MOCK_QUIZ_TEMPLATES.slice(0, 4).map((recent) => {
                  const meta = SUBJECT_META[recent.subject]
                  const SubjectIcon = meta.icon
                  return (
                    <button
                      key={recent.id}
                      type="button"
                      onClick={() => handleUseTemplate(recent)}
                      className="flex w-full items-center gap-3 rounded-[14px] border border-[#eef2fc] bg-white p-2.5 text-left shadow-sm transition-colors hover:border-[#2d64ff]"
                    >
                      <span
                        className={`flex size-11 shrink-0 items-center justify-center rounded-[12px] ${meta.tileBg} ${meta.iconColor}`}
                      >
                        <SubjectIcon className="size-6" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-display text-[13px] font-bold text-[#172977]">
                          {recent.title}
                        </p>
                        <p className="font-display text-[11px] font-medium text-[#697693]">
                          {recent.subject} ・ {recent.questions} soal
                        </p>
                        <p className="font-display text-[10px] font-medium text-[#8197bd]">
                          {recent.createdAgo}
                        </p>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          </aside>
        </div>
    </TeacherLayout>
  )
}
