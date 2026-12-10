import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Check, Copy, Eye, Gamepad2, Plus, Trash2, Video, X } from 'lucide-react'
import editorBookSvg from '@/assets/teacher/editor-book.svg'
import editorMascotSvg from '@/assets/teacher/editor-mascot.svg'
import { TeacherLayout } from '@/components/layout/TeacherLayout'
import {
  IconChevronDownTiny,
  IconChevronSmall,
  IconClipboardDoc,
  IconEditorBannerBook,
  IconEditorCardBook,
  IconEditorClock,
  IconEditorEdit,
  IconEditorHeroWaves,
  IconEditorImage,
  IconEditorLayers,
  IconEditorLock,
  IconEditorNoticeWave,
  IconEditorOrder,
  IconEditorPlayCircle,
  IconEditorTitleBook,
  IconEditorVideo,
  IconEyeOutline,
  IconKuisKelas,
  IconPengaturan,
  IconPlus,
  IconShareSolid,
} from '@/components/teacher/FigmaIcons'
import {
  MODE_DISPLAY_LABELS,
  type MaterialExtraBlock,
  type MaterialLessonSection,
  type QuizModeRoute,
  useAppData,
} from '@/context/AppDataContext'
import { usePreview } from '@/context/PreviewContext'

const GAME_MODE_CHOICES: QuizModeRoute[] = [
  'pilihan-ganda',
  'benar-salah',
  'isian-singkat',
  'cocokkan-pasangan',
  'susun-kata',
  'cari-kata',
  'puzzle-gambar',
]

