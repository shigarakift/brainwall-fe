import { useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { QrCode, Search, Trash2 } from 'lucide-react'
import { TeacherLayout } from '@/components/layout/TeacherLayout'
import { ShareCodeQrModal, type ShareCodeTarget } from '@/components/shared/ShareCodeQrModal'
import {
  IconArrowRightFigma,
  IconEditBox,
  IconKpiDraft,
  IconKpiPlay,
  IconKpiUsers,
  IconPlayOutline,
  IconPlus,
  IconTrophyOutline,
  IconUsersSolid,
} from '@/components/teacher/FigmaIcons'
import { QuizModeThumbnail } from '@/components/teacher/QuizModeThumbnails'
import {
  MODE_DISPLAY_LABELS,
  QUIZ_MODE_PLAY_ROUTES,
  useAppData,
  type QuizModeRoute,
} from '@/context/AppDataContext'
import { usePreview } from '@/context/PreviewContext'

const ALL_QUIZ_MODES: QuizModeRoute[] = [
  'pilihan-ganda',
  'benar-salah',
  'isian-singkat',
  'cocokkan-pasangan',
  'susun-kata',
  'cari-kata',
  'puzzle-gambar',
]

export function TeacherQuizzesPage() {
  const navigate = useNavigate()
  const { showToast, openMascotDialog } = usePreview()
  const { quizzes, classes, createQuiz, deleteQuiz } = useAppData()
  const [activeTab, setActiveTab] = useState<'game' | 'class'>('game')
  const [query, setQuery] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [shareTarget, setShareTarget] = useState<ShareCodeTarget | null>(null)

  const [newTitle, setNewTitle] = useState('')
  const [newModeId, setNewModeId] = useState<QuizModeRoute>('pilihan-ganda')
  const [newClassId, setNewClassId] = useState(classes[0]?.id ?? 'informatika-x')
  const [newCategory, setNewCategory] = useState<'game' | 'class'>('game')
  const [newDurationMinutes, setNewDurationMinutes] = useState(15)

  const gameCount = quizzes.filter((q) => q.category === 'game').length
  const classCount = quizzes.filter((q) => q.category === 'class').length

  const filteredQuizzes = useMemo(() => {
    const q = query.trim().toLowerCase()
    return quizzes.filter((item) => {
      if (item.category !== activeTab) return false
      if (!q) return true
      return (
        item.title.toLowerCase().includes(q) ||
        item.modeLabel.toLowerCase().includes(q) ||
        item.className.toLowerCase().includes(q) ||
        item.statusText.toLowerCase().includes(q)
      )
    })
  }, [activeTab, query, quizzes])

  const handleCreateSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim()) {
      showToast('Judul kuis tidak boleh kosong.')
      return
    }
    const created = createQuiz({
      title: newTitle.trim(),
      modeId: newModeId,
      classId: newClassId,
      category: newCategory,
      questionCount: 1,
      durationMinutes: newDurationMinutes,
      isBlank: true,
    })
    setCreateOpen(false)
    setNewTitle('')
    showToast(`Kuis "${created.title}" siap! Sekarang silakan tulis soal pertamamu.`)
    navigate(`/teacher/quizzes/${created.modeId}/edit?quizId=${created.id}&fresh=1`)
  }

  return (
    <TeacherLayout breadcrumb="Ruang guru  /  Kuis Saya">
      <div className="mx-auto max-w-[1240px]">
        {/* Header Row */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-[28px] font-bold leading-tight text-[#101b51] sm:text-[32px]">
              Kuis Saya
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex h-[40px] items-center gap-2 rounded-[10px] bg-[#2866ff] px-4 font-display text-[14px] font-bold text-white shadow-[0_6px_14px_rgba(40,102,255,0.22)] transition-colors hover:bg-[#1e54db]"
          >
            <IconPlus className="size-[16px]" />
            <span>Buat kuis</span>
          </button>
        </div>

        {/* 3 Summary Stat Cards */}
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="relative flex h-[99px] items-center gap-4 overflow-hidden rounded-[19px] bg-white px-4 shadow-[0_4px_14px_rgba(16,27,81,0.05)]">
            <span className="flex size-[64px] shrink-0 items-center justify-center rounded-full bg-[#e5edff] text-[#1760ff]">
              <IconKpiPlay className="size-8" />
            </span>
            <div>
              <p className="font-display text-[32px] font-bold leading-none text-[#101b51]">7</p>
              <p className="mt-1 font-display text-[14px] font-semibold text-[#646d98]">
                Mode game tersedia
              </p>
            </div>
            <span className="pointer-events-none -bottom-6 -right-4 absolute h-20 w-28 rounded-tl-[60px] bg-[#a9c6fa]/45" />
          </div>

          <div className="relative flex h-[99px] items-center gap-4 overflow-hidden rounded-[19px] bg-white px-4 shadow-[0_4px_14px_rgba(16,27,81,0.05)]">
            <span className="flex size-[64px] shrink-0 items-center justify-center rounded-full bg-[#e5edff] text-[#1760ff]">
              <IconKpiDraft className="size-8" />
            </span>
            <div>
              <p className="font-display text-[32px] font-bold leading-none text-[#101b51]">
                {gameCount}
              </p>
              <p className="mt-1 font-display text-[14px] font-semibold text-[#646d98]">
                Game quiz soal aktif
              </p>
            </div>
            <span className="pointer-events-none -bottom-6 -right-4 absolute h-20 w-28 rounded-tl-[60px] bg-[#cbb4fa]/45" />
          </div>

          <div className="relative flex h-[99px] items-center gap-4 overflow-hidden rounded-[19px] bg-white px-4 shadow-[0_4px_14px_rgba(16,27,81,0.05)]">
            <span className="flex size-[64px] shrink-0 items-center justify-center rounded-full bg-[#e5edff] text-[#1760ff]">
              <IconKpiUsers className="size-8" />
            </span>
            <div>
              <p className="font-display text-[32px] font-bold leading-none text-[#101b51]">
                {classCount}
              </p>
              <p className="mt-1 font-display text-[14px] font-semibold text-[#646d98]">
                Kuis kelas terhubung
              </p>
            </div>
            <span className="pointer-events-none -bottom-6 -right-4 absolute h-20 w-28 rounded-tl-[60px] bg-[#aeeadd]/55" />
          </div>
        </div>

        {/* Section Heading + Filter Tabs + Search */}
        <div className="mt-8">
          <h2 className="font-display text-[21px] font-bold text-[#17365d] sm:text-[23px]">
            Pilih game, lanjutkan ide belajarmu
          </h2>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setActiveTab('game')}
                className={`inline-flex h-[38px] items-center gap-2 rounded-[10px] px-4 font-display text-[14px] font-bold transition-colors ${
                  activeTab === 'game'
                    ? 'bg-[#2866ff] text-white'
                    : 'bg-[#eaf2ff] text-[#2866ff] hover:bg-[#dce9ff]'
                }`}
              >
                <IconPlayOutline className="size-[16px]" />
                <span>Kuis game</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('class')}
                className={`inline-flex h-[38px] items-center gap-2 rounded-[10px] px-4 font-display text-[14px] font-bold transition-colors ${
                  activeTab === 'class'
                    ? 'bg-[#2866ff] text-white'
                    : 'bg-[#eaf2ff] text-[#2866ff] hover:bg-[#dce9ff]'
                }`}
              >
                <IconUsersSolid className="size-[16px]" />
                <span>Kuis kelas</span>
              </button>
            </div>

            <label className="relative block w-full sm:w-[340px] lg:w-[410px]">
              <Search className="pointer-events-none absolute left-4 top-1/2 size-[17px] -translate-y-1/2 text-[#5b6987]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari kuis berdasarkan judul…"
                className="h-[44px] w-full rounded-[16px] border border-[#dce7f6] bg-white pl-11 pr-4 font-display text-[14px] font-medium text-[#101b51] placeholder:text-[#646d98] focus:border-[#2866ff] focus:outline-none"
              />
            </label>
          </div>
        </div>

        {/* Cards Grid + Promo Card */}
        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredQuizzes.map((quiz) => (
            <article
              key={quiz.id}
              className="flex items-center gap-3.5 rounded-[18px] bg-white p-3.5 shadow-[0_6px_16px_rgba(16,27,81,0.06)] transition-transform hover:-translate-y-0.5"
            >
              <QuizModeThumbnail kind={quiz.thumbnailKey} />

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="truncate font-display text-[19px] font-extrabold leading-tight text-[#17365d]">
                    {quiz.title}
                  </h3>
                  <button
                    type="button"
                    aria-label={`Hapus ${quiz.title}`}
                    onClick={() => {
                      openMascotDialog(
                        {
                          id: 'confirm-exit',
                          title: 'Hapus Kuis Ini?',
                          message: `Kuis "${quiz.title}" akan dihapus dari daftar kuis kamu. Lanjutkan?`,
                          primaryLabel: 'Hapus',
                          secondaryLabel: 'Batal',
                          tone: 'coral',
                        },
                        () => {
                          deleteQuiz(quiz.id)
                          openMascotDialog({
                            id: 'success',
                            title: 'Kuis Berhasil Dihapus',
                            message: `Kuis "${quiz.title}" telah berhasil dihapus.`,
                            primaryLabel: 'Oke',
                            tone: 'mint',
                          })
                        },
                      )
                    }}
                    className="shrink-0 rounded-md p-1 text-[#94a3b8] transition-colors hover:bg-[#fff1f2] hover:text-[#e11d48]"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
                <p className="mt-1 truncate font-display text-[13.5px] font-semibold text-[#657994]">
                  {quiz.questionCount} soal • {quiz.durationMinutes} mnt
                </p>
                <p className="mt-0.5 truncate font-display text-[12px] font-medium text-[#657994]">
                  {quiz.className}
                </p>

                <div className="mt-2 flex items-center gap-2">
                  {quiz.statusTone === 'draft' ? (
                    <span className="inline-flex items-center rounded-[8px] bg-[#fff4db] px-2.5 py-1 font-display text-[11px] font-bold text-[#9a6300]">
                      Draf • Belum diterbitkan
                    </span>
                  ) : (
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
                      className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#eaf2ff] px-2.5 py-1 font-display text-[11.5px] font-extrabold text-[#2866ff] transition-colors hover:bg-[#dbe8ff]"
                      title="Tampilkan Kode & QR Kuis"
                    >
                      <QrCode className="size-3.5" />
                      <span>Kode: {quiz.gameCode}</span>
                    </button>
                  )}
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <Link
                    to={`/teacher/quizzes/${quiz.modeId}/edit?quizId=${quiz.id}`}
                    className="inline-flex h-[34px] flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-[#eaf2ff] font-display text-[13px] font-bold text-[#2866ff] transition-colors hover:bg-[#dbe9ff]"
                  >
                    <IconEditBox className="size-[15px]" />
                    <span>Edit Soal</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      if (quiz.category === 'game') {
                        navigate(QUIZ_MODE_PLAY_ROUTES[quiz.modeId] ?? `/teacher/quizzes/${quiz.modeId}/preview`)
                        return
                      }
                      showToast(`Membuka kuis kelas "${quiz.title}"`)
                      navigate('/teacher/class-quizzes')
                    }}
                    className="inline-flex h-[34px] flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-[#2866ff] font-display text-[13px] font-bold text-white transition-colors hover:bg-[#1e54db]"
                  >
                    <IconPlayOutline className="size-[15px]" />
                    <span>{quiz.category === 'game' ? 'Coba' : 'Buka'}</span>
                  </button>
                </div>
              </div>
            </article>
          ))}

          {/* Promo Banner Card in Grid */}
          {activeTab === 'game' && (
            <div
              className="relative flex flex-col justify-between gap-4 overflow-hidden rounded-[20px] p-5 shadow-[0_6px_16px_rgba(33,103,255,0.09)] md:col-span-2"
              style={{ backgroundImage: 'linear-gradient(125deg, #e7eefc 0%, #dce8fc 100%)' }}
            >
              <span className="pointer-events-none -right-6 -bottom-10 absolute h-36 w-64 rounded-tl-[90px] bg-[#cfdefa]/80" />
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="pointer-events-none absolute right-44 top-3 size-5 text-[#ffd263]"
                fill="currentColor"
              >
                <path d="M12 2L14.3 9.7L22 12L14.3 14.3L12 22L9.7 14.3L2 12L9.7 9.7L12 2Z" />
              </svg>

              <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <span className="flex size-[64px] shrink-0 items-center justify-center rounded-full bg-[#eef4ff] text-[#1760ff]">
                    <IconPlus className="size-6" />
                  </span>
                  <div>
                    <h3 className="font-display text-[20px] font-bold text-[#101b51]">
                      Ide baru untuk kelasmu?
                    </h3>
                    <p className="mt-0.5 font-display text-[14px] font-medium text-[#646d98]">
                      Pilih salah satu dari 7 game dan mulai susun pertanyaan.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setCreateOpen(true)}
                  className="inline-flex h-[40px] items-center gap-2 rounded-[13px] px-5 font-display text-[14px] font-bold text-white shadow-[0_6px_14px_rgba(33,103,255,0.25)] transition-opacity hover:opacity-95"
                  style={{ backgroundImage: 'linear-gradient(90deg, #2167ff 0%, #285cf7 100%)' }}
                >
                  <IconPlus className="size-4" />
                  <span>Buat kuis</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Empty State if Search Misses */}
        {filteredQuizzes.length === 0 && (
          <div className="mt-5 rounded-[18px] bg-white p-8 text-center shadow-sm">
            <p className="font-display text-[16px] font-bold text-[#101b51]">
              Tidak ada kuis yang cocok dengan &quot;{query}&quot;
            </p>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="mt-3 rounded-[10px] bg-[#eaf2ff] px-4 py-2 font-display text-[13px] font-bold text-[#2866ff]"
            >
              Reset pencarian
            </button>
          </div>
        )}

        {/* Bottom Class Quizzes Shortcut Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-[19px] bg-white px-5 py-4 shadow-[0_6px_16px_rgba(16,27,81,0.06)]">
          <div className="flex items-center gap-4">
            <IconTrophyOutline className="size-9 shrink-0 text-[#185aff]" />
            <div>
              <h3 className="font-display text-[17px] font-bold text-[#101b51]">
                Kuis kelas aktif ({classCount} kuis)
              </h3>
              <p className="font-display text-[13px] font-medium text-[#646d98]">
                {quizzes
                  .filter((q) => q.category === 'class')
                  .slice(0, 3)
                  .map((q) => q.title)
                  .join(' • ') || 'Belum ada kuis kelas'}
              </p>
            </div>
          </div>

          <Link
            to="/teacher/class-quizzes"
            className="inline-flex h-[40px] items-center gap-2 rounded-[13px] bg-[#eaf2ff] px-4 font-display text-[14px] font-bold text-[#185aff] transition-colors hover:bg-[#dce3ff]"
          >
            <IconArrowRightFigma className="size-4 shrink-0" />
            <span>Kelola kuis kelas</span>
          </Link>
        </div>
      </div>

      {/* Create Quiz Modal */}
      {createOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-quiz-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#091846]/60 p-4 backdrop-blur-md"
        >
          <div className="w-full max-w-lg rounded-[20px] bg-white p-6 shadow-2xl">
            <h2 id="create-quiz-title" className="font-display text-[22px] font-bold text-[#101b51]">
              Buat Kuis &amp; Susun Soal
            </h2>
            <p className="mt-1 font-display text-[13px] font-medium text-[#646d98]">
              Langkah 1: Tentukan judul dan mode game. Setelah ini kamu langsung menulis soal, lalu mendapatkan Kode Game &amp; QR saat selesai.
            </p>

            <form onSubmit={handleCreateSubmit} className="mt-4 space-y-3.5">
              <div>
                <label
                  htmlFor="create-quiz-title-input"
                  className="block font-display text-[12px] font-bold text-[#334155]"
                >
                  Judul Kuis
                </label>
                <input
                  id="create-quiz-title-input"
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Contoh: Quiz Topologi Jaringan & IP"
                  className="mt-1 h-[42px] w-full rounded-[10px] border border-[#dce7f6] px-3.5 font-display text-[13.5px] font-semibold text-[#101b51] outline-none focus:border-[#2866ff]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="create-quiz-mode-select"
                    className="block font-display text-[12px] font-bold text-[#334155]"
                  >
                    Mode Game (7 Pilihan)
                  </label>
                  <select
                    id="create-quiz-mode-select"
                    value={newModeId}
                    onChange={(e) => setNewModeId(e.target.value as QuizModeRoute)}
                    className="mt-1 h-[42px] w-full rounded-[10px] border border-[#dce7f6] bg-white px-3 font-display text-[13px] font-semibold text-[#101b51] outline-none focus:border-[#2866ff]"
                  >
                    {ALL_QUIZ_MODES.map((m) => (
                      <option key={m} value={m}>
                        {MODE_DISPLAY_LABELS[m]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="create-quiz-class-select"
                    className="block font-display text-[12px] font-bold text-[#334155]"
                  >
                    Target Kelas
                  </label>
                  <select
                    id="create-quiz-class-select"
                    value={newClassId}
                    onChange={(e) => setNewClassId(e.target.value)}
                    className="mt-1 h-[42px] w-full rounded-[10px] border border-[#dce7f6] bg-white px-3 font-display text-[13px] font-semibold text-[#101b51] outline-none focus:border-[#2866ff]"
                  >
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="create-quiz-category-select"
                    className="block font-display text-[12px] font-bold text-[#334155]"
                  >
                    Kategori Kuis
                  </label>
                  <select
                    id="create-quiz-category-select"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as 'game' | 'class')}
                    className="mt-1 h-[42px] w-full rounded-[10px] border border-[#dce7f6] bg-white px-2.5 font-display text-[13px] font-semibold text-[#101b51] outline-none focus:border-[#2866ff]"
                  >
                    <option value="game">Kuis Game</option>
                    <option value="class">Kuis Kelas</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="create-quiz-duration-input"
                    className="block font-display text-[12px] font-bold text-[#334155]"
                  >
                    Durasi (Menit)
                  </label>
                  <input
                    id="create-quiz-duration-input"
                    type="number"
                    min={1}
                    max={120}
                    value={newDurationMinutes}
                    onChange={(e) => setNewDurationMinutes(Number(e.target.value) || 15)}
                    className="mt-1 h-[42px] w-full rounded-[10px] border border-[#dce7f6] px-3 font-display text-[13px] font-semibold text-[#101b51] outline-none focus:border-[#2866ff]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="h-10 rounded-[10px] bg-[#eaf2ff] px-4 font-display text-[13px] font-bold text-[#2866ff]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-[#2866ff] px-5 font-display text-[13px] font-bold text-white shadow-sm hover:bg-[#1e54db]"
                >
                  <span>Lanjut Susun Soal →</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ShareCodeQrModal target={shareTarget} onClose={() => setShareTarget(null)} />
    </TeacherLayout>
  )
}
