import { useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Check, Copy, Trash2, X } from 'lucide-react'
import openBookHeroSvg from '@/assets/teacher/open-book-hero.svg'
import { TeacherLayout } from '@/components/layout/TeacherLayout'
import {
  IconArrowRightNarrow,
  IconBookChapter,
  IconCardCornerWave,
  IconDraftBannerWave,
  IconEditPencil,
  IconEyeOutline,
  IconHeroBannerWave,
  IconHistoryRevision,
  IconMoreDots,
  IconPlus,
  IconSearchBlue,
  IconShareSolid,
} from '@/components/teacher/FigmaIcons'
import {
  type MaterialAccent,
  type QuizModeRoute,
  useAppData,
} from '@/context/AppDataContext'
import { usePreview } from '@/context/PreviewContext'

const ACCENT_STYLES: Record<
  MaterialAccent,
  { boxBg: string; iconColor: string; labelColor: string; waveColor: string }
> = {
  mint: {
    boxBg: 'bg-[#d8f4ef]',
    iconColor: 'text-[#009788]',
    labelColor: 'text-[#009788]',
    waveColor: 'text-[#a6e8d6]',
  },
  purple: {
    boxBg: 'bg-[#ebe2fd]',
    iconColor: 'text-[#783df2]',
    labelColor: 'text-[#783df2]',
    waveColor: 'text-[#c6aff9]',
  },
  amber: {
    boxBg: 'bg-[#fff0da]',
    iconColor: 'text-[#c88430]',
    labelColor: 'text-[#c88430]',
    waveColor: 'text-[#ffda9d]',
  },
  blue: {
    boxBg: 'bg-[#dfeafd]',
    iconColor: 'text-[#2174ff]',
    labelColor: 'text-[#2174ff]',
    waveColor: 'text-[#a7cef9]',
  },
}

const QUIZ_MODES: { id: QuizModeRoute; label: string }[] = [
  { id: 'pilihan-ganda', label: 'Pilihan Ganda' },
  { id: 'benar-salah', label: 'Benar atau Salah' },
  { id: 'isian-singkat', label: 'Isian Singkat' },
  { id: 'cocokkan-pasangan', label: 'Cocokkan Pasangan' },
  { id: 'susun-kata', label: 'Susun Kata' },
  { id: 'cari-kata', label: 'Cari Kata' },
  { id: 'puzzle-gambar', label: 'Puzzle Gambar' },
]