export function TeacherMaterialEditorPage() {
  const { materialId } = useParams<{ materialId?: string }>()
  const { showToast } = usePreview()
  const { materials, classes, updateMaterial } = useAppData()

  const material =
    materials.find((m) => m.id === materialId) ??
    materials.find((m) => m.status === 'Draf') ??
    materials[0]!

  const [selectedSectionId, setSelectedSectionId] = useState<string>(
    material.sections[0]?.id ?? '',
  )
  const [newPointInput, setNewPointInput] = useState('')
  const [previewInline, setPreviewInline] = useState(false)
  const [mediaPreviewOpen, setMediaPreviewOpen] = useState(false)
  const [shareModalOpen, setShareModalOpen] = useState(false)

  useEffect(() => {
    if (!material.sections.some((s) => s.id === selectedSectionId)) {
      setSelectedSectionId(material.sections[0]?.id ?? '')
    }
  }, [material.id, material.sections, selectedSectionId])

  const active =
    material.sections.find((s) => s.id === selectedSectionId) ?? material.sections[0]!

  const updateActiveSection = (patch: Partial<MaterialLessonSection>) => {
    const nextSections = material.sections.map((sec) =>
      sec.id === active.id ? { ...sec, ...patch } : sec,
    )
    updateMaterial(material.id, { sections: nextSections })
  }

  const handleAddSection = () => {
    const nextNum = material.sections.length + 1
    const code = String(nextNum).padStart(2, '0')
    const newSec: MaterialLessonSection = {
      id: `${material.id}-sec-${Date.now().toString(36)}`,
      code,
      shortTitle: `Sub-materi ${code}`,
      heading: `Pembahasan Topik ${code}`,
      summary: 'Ringkasan inti dari sub-materi yang sedang disusun.',
      content:
        'Tuliskan materi penjelasan lengkap di sini agar mudah dipahami siswa.\n\nSertakan contoh konkret atau langkah penerapan yang relevan.',
      keyPoints: ['Poin kunci pertama dari sub-materi ini.'],
      calloutTitle: 'Catatan Penting',
      calloutNote: 'Tambahkan tips belajar atau hal yang sering keluar di kuis.',
      mediaType: 'infografis',
      mediaTitle: `Media Pendukung Sub-materi ${code}`,
      mediaDuration: 'Materi Visual • 3 Menit',
      extraBlocks: [],
    }
    updateMaterial(material.id, { sections: [...material.sections, newSec] })
    setSelectedSectionId(newSec.id)
    showToast(`Sub-materi ${code} ditambahkan ke "${material.title}".`)
  }

  const handleDeleteSection = (secId: string) => {
    if (material.sections.length <= 1) {
      showToast('Minimal harus ada 1 sub-materi dalam satu modul.')
      return
    }
    const filtered = material.sections
      .filter((s) => s.id !== secId)
      .map((s, idx) => ({ ...s, code: String(idx + 1).padStart(2, '0') }))
    updateMaterial(material.id, { sections: filtered })
    setSelectedSectionId(filtered[0]!.id)
    showToast('Sub-materi dihapus.')
  }

  const handleAddKeyPoint = () => {
    const clean = newPointInput.trim()
    if (!clean) return
    updateActiveSection({ keyPoints: [...active.keyPoints, clean] })
    setNewPointInput('')
    showToast('Poin penting ditambahkan.')
  }

  const handleUpdateKeyPoint = (idx: number, value: string) => {
    updateActiveSection({
      keyPoints: active.keyPoints.map((pt, i) => (i === idx ? value : pt)),
    })
  }

  const handleRemoveKeyPoint = (idx: number) => {
    updateActiveSection({
      keyPoints: active.keyPoints.filter((_, i) => i !== idx),
    })
  }

  const handleAddBlock = (type: MaterialExtraBlock['type']) => {
    const block: MaterialExtraBlock = {
      id: `blk-${Date.now().toString(36)}`,
      type,
      title:
        type === 'Teks'
          ? 'Paragraf Tambahan'
          : type === 'Gambar'
            ? 'Ilustrasi / Diagram Pendukung'
            : 'Video Penjelasan Singkat',
      body:
        type === 'Teks'
          ? 'Ketik penjelasan tambahan atau studi kasus untuk siswa.'
          : type === 'Gambar'
            ? 'Deskripsi diagram atau gambar konsep yang ditampilkan di artikel.'
            : 'Tautan atau ringkasan poin dari video pembelajaran.',
    }
    updateActiveSection({ extraBlocks: [...active.extraBlocks, block] })
    showToast(`Blok ${type} ditambahkan dan siap diedit.`)
  }

  const handleUpdateBlock = (blockId: string, patch: Partial<MaterialExtraBlock>) => {
    updateActiveSection({
      extraBlocks: active.extraBlocks.map((b) => (b.id === blockId ? { ...b, ...patch } : b)),
    })
  }

  const handleRemoveBlock = (blockId: string) => {
    updateActiveSection({
      extraBlocks: active.extraBlocks.filter((b) => b.id !== blockId),
    })
  }

  const appendFormattingSnippet = (snippet: string, label: string) => {
    updateActiveSection({
      content: `${active.content}${active.content.endsWith('\n') ? '' : '\n'}${snippet}`,
    })
    showToast(`${label} ditambahkan ke isi materi.`)
  }

  const readerPath = `/classes/${material.classId}/materi/${material.id}`

  return (
    <TeacherLayout breadcrumb="Ruang guru  /  Materi Saya  /  Editor Materi">
      <div className="mx-auto max-w-[1240px]">
        {/* Back link & Top Header */}
        <Link
          to="/teacher/materials"
          className="inline-flex items-center gap-1 font-display text-[14px] font-bold text-[#2d64ff] hover:underline"
        >
          <span aria-hidden="true" className="text-[16px] leading-none">
            ‹
          </span>
          <span>Kembali ke Materi Saya</span>
        </Link>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <IconEditorTitleBook className="size-[46px] shrink-0" />
            <h1 className="font-display text-[26px] font-bold leading-tight text-[#17176b] sm:text-[32px]">
              Edit materi pembelajaran
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setPreviewInline((p) => !p)}
              className={`inline-flex h-[42px] items-center gap-2 rounded-[10px] border px-4 font-display text-[14px] font-bold transition-colors ${
                previewInline
                  ? 'border-[#2455ff] bg-[#2455ff] text-white'
                  : 'border-[#dce1ff] bg-white text-[#2d64ff] hover:bg-[#eff3ff]'
              }`}
            >
              <Eye className="size-4" />
              <span>{previewInline ? 'Kembali ke Editor' : 'Pratinjau Cepat'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                updateMaterial(material.id, { status: 'Terbit' })
                showToast(`Materi "${material.title}" berhasil diterbitkan ke ${material.className}!`)
              }}
              className="inline-flex h-[42px] items-center gap-2 rounded-[10px] border border-[#b4ead7] bg-[#e2f6ef] px-4 font-display text-[14px] font-bold text-[#007c62] hover:bg-[#d1f0e5]"
            >
              <Check className="size-4 stroke-[2.6]" />
              <span>{material.status === 'Terbit' ? 'Sudah Terbit' : 'Terbitkan Materi'}</span>
            </button>

            <Link
              to={readerPath}
              className="inline-flex h-[42px] items-center gap-2 rounded-[10px] px-4 font-display text-[14px] font-bold text-white shadow-[0_6px_14px_rgba(36,85,255,0.22)] hover:opacity-95"
              style={{ backgroundImage: 'linear-gradient(90deg, #3e80ff 0%, #2455ff 100%)' }}
            >
              <IconClipboardDoc className="size-[17px]" />
              <span>Buka Tampilan Murid</span>
            </Link>
          </div>
        </div>

        {/* Editable Title & Description Banner */}
        <section
          className="relative mt-5 overflow-visible rounded-[24px] border border-white/80 p-5 shadow-[0_6px_18px_rgba(40,96,255,0.08)] sm:px-6"
          style={{ backgroundImage: 'linear-gradient(95deg, #fcfcff 0%, #e3e8ff 100%)' }}
        >
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[24px]">
            <IconEditorHeroWaves
              className="size-full opacity-80"
              preserveAspectRatio="none"
            />
          </div>

          <div className="relative z-10 flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="flex flex-1 items-center gap-4">
              <span
                className="flex size-[72px] shrink-0 items-center justify-center rounded-full"
                style={{ backgroundImage: 'linear-gradient(135deg, #ece7ff 0%, #e7ebff 100%)' }}
              >
                <IconEditorBannerBook className="size-[42px]" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-[11px] font-bold tracking-wider text-[#191a70]">
                  JUDUL MODUL MATERI ({material.babLabel})
                </p>
                <input
                  type="text"
                  aria-label="Judul modul materi"
                  value={material.title}
                  onChange={(e) => updateMaterial(material.id, { title: e.target.value })}
                  className="mt-0.5 w-full rounded-[8px] border border-transparent bg-transparent px-1.5 py-0.5 font-display text-[20px] font-bold text-[#17176b] focus:border-[#9ab5ff] focus:bg-white/80 focus:outline-none sm:text-[23px]"
                />
                <input
                  type="text"
                  aria-label="Deskripsi modul materi"
                  value={material.description}
                  onChange={(e) => updateMaterial(material.id, { description: e.target.value })}
                  className="mt-1 w-full rounded-[8px] border border-transparent bg-transparent px-1.5 py-0.5 font-display text-[13px] font-medium text-[#30388e] focus:border-[#9ab5ff] focus:bg-white/80 focus:outline-none"
                />
              </div>
            </div>

            <img
              src={editorBookSvg}
              alt="Ilustrasi buku editor"
              className="hidden h-[112px] w-auto shrink-0 md:-my-6 md:block"
            />
          </div>
        </section>

        {/* 3-Column Editor Workspace */}
        <div className="mt-5 grid items-start gap-5 lg:grid-cols-[260px_minmax(0,1fr)_310px]">
          {/* Left: Sub-Materi List */}
          <aside className="flex max-h-[580px] flex-col rounded-[24px] border border-[#dce1ff]/60 bg-white p-3.5 shadow-[0_6px_16px_rgba(23,23,107,0.06)] lg:sticky lg:top-6 lg:max-h-[calc(100dvh-180px)]">
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="flex shrink-0 items-center gap-2.5 border-b border-[#dce1ff] px-2 pb-3 pt-1">
                <IconEditorLayers className="size-[22px] shrink-0 text-[#2d64ff]" />
                <h3 className="font-display text-[17px] font-bold text-[#191a70]">
                  Sub-materi • {material.sections.length}
                </h3>
              </div>

              <div className="mt-3 min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-1.5">
                {material.sections.map((sec) => {
                  const isActive = sec.id === active.id
                  return (
                    <div key={sec.id} className="group flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setSelectedSectionId(sec.id)}
                        className={`relative flex flex-1 items-center gap-2 rounded-[10px] px-3 py-2 text-left font-display text-[14px] transition-colors ${
                          isActive
                            ? 'bg-[#e8f1ff] font-bold text-[#2d64ff]'
                            : 'font-medium text-[#191a70] hover:bg-[#f5f7ff]'
                        }`}
                      >
                        {isActive && (
                          <span className="absolute left-0 top-1 bottom-1 w-1 rounded-r-full bg-[#2864ff]" />
                        )}
                        <span className="w-6 shrink-0 text-[13px] font-bold opacity-75">
                          {sec.code}
                        </span>
                        <span className="truncate">{sec.shortTitle}</span>
                      </button>

                      {material.sections.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleDeleteSection(sec.id)}
                          aria-label={`Hapus ${sec.shortTitle}`}
                          className="hidden size-7 shrink-0 items-center justify-center rounded-lg text-[#a1a8c5] hover:bg-[#fff0f3] hover:text-[#e11d48] group-hover:flex"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={handleAddSection}
              className="mt-4 inline-flex h-[42px] w-full shrink-0 items-center justify-center gap-2 rounded-[10px] font-display text-[14px] font-bold text-white shadow-sm hover:opacity-95"
              style={{ backgroundImage: 'linear-gradient(90deg, #3e80ff 0%, #2455ff 100%)' }}
            >
              <IconPlus className="size-[15px]" />
              <span>Tambah sub-materi</span>
            </button>
          </aside>

          {/* Center: Lesson Content Block Editor OR Live Preview */}
          <section className="rounded-[24px] border border-[#dce1ff]/60 bg-white p-5 shadow-[0_6px_16px_rgba(23,23,107,0.06)]">
            {previewInline ? (
              <div>
                <span className="inline-flex rounded-full bg-[#e8f1ff] px-3 py-1 font-display text-[12px] font-bold text-[#246bfd]">
                  Pratinjau Sub-Materi {active.code}
                </span>
                <h2 className="mt-3 font-display text-[24px] font-bold text-[#191a70]">
                  {active.heading}
                </h2>
                <p className="mt-2 rounded-[14px] bg-[#f4f7ff] p-4 font-display text-[14.5px] font-semibold text-[#30388e]">
                  {active.summary}
                </p>
                <div className="mt-4 whitespace-pre-line font-display text-[15px] leading-relaxed text-[#191a70]">
                  {active.content}
                </div>

                {active.keyPoints.length > 0 && (
                  <div className="mt-5 rounded-[16px] bg-[#f0f6ff] p-4">
                    <h4 className="font-display text-[15px] font-extrabold text-[#191a70]">
                      Poin-Poin Penting
                    </h4>
                    <ul className="mt-2 list-disc space-y-1.5 pl-5 font-display text-[14px] font-medium text-[#30388e]">
                      {active.keyPoints.map((pt, i) => (
                        <li key={i}>{pt}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-4 rounded-[14px] bg-[#fff5db] p-4">
                  <p className="font-display text-[13px] font-extrabold text-[#8a5500]">
                    {active.calloutTitle}
                  </p>
                  <p className="mt-1 font-display text-[14px] font-medium text-[#5c3a00]">
                    {active.calloutNote}
                  </p>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <IconEditorEdit className="size-[24px] shrink-0 text-[#2d64ff]" />
                    <h3 className="font-display text-[19px] font-bold text-[#191a70]">
                      Bagian {active.code} • {active.shortTitle}
                    </h3>
                  </div>

                  <input
                    type="text"
                    aria-label="Label pendek menu sub-materi"
                    value={active.shortTitle}
                    onChange={(e) => updateActiveSection({ shortTitle: e.target.value })}
                    placeholder="Nama singkat menu..."
                    className="h-[34px] w-48 rounded-[9px] border border-[#dce1ff] bg-[#f8faff] px-3 font-display text-[12.5px] font-bold text-[#191a70] focus:border-[#246bfd] focus:outline-none"
                  />
                </div>

                {/* Working Formatting Helper Toolbar */}
                <div className="mt-3.5 flex flex-wrap items-center gap-2 rounded-[12px] bg-[#f3f3ff] px-3.5 py-2 font-display text-[13px] text-[#191a70]">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <span>Sisip Format</span>
                    <IconChevronDownTiny className="size-[13px] text-[#2866ff]" />
                  </span>
                  <span className="h-4 w-px bg-[#dce1ff]" />
                  <button
                    type="button"
                    onClick={() => appendFormattingSnippet('**Istilah Penting**', 'Teks Tebal')}
                    className="rounded px-2 py-0.5 font-bold hover:bg-white"
                  >
                    B
                  </button>
                  <button
                    type="button"
                    onClick={() => appendFormattingSnippet('*Penekanan kalimat*', 'Teks Miring')}
                    className="rounded px-2 py-0.5 italic hover:bg-white"
                  >
                    I
                  </button>
                  <button
                    type="button"
                    onClick={() => appendFormattingSnippet('• Poin penjelasan baru', 'Daftar poin')}
                    className="rounded px-2 py-0.5 font-medium hover:bg-white"
                  >
                    + Daftar
                  </button>
                  <button
                    type="button"
                    onClick={() => appendFormattingSnippet('Contoh: ...', 'Contoh kasus')}
                    className="ml-auto font-bold text-[#2866ff] hover:underline"
                  >
                    + Sisip Contoh
                  </button>
                </div>

                {/* Editable Structured Lesson Fields */}
                <div className="mt-4 space-y-3">
                  <div>
                    <label
                      htmlFor="mat-editor-heading-input"
                      className="font-display text-[11px] font-bold uppercase tracking-wider text-[#586383]"
                    >
                      Judul Sub-Materi
                    </label>
                    <input
                      id="mat-editor-heading-input"
                      type="text"
                      value={active.heading}
                      onChange={(e) => updateActiveSection({ heading: e.target.value })}
                      className="mt-1 w-full rounded-[10px] border border-[#e3e8ff] bg-[#fafbff] px-3 py-2 font-display text-[19px] font-bold text-[#191a70] focus:border-[#2866ff] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="mat-editor-summary-input"
                      className="font-display text-[11px] font-bold uppercase tracking-wider text-[#586383]"
                    >
                      Ringkasan Konsep
                    </label>
                    <input
                      id="mat-editor-summary-input"
                      type="text"
                      value={active.summary}
                      onChange={(e) => updateActiveSection({ summary: e.target.value })}
                      className="mt-1 w-full rounded-[10px] border border-[#e3e8ff] bg-[#fafbff] px-3 py-2 font-display text-[14.5px] font-semibold text-[#191a70] focus:border-[#2866ff] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="mat-editor-content-input"
                      className="font-display text-[11px] font-bold uppercase tracking-wider text-[#586383]"
                    >
                      Isi Materi / Penjelasan Lengkap
                    </label>
                    <textarea
                      id="mat-editor-content-input"
                      rows={5}
                      value={active.content}
                      onChange={(e) => updateActiveSection({ content: e.target.value })}
                      className="mt-1 w-full resize-y rounded-[12px] border border-[#e3e8ff] bg-[#fafbff] p-3 font-display text-[14.5px] font-medium leading-relaxed text-[#191a70] focus:border-[#2866ff] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* Key Points Manager (collapsible: show when has items or via + button) */}
                {active.keyPoints.length > 0 && (
                  <div className="mt-4 rounded-[16px] border border-[#e3e8ff] bg-[#f8faff] p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-display text-[13px] font-extrabold text-[#191a70]">
                        Poin-Poin Penting ({active.keyPoints.length})
                      </p>
                      <button
                        type="button"
                        onClick={() => updateActiveSection({ keyPoints: [] })}
                        className="font-display text-[11.5px] font-bold text-[#8c95b6] hover:text-[#e11d48]"
                      >
                        Tutup bagian
                      </button>
                    </div>
                    <div className="mt-2.5 space-y-2">
                      {active.keyPoints.map((pt, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#246bfd] font-display text-[11px] font-bold text-white">
                            {idx + 1}
                          </span>
                          <input
                            type="text"
                            value={pt}
                            onChange={(e) => handleUpdateKeyPoint(idx, e.target.value)}
                            className="h-[36px] flex-1 rounded-[9px] border border-[#dce4ff] bg-white px-3 font-display text-[13px] font-medium text-[#191a70] focus:border-[#246bfd] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveKeyPoint(idx)}
                            aria-label="Hapus poin"
                            className="flex size-8 items-center justify-center rounded-lg text-[#8c95b6] hover:bg-[#fff0f3] hover:text-[#e11d48]"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="mt-2.5 flex gap-2">
                      <input
                        type="text"
                        value={newPointInput}
                        onChange={(e) => setNewPointInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault()
                            handleAddKeyPoint()
                          }
                        }}
                        placeholder="Tambahkan poin penting baru..."
                        className="h-[36px] flex-1 rounded-[9px] border border-[#dce4ff] bg-white px-3 font-display text-[13px] text-[#191a70] focus:border-[#246bfd] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleAddKeyPoint}
                        className="inline-flex h-[36px] items-center gap-1 rounded-[9px] bg-[#246bfd] px-3.5 font-display text-[12px] font-bold text-white hover:bg-[#1959df]"
                      >
                        <Plus className="size-3.5" />
                        <span>Poin</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Supporting Media Card (appears only when media exists or is added) */}
                {(active.mediaTitle || active.mediaDuration) && (
                  <div
                    className="mt-4 flex flex-wrap items-center gap-4 rounded-[14px] px-5 py-3.5 shadow-xs"
                    style={{ backgroundImage: 'linear-gradient(95deg, #e9ebff 0%, #e4e8ff 100%)' }}
                  >
                    <IconEditorCardBook className="size-[46px] shrink-0" />
                    <button
                      type="button"
                      onClick={() => setMediaPreviewOpen(true)}
                      className="shrink-0 rounded-full text-[#2866ff] shadow-md transition-transform hover:scale-105"
                      aria-label="Putar pratinjau media"
                    >
                      <IconEditorPlayCircle className="size-[42px]" />
                    </button>
                    <div className="min-w-0 flex-1 space-y-1">
                      <input
                        type="text"
                        aria-label="Judul media pendukung"
                        value={active.mediaTitle}
                        onChange={(e) => updateActiveSection({ mediaTitle: e.target.value })}
                        placeholder="Judul video atau infografis..."
                        className="w-full rounded bg-transparent px-1 font-display text-[15px] font-bold text-[#191a70] focus:bg-white/80 focus:outline-none"
                      />
                      <input
                        type="text"
                        aria-label="Keterangan media"
                        value={active.mediaDuration}
                        onChange={(e) => updateActiveSection({ mediaDuration: e.target.value })}
                        placeholder="Durasi / keterangan media..."
                        className="w-full rounded bg-transparent px-1 font-display text-[12.5px] font-medium text-[#191a70]/80 focus:bg-white/80 focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => updateActiveSection({ mediaTitle: '', mediaDuration: '' })}
                      aria-label="Hapus media pendukung"
                      className="rounded-lg p-1.5 text-[#7a84a8] hover:bg-white/70 hover:text-[#e11d48]"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                )}

                {/* Callout Tip Box (appears only when callout exists or is added) */}
                {(active.calloutTitle || active.calloutNote) && (
                  <div className="mt-3 flex items-start gap-3 rounded-[14px] bg-[#f3f3fc] px-4 py-3">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      className="mt-1 size-[20px] shrink-0 text-[#ffb82e]"
                      fill="currentColor"
                    >
                      <path d="M12 2L14.6 9.4L22 12L14.6 14.6L12 22L9.4 14.6L2 12L9.4 9.4L12 2Z" />
                    </svg>
                    <div className="min-w-0 flex-1 space-y-1">
                      <input
                        type="text"
                        aria-label="Judul catatan belajar"
                        value={active.calloutTitle}
                        onChange={(e) => updateActiveSection({ calloutTitle: e.target.value })}
                        placeholder="Judul catatan belajar..."
                        className="w-full bg-transparent font-display text-[13px] font-extrabold text-[#191a70] focus:bg-white focus:outline-none"
                      />
                      <input
                        type="text"
                        aria-label="Isi catatan belajar"
                        value={active.calloutNote}
                        onChange={(e) => updateActiveSection({ calloutNote: e.target.value })}
                        placeholder="Tulis tips belajar atau ringkasan praktis..."
                        className="w-full bg-transparent font-display text-[13.5px] font-medium text-[#30388e] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => updateActiveSection({ calloutTitle: '', calloutNote: '' })}
                      aria-label="Hapus catatan belajar"
                      className="rounded-lg p-1 text-[#8c95b6] hover:bg-white hover:text-[#e11d48]"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                )}

                {/* Editable Extra Blocks */}
                {active.extraBlocks.map((block) => (
                  <div
                    key={block.id}
                    className="mt-3 rounded-[14px] border border-[#cddcff] bg-[#f7f9ff] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-[#e3edff] px-2.5 py-0.5 font-display text-[11px] font-extrabold text-[#246bfd]">
                        Blok {block.type}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveBlock(block.id)}
                        className="text-[#8c95b6] hover:text-[#e11d48]"
                        aria-label="Hapus blok"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={block.title}
                      onChange={(e) => handleUpdateBlock(block.id, { title: e.target.value })}
                      className="mt-2 w-full rounded bg-white px-2.5 py-1 font-display text-[13.5px] font-bold text-[#191a70] focus:outline-none"
                    />
                    <textarea
                      rows={2}
                      value={block.body}
                      onChange={(e) => handleUpdateBlock(block.id, { body: e.target.value })}
                      className="mt-1.5 w-full rounded bg-white p-2.5 font-display text-[13px] text-[#30388e] focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Bottom Insert Block Row (on-demand blocks) */}
            {!previewInline && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#eff3ff] pt-4">
                <div className="flex flex-wrap items-center gap-2">
                  {active.keyPoints.length === 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        updateActiveSection({
                          keyPoints: ['Poin kunci pertama dari sub-materi ini.'],
                        })
                      }
                      className="inline-flex h-[36px] items-center gap-1.5 rounded-[8px] border border-[#cddcff] bg-[#eef4ff] px-3.5 font-display text-[12.5px] font-bold text-[#2455ff] hover:bg-[#e1ecff]"
                    >
                      <IconPlus className="size-[14px]" />
                      <span>Poin Penting</span>
                    </button>
                  )}

                  {!(active.mediaTitle || active.mediaDuration) && (
                    <button
                      type="button"
                      onClick={() =>
                        updateActiveSection({
                          mediaTitle: `Media Pendukung ${active.shortTitle}`,
                          mediaDuration: 'Materi Visual • 3 Menit',
                        })
                      }
                      className="inline-flex h-[36px] items-center gap-1.5 rounded-[8px] border border-[#cddcff] bg-[#eef4ff] px-3.5 font-display text-[12.5px] font-bold text-[#2455ff] hover:bg-[#e1ecff]"
                    >
                      <IconPlus className="size-[14px]" />
                      <span>Media Pendukung</span>
                    </button>
                  )}

                  {!(active.calloutTitle || active.calloutNote) && (
                    <button
                      type="button"
                      onClick={() =>
                        updateActiveSection({
                          calloutTitle: 'Catatan Penting',
                          calloutNote: 'Tulis ringkasan praktis atau tips menghafal di sini.',
                        })
                      }
                      className="inline-flex h-[36px] items-center gap-1.5 rounded-[8px] border border-[#ffe4a3] bg-[#fff9e6] px-3.5 font-display text-[12.5px] font-bold text-[#9a6700] hover:bg-[#fff2cc]"
                    >
                      <IconPlus className="size-[14px]" />
                      <span>Catatan Belajar</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleAddBlock('Teks')}
                    className="inline-flex h-[36px] items-center gap-1.5 rounded-[8px] px-3.5 font-display text-[12.5px] font-bold text-white shadow-sm hover:opacity-95"
                    style={{ backgroundImage: 'linear-gradient(90deg, #3e80ff 0%, #2455ff 100%)' }}
                  >
                    <IconPlus className="size-[14px]" />
                    <span>Blok Teks</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAddBlock('Gambar')}
                    className="inline-flex h-[36px] items-center gap-1.5 rounded-[8px] px-3.5 font-display text-[12.5px] font-bold text-white shadow-sm hover:opacity-95"
                    style={{ backgroundImage: 'linear-gradient(90deg, #3e80ff 0%, #2455ff 100%)' }}
                  >
                    <IconEditorImage className="size-[16px]" />
                    <span>Blok Gambar</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAddBlock('Video')}
                    className="inline-flex h-[36px] items-center gap-1.5 rounded-[8px] px-3.5 font-display text-[12.5px] font-bold text-white shadow-sm hover:opacity-95"
                    style={{ backgroundImage: 'linear-gradient(90deg, #3e80ff 0%, #2455ff 100%)' }}
                  >
                    <IconEditorVideo className="size-[16px]" />
                    <span>Blok Video</span>
                  </button>
                </div>

                <img
                  src={editorMascotSvg}
                  alt=""
                  aria-hidden="true"
                  className="hidden h-9 w-auto opacity-85 sm:block"
                />
              </div>
            )}
          </section>

          {/* Right: Settings Panel */}
          <aside className="space-y-4 rounded-[24px] border border-[#dce1ff]/60 bg-white p-4 shadow-[0_6px_16px_rgba(23,23,107,0.06)] lg:sticky lg:top-6">
            <div>
              <div className="flex items-center gap-2.5 border-b border-[#eff3ff] pb-3.5">
                <IconPengaturan className="size-[22px] shrink-0 text-[#2d64ff]" />
                <h3 className="font-display text-[17px] font-bold text-[#191a70]">
                  Pengaturan materi
                </h3>
              </div>

              <div className="mt-4 space-y-3">
                <label className="relative flex items-center gap-3 rounded-[16px] bg-[#f3f3ff] px-3.5 py-2.5">
                  <IconKuisKelas className="size-[19px] shrink-0 text-[#6b7aa0]" />
                  <div className="min-w-0 flex-1">
                    <span className="block font-display text-[11px] font-medium text-[#191a70]/75">
                      Kelas tujuan
                    </span>
                    <select
                      value={material.classId}
                      onChange={(e) => {
                        const cls = classes.find((c) => c.id === e.target.value)
                        if (cls) {
                          updateMaterial(material.id, {
                            classId: cls.id,
                            className: cls.name,
                            subject: cls.subject,
                          })
                        }
                      }}
                      className="mt-0.5 w-full appearance-none bg-transparent pr-6 font-display text-[14px] font-bold text-[#191a70] focus:outline-none"
                    >
                      {classes.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <IconChevronSmall className="pointer-events-none absolute right-3 top-1/2 size-[18px] -translate-y-1/2 text-[#191a70]" />
                </label>

                <label className="relative flex items-center gap-3 rounded-[16px] bg-[#f3f3ff] px-3.5 py-2.5">
                  <IconEditorOrder className="size-[19px] shrink-0 text-[#6b7aa0]" />
                  <div className="min-w-0 flex-1">
                    <span className="block font-display text-[11px] font-medium text-[#191a70]/75">
                      Urutan baca siswa
                    </span>
                    <select
                      value={material.orderMode}
                      onChange={(e) =>
                        updateMaterial(material.id, {
                          orderMode: e.target.value as typeof material.orderMode,
                        })
                      }
                      className="mt-0.5 w-full appearance-none bg-transparent pr-6 font-display text-[14px] font-bold text-[#191a70] focus:outline-none"
                    >
                      <option value="Sesuai urutan bab">Sesuai urutan bab</option>
                      <option value="Bebas pilih topik">Bebas pilih topik</option>
                    </select>
                  </div>
                  <IconChevronSmall className="pointer-events-none absolute right-3 top-1/2 size-[18px] -translate-y-1/2 text-[#191a70]" />
                </label>

                <label className="relative flex items-center gap-3 rounded-[16px] bg-[#f3f3ff] px-3.5 py-2.5">
                  <IconEditorClock className="size-[19px] shrink-0 text-[#6b7aa0]" />
                  <div className="min-w-0 flex-1">
                    <span className="block font-display text-[11px] font-medium text-[#191a70]/75">
                      Estimasi baca
                    </span>
                    <select
                      value={material.estimatedMinutes}
                      onChange={(e) =>
                        updateMaterial(material.id, {
                          estimatedMinutes: Number(e.target.value),
                        })
                      }
                      className="mt-0.5 w-full appearance-none bg-transparent pr-6 font-display text-[14px] font-bold text-[#191a70] focus:outline-none"
                    >
                      <option value={10}>10 menit</option>
                      <option value={12}>12 menit</option>
                      <option value={15}>15 menit</option>
                      <option value={20}>20 menit</option>
                    </select>
                  </div>
                  <IconChevronSmall className="pointer-events-none absolute right-3 top-1/2 size-[18px] -translate-y-1/2 text-[#191a70]" />
                </label>

                <label className="relative flex items-center gap-3 rounded-[16px] bg-[#f3f3ff] px-3.5 py-2.5">
                  <IconEditorLock className="size-[19px] shrink-0 text-[#6b7aa0]" />
                  <div className="min-w-0 flex-1">
                    <span className="block font-display text-[11px] font-medium text-[#191a70]/75">
                      Status modul
                    </span>
                    <select
                      value={material.status}
                      onChange={(e) =>
                        updateMaterial(material.id, {
                          status: e.target.value as 'Terbit' | 'Draf',
                        })
                      }
                      className="mt-0.5 w-full appearance-none bg-transparent pr-6 font-display text-[14px] font-bold text-[#191a70] focus:outline-none"
                    >
                      <option value="Terbit">Terbit di Kelas</option>
                      <option value="Draf">Simpan Sebagai Draf</option>
                    </select>
                  </div>
                  <IconChevronSmall className="pointer-events-none absolute right-3 top-1/2 size-[18px] -translate-y-1/2 text-[#191a70]" />
                </label>

                <label className="relative flex items-center gap-3 rounded-[16px] bg-[#eaf2ff] px-3.5 py-2.5">
                  <Gamepad2 className="size-[19px] shrink-0 text-[#246bfd]" />
                  <div className="min-w-0 flex-1">
                    <span className="block font-display text-[11px] font-bold text-[#246bfd]">
                      Game Quiz Terkait
                    </span>
                    <select
                      value={material.linkedQuizMode}
                      onChange={(e) => {
                        const mode = e.target.value as QuizModeRoute
                        updateMaterial(material.id, {
                          linkedQuizMode: mode,
                          linkedQuizTitle: `Game ${MODE_DISPLAY_LABELS[mode]} • ${material.subject}`,
                        })
                      }}
                      className="mt-0.5 w-full appearance-none bg-transparent pr-6 font-display text-[14px] font-bold text-[#191a70] focus:outline-none"
                    >
                      {GAME_MODE_CHOICES.map((mode) => (
                        <option key={mode} value={mode}>
                          {MODE_DISPLAY_LABELS[mode]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <IconChevronSmall className="pointer-events-none absolute right-3 top-1/2 size-[18px] -translate-y-1/2 text-[#191a70]" />
                </label>
              </div>
            </div>

            {/* Published version notice */}
            <div
              className="relative overflow-hidden rounded-[16px] p-4"
              style={{ backgroundImage: 'linear-gradient(135deg, #f0eafe 0%, #e0e4ff 100%)' }}
            >
              <IconEditorNoticeWave className="pointer-events-none absolute bottom-0 right-0 h-[67px] w-[238px]" />
              <div className="relative z-10">
                <div className="flex items-center gap-2">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="size-[17px] shrink-0 text-[#ffd471]"
                    fill="currentColor"
                  >
                    <path d="M12 2L14.6 9.4L22 12L14.6 14.6L12 22L9.4 14.6L2 12L9.4 9.4L12 2Z" />
                  </svg>
                  <p className="font-display text-[13px] font-bold text-[#191a70]">
                    Terhubung ke Game Quiz
                  </p>
                </div>
                <p className="mt-2 font-display text-[12px] font-medium leading-relaxed text-[#3152c8]">
                  Siswa yang selesai membaca materi ini dapat langsung diarahkan ke{' '}
                  <strong>{MODE_DISPLAY_LABELS[material.linkedQuizMode]}</strong>.
                </p>
                <Link
                  to={readerPath}
                  className="mt-4 inline-flex h-[38px] w-full items-center justify-center gap-2 rounded-[10px] font-display text-[13px] font-bold text-white shadow-sm hover:opacity-95"
                  style={{ backgroundImage: 'linear-gradient(90deg, #3e80ff 0%, #2455ff 100%)' }}
                >
                  <IconEyeOutline className="size-[17px]" />
                  <span>Lihat versi publik</span>
                </Link>
              </div>
            </div>
          </aside>
        </div>

        {/* Footer bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 pt-2">
          <p className="font-display text-[13px] font-medium text-[#191a70]">
            Tersimpan otomatis ({material.updatedAt}) &nbsp;•&nbsp; Sub-materi {active.code} dari{' '}
            {material.sections.length}
          </p>

          <button
            type="button"
            onClick={() => setShareModalOpen(true)}
            className="inline-flex h-[42px] items-center gap-2 rounded-[12px] px-5 font-display text-[14px] font-bold text-white shadow-sm hover:opacity-95"
            style={{ backgroundImage: 'linear-gradient(90deg, #3e80ff 0%, #2455ff 100%)' }}
          >
            <IconShareSolid className="size-[17px]" />
            <span>Bagikan materi</span>
          </button>
        </div>
      </div>

      {/* Modal Pratinjau Media Pendukung */}
      {mediaPreviewOpen && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b2157]/55 p-4">
          <div className="w-full max-w-lg rounded-[20px] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="rounded-full bg-[#eef2ff] px-2.5 py-0.5 font-display text-[11px] font-bold text-[#246bfd]">
                  Media Pendukung • {active.mediaDuration || '3 Menit'}
                </span>
                <h3 className="mt-2 font-display text-[18px] font-extrabold text-[#172977]">
                  {active.mediaTitle || `Media ${active.shortTitle}`}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setMediaPreviewOpen(false)}
                className="rounded-lg p-1 text-[#64748b] hover:bg-[#f1f5f9]"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="mt-4 flex aspect-video flex-col items-center justify-center rounded-2xl border border-[#dce8fc] bg-gradient-to-br from-[#eef5ff] to-[#e0ecff] p-6 text-center">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-[#246bfd] text-white shadow-md">
                <Video className="size-7" />
              </span>
              <p className="mt-3 font-display text-[14.5px] font-bold text-[#172977]">
                Pratinjau Media Interaktif
              </p>
              <p className="mt-1 font-display text-[12px] text-[#526580]">
                {active.summary}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMediaPreviewOpen(false)}
              className="mt-5 h-[40px] w-full rounded-[10px] bg-[#246bfd] font-display text-[13.5px] font-bold text-white"
            >
              Tutup Pratinjau
            </button>
          </div>
        </div>
      )}

      {/* Modal Bagikan Materi */}
      {shareModalOpen && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b2157]/55 p-4">
          <div className="w-full max-w-md rounded-[20px] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[19px] font-extrabold text-[#172977]">Bagikan Materi</h3>
              <button
                type="button"
                onClick={() => setShareModalOpen(false)}
                className="rounded-lg p-1 text-[#64748b] hover:bg-[#f1f5f9]"
              >
                <X className="size-4" />
              </button>
            </div>
            <p className="mt-2 font-display text-[13px] text-[#526580]">
              Salin tautan berikut agar murid di kelas <strong>{material.className}</strong> dapat membaca modul ini.
            </p>
            <div className="mt-4 flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={`${window.location.origin}${readerPath}`}
                className="h-[42px] flex-1 rounded-[10px] border border-[#dce8fc] bg-[#f8fbff] px-3 font-display text-[12.5px] font-semibold text-[#172977]"
              />
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(`${window.location.origin}${readerPath}`)
                  } catch {
                    // ignore clipboard fallback
                  }
                  showToast(`Link materi "${material.title}" disalin!`)
                }}
                className="inline-flex h-[42px] items-center gap-1.5 rounded-[10px] bg-[#246bfd] px-4 font-display text-[13px] font-bold text-white"
              >
                <Copy className="size-4" />
                <span>Salin</span>
              </button>
            </div>
            <Link
              to={readerPath}
              onClick={() => setShareModalOpen(false)}
              className="mt-3 flex h-[40px] w-full items-center justify-center rounded-[10px] bg-[#eef4ff] font-display text-[13px] font-bold text-[#246bfd]"
            >
              Buka Tampilan Murid →
            </Link>
          </div>
        </div>
      )}
    </TeacherLayout>
  )
}
