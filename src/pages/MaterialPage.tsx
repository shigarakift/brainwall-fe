import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  BookOpen,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Gamepad2,
  Image as ImageIcon,
  Layers,
  Lightbulb,
  Play,
  Sparkles,
  Video,
  X,
} from 'lucide-react'
import { PublicHeader } from '@/components/layout/PublicHeader'
import { PublicFooter } from '@/components/layout/PublicFooter'
import { StudentPageBackdrop } from '@/components/layout/StudentPageBackdrop'
import { MaterialIllustration } from '@/components/student/StudentIllustrations'
import { useAppData } from '@/context/AppDataContext'
import { usePreview } from '@/context/PreviewContext'
import type { QuizGameModeId } from '@/data/mockPart4'

const MODE_PLAY_PATHS: Record<QuizGameModeId, string> = {
  'pilihan-ganda': '/play/quiz',
  'benar-salah': '/play/true-false',
  'isian-singkat': '/play/short-answer',
  'cocokkan-pasangan': '/play/matching',
  'susun-kata': '/play/word-order',
  'cari-kata': '/play/word-search',
  'puzzle-gambar': '/play/puzzle-modal',
}

export function MaterialPage() {
  const { classId, materialId } = useParams<{ classId?: string; materialId?: string }>()
  const { showToast } = usePreview()
  const {
    materials,
    classes,
    readingProgress,
    markSectionStudied,
    toggleSectionBookmark,
  } = useAppData()

  const cls = classes.find((c) => c.id === classId) ?? classes[0]!
  const material =
    materials.find((m) => m.id === materialId) ??
    materials.find((m) => m.classId === cls.id) ??
    materials[0]!

  const [activeIndex, setActiveIndex] = useState(0)
  const [mediaModalOpen, setMediaModalOpen] = useState(false)

  const sections = material.sections
  const totalSections = sections.length
  const safeIdx = Math.min(activeIndex, Math.max(0, totalSections - 1))
  const currentSection = sections[safeIdx] ?? sections[0]

  const progressEntry = readingProgress[material.id] ?? {
    studiedSectionIds: [],
    bookmarkedSectionIds: [],
  }
  const studiedIds = progressEntry.studiedSectionIds
  const bookmarkedIds = progressEntry.bookmarkedSectionIds
  const studiedCount = studiedIds.length
  const progressPercent = totalSections > 0 ? Math.round((studiedCount / totalSections) * 100) : 0
  const isBookmarked = currentSection ? bookmarkedIds.includes(currentSection.id) : false

  // Reset active section when switching material & mark first section studied automatically
  useEffect(() => {
    setActiveIndex(0)
    const first = material.sections[0]
    if (first) {
      markSectionStudied(material.id, first.id)
    }
  }, [material.id, material.sections, markSectionStudied])

  const goToIndex = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(totalSections - 1, nextIdx))
    setActiveIndex(clamped)
    const target = sections[clamped]
    if (target) {
      markSectionStudied(material.id, target.id)
    }
  }

  const handleToggleBookmark = () => {
    if (!currentSection) return
    const nextState = toggleSectionBookmark(material.id, currentSection.id)
    showToast(
      nextState
        ? `Sub-materi ${currentSection.code} (${currentSection.shortTitle}) ditandai untuk dipelajari ulang.`
        : `Tanda dihapus dari sub-materi ${currentSection.code}.`,
    )
  }

  const handleCompleteMaterial = () => {
    if (currentSection) {
      markSectionStudied(material.id, currentSection.id)
    }
    showToast(`Selamat! Modul "${material.title}" telah ditandai selesai dipelajari.`)
  }

  const linkedPlayPath = MODE_PLAY_PATHS[material.linkedQuizMode] ?? '/play/quiz'

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-[#faf9ff] text-[#292960]">
      <PublicHeader />

      <StudentPageBackdrop>
        <main className="mx-auto max-w-[1440px] px-4 pb-20 pt-8 sm:px-8 lg:px-[85px] lg:pt-12">
          {/* Back Link */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to={`/classes/${cls.id}`}
              className="inline-flex items-center gap-1.5 font-display text-[15px] font-bold text-brand hover:underline"
            >
              <ChevronLeft className="size-4" />
              <span>Kembali ke {cls.name}</span>
            </Link>

            <Link
              to="/portal"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-4 py-1.5 font-display text-[13px] font-bold text-[#246bfd] shadow-xs hover:bg-white"
            >
              <span>Beranda Murid</span>
            </Link>
          </div>

          {/* Material Identity Banner */}
          <section className="mt-5 flex flex-col gap-5 rounded-[18px] bg-[#f0ecff] p-6 sm:flex-row sm:items-center sm:justify-between sm:gap-7 sm:px-7">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-7">
              <MaterialIllustration className="h-[112px] w-[200px] shrink-0 sm:h-[140px] sm:w-[250px]" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex h-[28px] items-center gap-1.5 rounded-[8px] bg-white/85 px-3 font-display text-[13px] font-bold text-[#6150aa]">
                    <BookOpen className="size-3.5" />
                    <span>{material.babLabel} • Materi Pembelajaran</span>
                  </span>
                  <span className="inline-flex h-[28px] items-center gap-1 rounded-[8px] bg-white/70 px-3 font-display text-[12.5px] font-semibold text-[#475569]">
                    <Clock className="size-3.5 text-[#6150aa]" />
                    <span>±{material.estimatedMinutes} menit</span>
                  </span>
                </div>
                <h1 className="mt-2.5 font-display text-[24px] font-bold leading-snug text-[#292960] sm:text-[30px]">
                  {material.title}
                </h1>
                <p className="mt-1.5 max-w-2xl font-display text-[14.5px] font-medium text-[#3e4279]">
                  {material.description}
                </p>
                <p className="mt-2 font-display text-[13.5px] font-semibold text-[#5b5e94]">
                  {cls.name} &nbsp;•&nbsp; {cls.school} &nbsp;•&nbsp; {cls.teacher}
                </p>
              </div>
            </div>
          </section>

          {/* Progress Card */}
          <section className="mt-8 flex flex-col justify-between gap-4 rounded-[18px] bg-surface p-4 sm:flex-row sm:items-center sm:p-5 sm:px-6">
            <div className="min-w-0 flex-1">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <p className="font-display text-[16px] font-bold text-[#292960] sm:text-[17px]">
                  Progres belajar materimu
                </p>
                <p className="tabular font-display text-[13.5px] font-bold text-[#3e4279] sm:text-[15px]">
                  {studiedCount} / {totalSections} sub-materi ({progressPercent}%)
                </p>
              </div>
              <div className="mt-3 h-2.5 w-full overflow-hidden rounded-[6px] bg-[#eae5fa]">
                <div
                  className="h-full rounded-[6px] bg-[#246bfd] transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center">
              <button
                type="button"
                onClick={handleToggleBookmark}
                className={`inline-flex h-[44px] w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] px-3 font-display text-[13.5px] font-bold transition-colors sm:h-[46px] sm:w-auto sm:min-w-[140px] sm:px-4 sm:text-[14.5px] ${
                  isBookmarked
                    ? 'bg-brand text-white hover:bg-brand-hover'
                    : 'bg-[#eef1ff] text-brand hover:bg-[#e1e7ff]'
                }`}
              >
                <Bookmark className={`size-4 shrink-0 ${isBookmarked ? 'fill-current' : ''}`} />
                <span>{isBookmarked ? 'Ditandai' : 'Tandai Topik'}</span>
              </button>

              <Link
                to={linkedPlayPath}
                className="inline-flex h-[44px] w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] bg-[#148a52] px-3 font-display text-[13.5px] font-bold text-white shadow-xs transition-colors hover:bg-[#0f6d40] sm:h-[46px] sm:w-auto sm:px-5 sm:text-[14.5px]"
              >
                <Gamepad2 className="size-4 shrink-0" />
                <span>Uji Pemahaman</span>
              </Link>
            </div>
          </section>

          {/* 2-Column Structured Lesson Reader */}
          <section className="mt-8 grid items-start gap-[30px] lg:grid-cols-[320px_minmax(0,1fr)]">
            {/* Left Sub-Materi Index */}
            <aside className="flex max-h-[620px] min-w-0 flex-col rounded-[18px] bg-surface p-4 sm:p-5 lg:sticky lg:top-6 lg:max-h-[calc(100dvh-140px)]">
              <div className="flex shrink-0 items-center justify-between px-2">
                <h2 className="font-display text-[20px] font-bold text-[#292960]">
                  Daftar Sub-Materi
                </h2>
                <span className="rounded-full bg-[#eef1ff] px-2.5 py-0.5 font-display text-[11px] font-bold text-brand">
                  {totalSections} bagian
                </span>
              </div>

              <ul className="mt-4 min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-1.5">
                {sections.map((item, idx) => {
                  const isActive = idx === safeIdx
                  const isMarked = bookmarkedIds.includes(item.id)
                  const isStudied = studiedIds.includes(item.id)
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => goToIndex(idx)}
                        className={`flex min-h-[46px] w-full items-center justify-between gap-2 rounded-[10px] px-3 py-2 text-left transition-colors ${
                          isActive
                            ? 'bg-[#eef1ff] font-bold text-brand'
                            : 'font-medium text-[#3e4279] hover:bg-[#f6f5ff]'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            className={`tabular flex size-6 shrink-0 items-center justify-center rounded-md font-display text-[12px] font-bold ${
                              isActive
                                ? 'bg-brand text-white'
                                : isStudied
                                  ? 'bg-[#e6fbf0] text-[#148a52]'
                                  : 'bg-[#f1f3f9] text-[#79769f]'
                            }`}
                          >
                            {isStudied && !isActive ? '✓' : item.code}
                          </span>
                          <span className="truncate font-display text-[15px]">
                            {item.shortTitle}
                          </span>
                        </div>
                        {isMarked && (
                          <Bookmark className="size-3.5 shrink-0 fill-current text-brand" />
                        )}
                      </button>
                    </li>
                  )
                })}
              </ul>

              {/* Linked Quiz Card inside sidebar */}
              <div className="mt-5 shrink-0 rounded-[14px] border border-[#dce8fc] bg-gradient-to-br from-[#eef4ff] to-[#e4ecff] p-4">
                <div className="flex items-center gap-2 text-[#246bfd]">
                  <Sparkles className="size-4" />
                  <span className="font-display text-[11px] font-bold uppercase tracking-wider">
                    Latihan Terkait
                  </span>
                </div>
                <p className="mt-1.5 font-display text-[14px] font-bold text-[#172977]">
                  {material.linkedQuizTitle}
                </p>
                <p className="mt-1 font-display text-[12px] font-medium text-[#5b6987]">
                  Sudah paham konsep di modul ini? Langsung tantang dirimu di arena game quiz!
                </p>
                <Link
                  to={linkedPlayPath}
                  className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-[10px] bg-brand py-2.5 font-display text-[13px] font-bold text-white transition-colors hover:bg-brand-hover"
                >
                  <Play className="size-3.5" />
                  <span>Mainkan Game Quiz</span>
                </Link>
              </div>
            </aside>

            {/* Right Active Lesson Article */}
            {currentSection ? (
              <article className="flex min-w-0 flex-col justify-between rounded-[18px] bg-surface p-6 sm:p-8">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex h-[28px] items-center gap-1.5 rounded-[8px] bg-[#f0ecff] px-3 font-display text-[13.5px] font-bold text-[#6150aa]">
                      <Layers className="size-3.5" />
                      <span>
                        Sub-materi {safeIdx + 1} dari {totalSections}
                      </span>
                    </span>

                    {currentSection.mediaTitle && (
                      <button
                        type="button"
                        onClick={() => setMediaModalOpen(true)}
                        className="inline-flex h-[32px] items-center gap-1.5 rounded-full border border-[#d6e2ff] bg-[#f4f8ff] px-3.5 font-display text-[12px] font-bold text-[#246bfd] transition-colors hover:bg-[#e7f0ff]"
                      >
                        {currentSection.mediaType === 'video' ? (
                          <Video className="size-3.5" />
                        ) : (
                          <ImageIcon className="size-3.5" />
                        )}
                        <span>
                          {currentSection.mediaTitle} ({currentSection.mediaDuration})
                        </span>
                      </button>
                    )}
                  </div>

                  <h2 className="mt-5 font-display text-[25px] font-bold leading-snug text-[#292960] sm:text-[29px]">
                    {currentSection.heading}
                  </h2>

                  {/* Ringkasan Inti Box */}
                  <div className="mt-5 rounded-[16px] border border-[#e3dcff] bg-[#f5f2ff] p-5 sm:px-6">
                    <p className="font-display text-[11px] font-bold uppercase tracking-wider text-[#6150aa]">
                      Inti Pembahasan
                    </p>
                    <p className="mt-1.5 font-display text-[17px] font-bold leading-relaxed text-[#292960] sm:text-[18.5px]">
                      {currentSection.summary}
                    </p>
                  </div>

                  {/* Uraian Materi Lengkap */}
                  <div className="mt-6 space-y-4">
                    {currentSection.content.split('\n\n').map((para, pIdx) => (
                      <p
                        key={pIdx}
                        className="whitespace-pre-line font-display text-[15.5px] font-medium leading-[1.75] text-[#35396a] sm:text-[16px]"
                      >
                        {para}
                      </p>
                    ))}
                  </div>

                  {/* Poin-Poin Penting */}
                  {currentSection.keyPoints.length > 0 && (
                    <div className="mt-6 rounded-[14px] border border-[#dbe7ff] bg-[#f7faff] p-5">
                      <h3 className="flex items-center gap-2 font-display text-[16px] font-bold text-[#172977]">
                        <CheckCircle2 className="size-4 text-[#246bfd]" />
                        <span>Poin Penting untuk Diingat</span>
                      </h3>
                      <ul className="mt-3 space-y-2">
                        {currentSection.keyPoints.map((pt, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-2.5 font-display text-[14.5px] font-medium leading-relaxed text-[#334155]"
                          >
                            <span className="mt-1.5 size-2 shrink-0 rounded-full bg-[#246bfd]" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Extra Teacher Blocks (if added in Teacher Editor) */}
                  {currentSection.extraBlocks.length > 0 && (
                    <div className="mt-6 space-y-3">
                      {currentSection.extraBlocks.map((block) => (
                        <div
                          key={block.id}
                          className="rounded-[14px] border border-[#e4e8f7] bg-white p-4 shadow-2xs"
                        >
                          <div className="flex items-center gap-2">
                            <span className="rounded-md bg-[#eef2ff] px-2 py-0.5 font-display text-[10.5px] font-bold uppercase text-[#246bfd]">
                              {block.type}
                            </span>
                            <h4 className="font-display text-[14.5px] font-bold text-[#172977]">
                              {block.title}
                            </h4>
                          </div>
                          <p className="mt-1.5 whitespace-pre-line font-display text-[14px] font-medium leading-relaxed text-[#475569]">
                            {block.body}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Callout / Catatan Belajar */}
                  {currentSection.calloutNote && (
                    <div className="mt-6 rounded-[14px] border border-[#ffe6a7] bg-[#fffbeb] p-5">
                      <h3 className="flex items-center gap-2 font-display text-[16px] font-bold text-[#92400e]">
                        <Lightbulb className="size-4 text-[#d97706]" />
                        <span>{currentSection.calloutTitle || 'Catatan Belajar'}</span>
                      </h3>
                      <p className="mt-2 whitespace-pre-line font-display text-[14.5px] font-medium leading-[1.6] text-[#78350f]">
                        {currentSection.calloutNote}
                      </p>
                    </div>
                  )}
                </div>

                {/* Navigation Footer */}
                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#efeefe] pt-5">
                  <button
                    type="button"
                    disabled={safeIdx === 0}
                    onClick={() => goToIndex(safeIdx - 1)}
                    className="inline-flex h-[46px] min-w-[148px] items-center justify-center gap-1.5 rounded-[10px] bg-[#eef1ff] px-5 font-display text-[15px] font-bold text-brand transition-colors hover:bg-[#e1e7ff] disabled:opacity-45 sm:min-w-[180px]"
                  >
                    <ChevronLeft className="size-4" />
                    <span>Sebelumnya</span>
                  </button>

                  <span className="tabular font-display text-[15px] font-bold text-[#3e4279]">
                    {safeIdx + 1} / {totalSections}
                  </span>

                  {safeIdx < totalSections - 1 ? (
                    <button
                      type="button"
                      onClick={() => goToIndex(safeIdx + 1)}
                      className="inline-flex h-[46px] min-w-[148px] items-center justify-center gap-1.5 rounded-[10px] bg-brand px-5 font-display text-[15px] font-bold text-white transition-colors hover:bg-brand-hover sm:min-w-[200px]"
                    >
                      <span>Selanjutnya</span>
                      <ChevronRight className="size-4" />
                    </button>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={handleCompleteMaterial}
                        className="inline-flex h-[46px] items-center justify-center gap-1.5 rounded-[10px] bg-[#e6fbf0] px-5 font-display text-[14.5px] font-bold text-[#148a52] transition-colors hover:bg-[#d2f7e4]"
                      >
                        <CheckCircle2 className="size-4" />
                        <span>Tandai Selesai</span>
                      </button>
                      <Link
                        to={linkedPlayPath}
                        className="inline-flex h-[46px] items-center justify-center gap-1.5 rounded-[10px] bg-brand px-5 font-display text-[14.5px] font-bold text-white transition-colors hover:bg-brand-hover"
                      >
                        <Gamepad2 className="size-4" />
                        <span>Lanjut Game Quiz</span>
                      </Link>
                    </div>
                  )}
                </div>
              </article>
            ) : (
              <div className="rounded-[18px] bg-surface p-8 text-center">
                <p className="font-display text-[16px] font-bold text-[#292960]">
                  Modul ini belum memiliki sub-materi.
                </p>
              </div>
            )}
          </section>
        </main>
      </StudentPageBackdrop>

      {/* Media Pendukung Modal Preview */}
      {mediaModalOpen && currentSection && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#101b51]/45 p-4 backdrop-blur-[2px]"
        >
          <div className="w-full max-w-xl rounded-[22px] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#eef2ff] px-2.5 py-0.5 font-display text-[11px] font-bold uppercase text-[#246bfd]">
                  {currentSection.mediaType} • {currentSection.mediaDuration}
                </span>
                <h3 className="mt-2 font-display text-[19px] font-extrabold text-[#172977]">
                  {currentSection.mediaTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setMediaModalOpen(false)}
                className="flex size-8 items-center justify-center rounded-full bg-[#f1f5f9] text-[#475569] hover:bg-[#e2e8f0]"
                aria-label="Tutup media"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-4 flex aspect-video flex-col items-center justify-center rounded-2xl border border-[#dce8fc] bg-gradient-to-br from-[#eef5ff] to-[#e0ecff] p-6 text-center">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-[#246bfd] text-white shadow-lg">
                {currentSection.mediaType === 'video' ? (
                  <Video className="size-7" />
                ) : (
                  <ImageIcon className="size-7" />
                )}
              </span>
              <p className="mt-4 font-display text-[15px] font-bold text-[#172977]">
                Pratinjau Media Interaktif ({currentSection.mediaType})
              </p>
              <p className="mt-1 max-w-md font-display text-[12.5px] font-medium text-[#526580]">
                {currentSection.summary}
              </p>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setMediaModalOpen(false)}
                className="rounded-xl bg-[#246bfd] px-5 py-2 font-display text-[13px] font-bold text-white hover:bg-[#1a56d6]"
              >
                Tutup Pratinjau
              </button>
            </div>
          </div>
        </div>
      )}

      <PublicFooter />
    </div>
  )
}