export function TeacherMaterialsPage() {
  const navigate = useNavigate()
  const { showToast, openMascotDialog } = usePreview()
  const {
    materials,
    classes,
    createMaterial,
    updateMaterial,
    duplicateMaterial,
    deleteMaterial,
  } = useAppData()

  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'Semua' | 'Terbit' | 'Draf'>('Semua')
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)

  const [newTitle, setNewTitle] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [newClassId, setNewClassId] = useState(classes[0]?.id ?? 'informatika-x')
  const [newQuizMode, setNewQuizMode] = useState<QuizModeRoute>('pilihan-ganda')

  const visibleMaterials = useMemo(() => {
    const q = query.trim().toLowerCase()
    return materials.filter((m) => {
      if (statusFilter !== 'Semua' && m.status !== statusFilter) return false
      if (!q) return true
      return (
        m.title.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        m.babLabel.toLowerCase().includes(q) ||
        m.className.toLowerCase().includes(q)
      )
    })
  }, [materials, query, statusFilter])

  const latestDraft = materials.find((m) => m.status === 'Draf') ?? materials[0]
  const shareUrl = `https://brainwall.id/classes/${classes[0]?.id ?? 'informatika-x'}`

  const handleCopyShare = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
    } catch {
      // ignore clipboard restriction
    }
    setCopiedLink(true)
    showToast(`Link wadah materi disalin: ${shareUrl}`)
    window.setTimeout(() => setCopiedLink(false), 1800)
  }

  const handleCreateSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim()) {
      showToast('Masukkan judul modul materi terlebih dahulu.')
      return
    }
    const created = createMaterial({
      title: newTitle,
      description: newDesc,
      classId: newClassId,
      linkedQuizMode: newQuizMode,
    })
    setCreateOpen(false)
    setNewTitle('')
    setNewDesc('')
    showToast(`Materi "${created.title}" siap diedit.`)
    navigate(`/teacher/materials/${created.id}/edit`)
  }

  return (
    <TeacherLayout breadcrumb="Ruang guru  /  Materi Saya">
      <div className="mx-auto max-w-[1240px]">
        {/* Header Row */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-[28px] font-bold leading-tight text-[#24225d] sm:text-[34px]">
              Materi Saya
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex h-[44px] items-center gap-2 rounded-[12px] bg-[#2563ff] px-5 font-display text-[14px] font-bold text-white shadow-[0_6px_14px_rgba(37,99,255,0.22)] transition-colors hover:bg-[#1b52db]"
          >
            <IconPlus className="size-[16px]" />
            <span>Buat materi</span>
          </button>
        </div>

        {/* Top Hero Banner */}
        <section
          className="relative mt-6 overflow-visible rounded-[24px] px-6 py-6 text-white shadow-[0_10px_24px_rgba(40,96,255,0.18)] sm:px-8"
          style={{ backgroundImage: 'linear-gradient(95deg, #2860ff 0%, #8bb8ff 100%)' }}
        >
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[24px]">
            <IconHeroBannerWave
              className="size-full opacity-25"
              preserveAspectRatio="none"
            />
          </div>

          <div className="relative z-10 flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <h2 className="font-display text-[22px] font-bold sm:text-[24px]">
                Wadah Materi Belajar Terstruktur
              </h2>
              <p className="mt-1.5 font-display text-[14px] font-medium text-white/95 sm:text-[15px]">
                {materials.length} modul tersedia &nbsp;•&nbsp; SMKN 1 Cibinong &nbsp;•&nbsp; Terhubung langsung dengan 7 Mode Game Quiz
              </p>
            </div>

            <img
              src={openBookHeroSvg}
              alt="Ilustrasi buku terbuka"
              className="hidden h-[132px] w-auto shrink-0 md:-my-8 md:block"
            />
          </div>
        </section>

        {/* Controls Bar */}
        <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-[21px] font-bold text-[#24225d] sm:text-[22px]">
              Koleksi modul materi kelas
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-[12px] bg-[#edf2ff] p-1">
              {(['Semua', 'Terbit', 'Draf'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`rounded-[9px] px-3.5 py-1.5 font-display text-[13px] font-bold transition-colors ${
                    statusFilter === tab
                      ? 'bg-[#2563ff] text-white shadow-xs'
                      : 'text-[#4e5c82] hover:text-[#151951]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <label className="relative block w-full sm:w-[270px]">
              <IconSearchBlue className="pointer-events-none absolute left-4 top-1/2 size-[20px] -translate-y-1/2 text-[#1355ff]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari judul atau kelas..."
                className="h-[46px] w-full rounded-[10px] border border-[#d7dcf7] bg-[#fafaff] pl-11 pr-4 font-display text-[13px] font-medium text-[#151951] placeholder:text-[#858bad] focus:border-[#2563ff] focus:outline-none"
              />
            </label>

            <Link
              to={`/classes/${classes[0]?.id ?? 'informatika-x'}`}
              className="inline-flex h-[46px] items-center gap-2 rounded-[10px] bg-[#2563FF] px-4 font-display text-[14px] font-bold text-white shadow-sm transition-colors hover:bg-[#1d4ed8]"
            >
              <span>Buka halaman kelas</span>
              <IconArrowRightNarrow className="size-[18px] shrink-0" />
            </Link>
          </div>
        </div>

        {/* Chapters Grid */}
        {visibleMaterials.length === 0 ? (
          <div className="mt-6 rounded-[20px] border border-[#dce1ff] bg-white p-10 text-center">
            <p className="font-display text-[18px] font-bold text-[#151951]">
              Belum ada materi yang sesuai filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setStatusFilter('Semua')
              }}
              className="mt-4 h-[40px] rounded-[10px] bg-[#eef3ff] px-5 font-display text-[13px] font-bold text-[#2563ff]"
            >
              Reset pencarian
            </button>
          </div>
        ) : (
          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            {visibleMaterials.map((item) => {
              const style = ACCENT_STYLES[item.accent]
              const menuOpen = openMenuId === item.id
              return (
                <article
                  key={item.id}
                  className="relative flex flex-col gap-4 overflow-visible rounded-[20px] border border-[#d5daf5]/70 bg-white p-4 shadow-[0_6px_16px_rgba(36,34,93,0.06)] sm:flex-row sm:items-stretch"
                >
                  <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[20px]">
                    <IconCardCornerWave
                      className={`absolute bottom-0 right-0 h-[74px] w-[205px] ${style.waveColor}`}
                    />
                  </div>

                  {/* Left BAB Card */}
                  <div
                    className={`relative z-10 flex shrink-0 flex-row items-center justify-center gap-3 rounded-[15px] px-4 py-4 shadow-inner sm:w-[122px] sm:flex-col sm:py-5 ${style.boxBg}`}
                  >
                    <IconBookChapter className={`size-[52px] ${style.iconColor}`} />
                    <span className={`font-display text-[15px] font-bold ${style.labelColor}`}>
                      {item.babLabel}
                    </span>
                  </div>

                  {/* Right Content */}
                  <div className="relative z-10 flex min-w-0 flex-1 flex-col justify-between py-0.5">
                    <div>
                      <div className="relative flex items-start justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-display text-[11px] font-bold ${
                            item.status === 'Terbit'
                              ? 'bg-[#e2f6ef] text-[#007c62]'
                              : 'bg-[#fff2d6] text-[#9a6300]'
                          }`}
                        >
                          <span
                            className={`size-2 rounded-full ${
                              item.status === 'Terbit' ? 'bg-[#069877]' : 'bg-[#f59e0b]'
                            }`}
                          />
                          {item.status} • {item.className}
                        </span>

                        <button
                          type="button"
                          onClick={() => setOpenMenuId(menuOpen ? null : item.id)}
                          aria-label={`Opsi ${item.title}`}
                          className="rounded-lg p-1 text-[#494e7a] hover:bg-[#f3f4ff]"
                        >
                          <IconMoreDots className="size-5" />
                        </button>

                        {menuOpen && (
                          <div className="absolute right-0 top-8 z-30 w-48 rounded-[14px] border border-[#dce4ff] bg-white p-1.5 shadow-xl">
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null)
                                updateMaterial(item.id, {
                                  status: item.status === 'Terbit' ? 'Draf' : 'Terbit',
                                })
                                showToast(
                                  item.status === 'Terbit'
                                    ? `"${item.title}" diubah ke Draf.`
                                    : `"${item.title}" berhasil diterbitkan ke kelas.`,
                                )
                              }}
                              className="flex w-full items-center gap-2 rounded-[9px] px-3 py-2 text-left font-display text-[13px] font-bold text-[#151951] hover:bg-[#eef3ff]"
                            >
                              <Check className="size-4 text-[#2563ff]" />
                              <span>
                                {item.status === 'Terbit' ? 'Jadikan Draf' : 'Terbitkan'}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null)
                                const clone = duplicateMaterial(item.id)
                                if (clone) showToast(`Duplikat "${clone.title}" dibuat.`)
                              }}
                              className="flex w-full items-center gap-2 rounded-[9px] px-3 py-2 text-left font-display text-[13px] font-bold text-[#151951] hover:bg-[#eef3ff]"
                            >
                              <Copy className="size-4 text-[#2563ff]" />
                              <span>Duplikat Materi</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null)
                                openMascotDialog(
                                  {
                                    id: 'confirm-exit',
                                    title: 'Hapus Modul Materi?',
                                    message: `Materi "${item.title}" akan dihapus permanen dari daftar kelas. Yakin ingin melanjutkan?`,
                                    primaryLabel: 'Hapus',
                                    secondaryLabel: 'Batal',
                                    tone: 'coral',
                                  },
                                  () => {
                                    deleteMaterial(item.id)
                                    openMascotDialog({
                                      id: 'success',
                                      title: 'Materi Berhasil Dihapus',
                                      message: `Modul materi "${item.title}" telah dihapus dari daftar.`,
                                      primaryLabel: 'Oke',
                                      tone: 'mint',
                                    })
                                  },
                                )
                              }}
                              className="flex w-full items-center gap-2 rounded-[9px] px-3 py-2 text-left font-display text-[13px] font-bold text-[#e11d48] hover:bg-[#fff0f3]"
                            >
                              <Trash2 className="size-4" />
                              <span>Hapus</span>
                            </button>
                          </div>
                        )}
                      </div>

                      <h3 className="mt-2 font-display text-[18px] font-bold leading-snug text-[#151951]">
                        {item.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 font-display text-[13px] font-medium text-[#586383]">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-3">
                      <p className="font-display text-[13px] font-bold text-[#586383]">
                        {item.sections.length} sub-materi • {item.estimatedMinutes} menit
                      </p>
                      <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                        <Link
                          to={`/teacher/materials/${item.id}/edit`}
                          className="inline-flex h-[34px] items-center gap-1.5 rounded-[12px] border border-[#9ab5ff] bg-white px-3.5 font-display text-[13px] font-bold text-[#1050fa] transition-colors hover:bg-[#f2f6ff]"
                        >
                          <IconEditPencil className="size-[16px]" />
                          <span>Edit</span>
                        </Link>
                        <Link
                          to={`/classes/${item.classId}/materi/${item.id}`}
                          className="inline-flex h-[34px] items-center gap-1.5 rounded-[12px] px-4 font-display text-[13px] font-bold text-white shadow-sm transition-opacity hover:opacity-95"
                          style={{ backgroundImage: 'linear-gradient(90deg, #377cfb 0%, #1b57ff 100%)' }}
                        >
                          <IconEyeOutline className="size-[16px]" />
                          <span>Lihat</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}

        {/* Draft Revision Banner */}
        {latestDraft && (
          <section
            className="relative mt-6 flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-[21px] border border-[#dce1ff] px-6 py-4 shadow-[0_6px_14px_rgba(40,100,255,0.06)]"
            style={{ backgroundImage: 'linear-gradient(95deg, #f3f5ff 0%, #e7ecff 100%)' }}
          >
            <IconDraftBannerWave
              className="pointer-events-none absolute inset-0 size-full opacity-45"
              preserveAspectRatio="none"
            />

            <div className="relative z-10 flex items-center gap-4">
              <IconHistoryRevision className="size-[46px] shrink-0 text-[#2260ff]" />
              <div>
                <h3 className="font-display text-[18px] font-bold text-[#24225d]">
                  Lanjutkan menyusun • {latestDraft.title}
                </h3>
                <p className="mt-0.5 font-display text-[14px] font-medium text-[#586383]">
                  {latestDraft.sections.length} sub-materi • Pembaruan: {latestDraft.updatedAt}
                </p>
              </div>
            </div>

            <Link
              to={`/teacher/materials/${latestDraft.id}/edit`}
              className="relative z-10 inline-flex h-[44px] items-center justify-center rounded-[12px] bg-[#2563FF] px-5 font-display text-[14px] font-bold text-white transition-colors hover:bg-[#1d4ed8]"
            >
              Lanjut edit materi
            </Link>
          </section>
        )}

        {/* Bottom Status & Share Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 pt-2">
          <p className="font-display text-[14px] font-medium text-[#2864ff]">
            Semua perubahan tersimpan di pratinjau lokal &nbsp;•&nbsp; {materials.length} modul materi aktif
          </p>

          <button
            type="button"
            onClick={() => setShareOpen(true)}
            className="inline-flex h-[44px] items-center gap-2 rounded-[12px] px-5 font-display text-[14px] font-bold text-white shadow-[0_6px_14px_rgba(36,85,255,0.25)] transition-opacity hover:opacity-95"
            style={{ backgroundImage: 'linear-gradient(90deg, #3e80ff 0%, #2455ff 100%)' }}
          >
            <IconShareSolid className="size-[18px]" />
            <span>Bagikan materi</span>
          </button>
        </div>
      </div>

      {/* Modal: Buat Materi Baru */}
      {createOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#091846]/60 p-4 backdrop-blur-md"
        >
          <form
            onSubmit={handleCreateSubmit}
            className="w-full max-w-[520px] rounded-[24px] bg-white p-6 shadow-2xl sm:p-7"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[22px] font-extrabold text-[#102678]">
                Buat Modul Materi Baru
              </h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="flex size-9 items-center justify-center rounded-xl bg-[#eef3ff] text-[#102678]"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="materials-new-title-input"
                  className="font-display text-[13px] font-bold text-[#102678]"
                >
                  Judul Materi Pembelajaran
                </label>
                <input
                  id="materials-new-title-input"
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Contoh: Sistem Operasi & Manajemen Memori"
                  className="mt-1.5 h-[44px] w-full rounded-[12px] border border-[#d6e2ff] px-3.5 font-display text-[14px] text-[#102678] focus:border-[#246bfd] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="materials-new-desc-input"
                  className="font-display text-[13px] font-bold text-[#102678]"
                >
                  Ringkasan / Deskripsi Modul
                </label>
                <textarea
                  id="materials-new-desc-input"
                  rows={2}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Jelaskan topik utama yang akan dipelajari siswa..."
                  className="mt-1.5 w-full rounded-[12px] border border-[#d6e2ff] p-3.5 font-display text-[14px] text-[#102678] focus:border-[#246bfd] focus:outline-none"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="materials-new-class-select"
                    className="font-display text-[13px] font-bold text-[#102678]"
                  >
                    Kelas Tujuan
                  </label>
                  <select
                    id="materials-new-class-select"
                    value={newClassId}
                    onChange={(e) => setNewClassId(e.target.value)}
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
                    htmlFor="materials-new-quiz-select"
                    className="font-display text-[13px] font-bold text-[#102678]"
                  >
                    Tautkan Game Quiz
                  </label>
                  <select
                    id="materials-new-quiz-select"
                    value={newQuizMode}
                    onChange={(e) => setNewQuizMode(e.target.value as QuizModeRoute)}
                    className="mt-1.5 h-[44px] w-full rounded-[12px] border border-[#d6e2ff] bg-white px-3 font-display text-[13.5px] font-semibold text-[#102678]"
                  >
                    {QUIZ_MODES.map((m) => (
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
                onClick={() => setCreateOpen(false)}
                className="h-[44px] rounded-[12px] bg-[#eef3ff] px-5 font-display text-[14px] font-bold text-[#102678]"
              >
                Batal
              </button>
              <button
                type="submit"
                className="h-[44px] rounded-[12px] bg-[#246bfd] px-6 font-display text-[14px] font-extrabold text-white hover:bg-[#1959df]"
              >
                Buat &amp; Edit Materi
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Bagikan Materi */}
      {shareOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#091846]/60 p-4 backdrop-blur-md"
        >
          <div className="w-full max-w-[460px] rounded-[24px] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[20px] font-extrabold text-[#102678]">
                Bagikan Wadah Materi Kelas
              </h2>
              <button
                type="button"
                onClick={() => setShareOpen(false)}
                className="flex size-9 items-center justify-center rounded-xl bg-[#eef3ff] text-[#102678]"
              >
                <X className="size-5" />
              </button>
            </div>

            <p className="mt-2 font-display text-[14px] text-[#586383]">
              Bagikan tautan kelas atau kode undangan agar siswa dapat membaca seluruh materi yang
              sudah diterbitkan.
            </p>

            <div className="mt-4 flex items-center gap-2 rounded-[12px] border border-[#dce4ff] bg-[#f8faff] px-3 py-2.5">
              <span className="truncate font-display text-[13px] font-bold text-[#102678]">
                {shareUrl}
              </span>
              <button
                type="button"
                onClick={handleCopyShare}
                className="ml-auto inline-flex h-[34px] shrink-0 items-center gap-1.5 rounded-[9px] bg-[#246bfd] px-3.5 font-display text-[12px] font-bold text-white"
              >
                {copiedLink ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                <span>{copiedLink ? 'Tersalin' : 'Salin Link'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </TeacherLayout>
  )
}
