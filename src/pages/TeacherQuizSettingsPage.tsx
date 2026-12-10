import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Copy, Edit3, ExternalLink, Minus, Plus, Share2 } from 'lucide-react'
import { useAppData } from '@/context/AppDataContext'
import modePuzzleSvg from '@/assets/teacher/mode-puzzle.svg'
import modeQuizSvg from '@/assets/teacher/mode-quiz.svg'
import modeSpinnerSvg from '@/assets/teacher/mode-spinner.svg'
import modeStopwatchSvg from '@/assets/teacher/mode-stopwatch.svg'
import modeTrophySvg from '@/assets/teacher/mode-trophy.svg'
import { TeacherLayout } from '@/components/layout/TeacherLayout'
import {
  IconAnCardWave,
  IconChevronSmall,
  IconResultDownload,
  IconScheduleCheck,
  IconSetCircleCheck,
  IconSetGamepad,
  IconSetGear,
  IconSetLink,
  IconSetMonitor,
  IconSetPalette,
  IconSetQrCode,
} from '@/components/teacher/FigmaIcons'
import { usePreview } from '@/context/PreviewContext'

type SettingsTab = 'umum' | 'mode' | 'tampilan' | 'bagikan'

const GAME_MODES = [
  {
    id: 'pilihan-ganda',
    code: 'ABCD',
    title: 'Pilihan Ganda',
    desc: 'Jawab soal dengan 4 pilihan jawaban A/B/C/D.',
    img: modeQuizSvg,
    category: 'Umum',
  },
  {
    id: 'benar-salah',
    code: 'B/S',
    title: 'Benar atau Salah',
    desc: 'Analisis pernyataan cepat lalu pilih Benar atau Salah.',
    img: modeTrophySvg,
    category: 'Umum',
  },
  {
    id: 'isian-singkat',
    code: 'TEXT',
    title: 'Isian Singkat',
    desc: 'Ketik kata kunci atau istilah singkat yang tepat.',
    img: modeStopwatchSvg,
    category: 'Umum',
  },
  {
    id: 'cocokkan-pasangan',
    code: 'PAIR',
    title: 'Cocokkan Pasangan',
    desc: 'Hubungkan kartu istilah dan definisi yang sesuai.',
    img: modePuzzleSvg,
    category: 'Interaktif',
  },
  {
    id: 'susun-kata',
    code: 'WORD',
    title: 'Susun Kata',
    desc: 'Susun potongan kata menjadi kalimat yang benar.',
    img: modeSpinnerSvg,
    category: 'Interaktif',
  },
  {
    id: 'cari-kata',
    code: 'GRID',
    title: 'Cari Kata',
    desc: 'Temukan istilah tersembunyi pada papan huruf acak.',
    img: modeQuizSvg,
    category: 'Interaktif',
  },
  {
    id: 'puzzle-gambar',
    code: 'PUZ',
    title: 'Puzzle Gambar',
    desc: 'Jawab soal untuk membuka setiap potongan gambar rahasia.',
    img: modePuzzleSvg,
    category: 'Kompetitif',
  },
] as const

const ACCENT_COLORS = ['#2d64ff', '#a050f5', '#00c9b5', '#ffc04a', '#f94f9c', '#b6bdcc']
const FONT_OPTIONS = ['Nunito', 'Poppins', 'Inter', 'Plus Jakarta Sans', 'Roboto']

function CardCornerWave({ size = 'wide' }: { size?: 'wide' | 'side' }) {
  return (
    <IconAnCardWave
      className={`pointer-events-none absolute bottom-0 right-0 text-[#b5c8ff]/35 ${
        size === 'side' ? 'h-[92px] w-[148px]' : 'h-[98px] w-[220px]'
      }`}
    />
  )
}

function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: () => void
  label: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={checked}
      onClick={onChange}
      className={`relative h-[24px] w-[44px] shrink-0 rounded-full transition-colors ${
        checked ? 'bg-[#2d64ff]' : 'bg-[#b5c2de]'
      }`}
    >
      <span
        className={`absolute top-[3px] size-[18px] rounded-full bg-white transition-transform ${
          checked ? 'left-[23px]' : 'left-[3px]'
        }`}
      />
    </button>
  )
}

export function TeacherQuizSettingsPage() {
  const { showToast } = usePreview()
  const { quizzes } = useAppData()
  const [selectedQuizId, setSelectedQuizId] = useState(quizzes[0]?.id ?? 'energi-terbarukan')
  const selectedQuiz = quizzes.find((q) => q.id === selectedQuizId) ?? quizzes[0]
  const [activeTab, setActiveTab] = useState<SettingsTab>('umum')

  // Tab 1: Umum
  const [quizName, setQuizName] = useState(selectedQuiz?.title ?? 'Kuis Jaringan Komputer & IP')
  const [subject, setSubject] = useState(selectedQuiz?.subject ?? 'Informatika')
  const [gradeClass, setGradeClass] = useState(selectedQuiz?.className ?? 'Kelas X Informatika')
  const [topic, setTopic] = useState('Topologi, DNS & IP Address')
  const [description, setDescription] = useState(
    'Kuis interaktif untuk menguji pemahaman siswa setelah mempelajari modul Jaringan Komputer.',
  )
  const [showAnswers, setShowAnswers] = useState(true)
  const [limitPerQuestion, setLimitPerQuestion] = useState(true)
  const [shuffleQuestions, setShuffleQuestions] = useState(true)
  const [showScore, setShowScore] = useState(true)
  const [duration, setDuration] = useState('15 menit')
  const [questionCount, setQuestionCount] = useState('10 soal')

  // Tab 2: Mode
  const [modeSearch, setModeSearch] = useState('')
  const [modeCat, setModeCat] = useState('Semua kategori')
  const [selectedMode, setSelectedMode] = useState('pilihan-ganda')
  const [scoreSystemOn, setScoreSystemOn] = useState(true)
  const [modeTimerOn, setModeTimerOn] = useState(true)
  const [pointsCorrect, setPointsCorrect] = useState('+10')
  const [pointsWrong, setPointsWrong] = useState('-5')
  const [modeDuration, setModeDuration] = useState('5 menit')
  const [bonusPoint, setBonusPoint] = useState('5 Point')

  // Tab 3: Tampilan
  const [selectedFont, setSelectedFont] = useState('Nunito')
  const [fontSizePx, setFontSizePx] = useState(16)
  const [subtitleLang, setSubtitleLang] = useState('Bahasa Indonesia')
  const [accentColor, setAccentColor] = useState('#2d64ff')
  const [showProgressBar, setShowProgressBar] = useState(true)
  const [showQuestionNum, setShowQuestionNum] = useState(true)
  const [showQuizIdentity, setShowQuizIdentity] = useState(true)

  const activeGameCode = selectedQuiz?.gameCode ?? 'PG101A'
  const shareUrl = `https://brainwall.app/join/${activeGameCode}`

  const filteredModes = GAME_MODES.filter((m) => {
    const q = modeSearch.trim().toLowerCase()
    if (modeCat !== 'Semua kategori' && m.category !== modeCat) return false
    if (!q) return true
    return m.title.toLowerCase().includes(q) || m.desc.toLowerCase().includes(q)
  })

  const copyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
    } catch {
      // ignore clipboard errors in preview
    }
    showToast(`Tautan disalin: ${shareUrl}`)
  }

  return (
    <TeacherLayout solidAvatar>
      <div className="mx-auto max-w-[1230px] space-y-5">
        {/* Heading */}
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
          <h1 className="font-display text-[26px] font-bold leading-tight text-[#172977] sm:text-[32px]">
            Pengaturan Kuis
          </h1>

          <div className="grid w-full grid-cols-1 gap-2.5 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
            <select
              aria-label="Pilih kuis untuk diatur"
              value={selectedQuizId}
              onChange={(e) => {
                const next = quizzes.find((q) => q.id === e.target.value)
                setSelectedQuizId(e.target.value)
                if (next) {
                  setQuizName(next.title)
                  setSubject(next.subject)
                  setGradeClass(next.className)
                  setSelectedMode(next.modeId)
                }
              }}
              className="h-[42px] w-full rounded-[10px] border border-[#d6e2ff] bg-white px-3.5 font-display text-[13px] font-bold text-[#172977] outline-none sm:w-auto sm:max-w-[260px]"
            >
              {quizzes.map((q) => (
                <option key={q.id} value={q.id}>
                  {q.title}
                </option>
              ))}
            </select>

            <Link
              to={`/teacher/quizzes/${selectedQuiz?.modeId ?? 'pilihan-ganda'}/edit${selectedQuiz ? `?quizId=${selectedQuiz.id}` : ''}`}
              className="inline-flex h-[42px] w-full items-center justify-center gap-2 rounded-[10px] bg-[#2563ff] px-4 font-display text-[13.5px] font-bold text-white shadow-sm hover:bg-[#1c52dc] sm:w-auto"
            >
              <Edit3 className="size-4" />
              <span>Susun / Edit Soal</span>
            </Link>
          </div>
        </div>

        {/* Top 4 Navigation Tabs */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { id: 'umum' as const, label: 'Pengaturan Umum', icon: IconSetGear },
            { id: 'mode' as const, label: 'Mode Permainan', icon: IconSetGamepad },
            { id: 'tampilan' as const, label: 'Tampilan', icon: IconSetMonitor },
            { id: 'bagikan' as const, label: 'Akses & Bagikan', icon: IconSetLink },
          ].map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex h-[50px] items-center justify-center gap-2.5 rounded-[10px] font-display text-[14px] font-semibold shadow-[0_6px_14px_rgba(23,41,119,0.07)] transition-all ${
                  active
                    ? 'text-white'
                    : 'bg-white text-[#102678] hover:bg-[#f4f7ff]'
                }`}
                style={
                  active
                    ? { backgroundImage: 'linear-gradient(90deg, #4e8dff 0%, #245cff 100%)' }
                    : undefined
                }
              >
                <Icon className="size-[18px]" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>

        {/* Main 2-Column Area */}
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_342px]">
          {/* Left Column Content */}
          <div className="min-w-0 space-y-5">
            {/* TAB 1: PENGATURAN UMUM */}
            {activeTab === 'umum' && (
              <>
                <section className="relative overflow-hidden rounded-[20px] border border-[#e3e9fc] bg-white/[0.95] p-6 shadow-[0_8px_20px_rgba(23,41,119,0.06)] backdrop-blur-[2px]">
                  <CardCornerWave />
                  <div className="relative z-10">
                    <h2 className="font-display text-[20px] font-bold text-[#172977]">
                      Informasi Kuis
                    </h2>
                    <p className="mt-1 font-display text-[13px] font-medium text-[#697693]">
                      Atur detail dasar untuk kuis yang akan kamu buat.
                    </p>

                    <div className="mt-5 space-y-4">
                      <label className="block">
                        <span className="font-display text-[13px] font-semibold text-[#697693]">
                          Nama Kuis
                        </span>
                        <div className="relative mt-1.5">
                          <input
                            type="text"
                            value={quizName}
                            onChange={(e) => setQuizName(e.target.value)}
                            className="h-[46px] w-full rounded-[10px] border border-[#e0e4f2] bg-[#f7f7fc] pl-3.5 pr-10 font-display text-[14px] font-medium text-[#172977] focus:outline-none focus:ring-2 focus:ring-[#2d64ff]/30"
                          />
                          <IconChevronSmall className="pointer-events-none absolute right-3.5 top-1/2 size-[18px] -translate-y-1/2 text-[#697693]" />
                        </div>
                      </label>

                      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.18fr)]">
                        <label className="block">
                          <span className="font-display text-[13px] font-semibold text-[#697693]">
                            Mata Pelajaran
                          </span>
                          <div className="relative mt-1.5">
                            <select
                              value={subject}
                              onChange={(e) => setSubject(e.target.value)}
                              className="h-[46px] w-full appearance-none rounded-[10px] border border-[#e0e4f2] bg-[#f7f7fc] pl-3.5 pr-9 font-display text-[14px] font-medium text-[#172977] focus:outline-none"
                            >
                              <option>Informatika</option>
                              <option>IPA</option>
                              <option>IPS</option>
                              <option>Bahasa Indonesia</option>
                              <option>Matematika</option>
                            </select>
                            <IconChevronSmall className="pointer-events-none absolute right-3 top-1/2 size-[18px] -translate-y-1/2 text-[#697693]" />
                          </div>
                        </label>

                        <label className="block">
                          <span className="font-display text-[13px] font-semibold text-[#697693]">
                            Kelas
                          </span>
                          <div className="relative mt-1.5">
                            <select
                              value={gradeClass}
                              onChange={(e) => setGradeClass(e.target.value)}
                              className="h-[46px] w-full appearance-none rounded-[10px] border border-[#e0e4f2] bg-[#f7f7fc] pl-3.5 pr-9 font-display text-[14px] font-medium text-[#172977] focus:outline-none"
                            >
                              <option>Kelas X Informatika</option>
                              <option>Kelas IX IPA • Energi</option>
                              <option>Kelas VIII IPS • Nusantara</option>
                              <option>Kelas XI Bahasa Indonesia</option>
                            </select>
                            <IconChevronSmall className="pointer-events-none absolute right-3 top-1/2 size-[18px] -translate-y-1/2 text-[#697693]" />
                          </div>
                        </label>

                        <label className="block">
                          <span className="font-display text-[13px] font-semibold text-[#697693]">
                            Topik
                          </span>
                          <div className="relative mt-1.5">
                            <input
                              type="text"
                              value={topic}
                              onChange={(e) => setTopic(e.target.value)}
                              className="h-[46px] w-full rounded-[10px] border border-[#e0e4f2] bg-[#f7f7fc] pl-3.5 pr-8 font-display text-[13.5px] font-medium text-[#172977] focus:outline-none focus:ring-2 focus:ring-[#2d64ff]/30"
                            />
                            <IconChevronSmall className="pointer-events-none absolute right-2.5 top-1/2 size-[18px] -translate-y-1/2 text-[#697693]" />
                          </div>
                        </label>
                      </div>

                      <label className="block">
                        <span className="font-display text-[13px] font-semibold text-[#697693]">
                          Deskripsi (Opsional)
                        </span>
                        <textarea
                          rows={2}
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          className="mt-1.5 w-full resize-none rounded-[10px] border border-[#e0e4f2] bg-[#f7f7fc] px-3.5 py-2.5 font-display text-[13px] font-medium text-[#172977] focus:outline-none focus:ring-2 focus:ring-[#2d64ff]/30"
                        />
                      </label>
                    </div>
                  </div>
                </section>

                <section className="relative overflow-hidden rounded-[20px] border border-[#e3e9fc] bg-white/[0.95] p-6 shadow-[0_8px_20px_rgba(23,41,119,0.06)] backdrop-blur-[2px]">
                  <CardCornerWave />
                  <div className="relative z-10">
                    <h2 className="font-display text-[20px] font-bold text-[#172977]">
                      Pengaturan Umum
                    </h2>

                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-display text-[14px] font-semibold text-[#172977]">
                            Tampilkan jawaban setelah kuis selesai
                          </p>
                          <p className="font-display text-[12px] text-[#697693]">
                            Siswa dapat melihat jawaban dan pembahasan.
                          </p>
                        </div>
                        <ToggleSwitch
                          checked={showAnswers}
                          onChange={() => setShowAnswers((v) => !v)}
                          label="Tampilkan jawaban setelah kuis selesai"
                        />
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-display text-[14px] font-semibold text-[#172977]">
                            Beri batasan waktu per soal
                          </p>
                          <p className="font-display text-[12px] text-[#697693]">
                            Siswa harus menjawab dalam waktu tertentu.
                          </p>
                        </div>
                        <ToggleSwitch
                          checked={limitPerQuestion}
                          onChange={() => setLimitPerQuestion((v) => !v)}
                          label="Beri batasan waktu per soal"
                        />
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-display text-[14px] font-semibold text-[#172977]">
                            Acak urutan soal
                          </p>
                          <p className="font-display text-[12px] text-[#697693]">
                            Soal akan ditampilkan dalam urutan acak.
                          </p>
                        </div>
                        <ToggleSwitch
                          checked={shuffleQuestions}
                          onChange={() => setShuffleQuestions((v) => !v)}
                          label="Acak urutan soal"
                        />
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-display text-[14px] font-semibold text-[#172977]">
                            Tampilkan nilai
                          </p>
                          <p className="font-display text-[12px] text-[#697693]">
                            Nilai tampil setelah kuis selesai.
                          </p>
                        </div>
                        <ToggleSwitch
                          checked={showScore}
                          onChange={() => setShowScore((v) => !v)}
                          label="Tampilkan nilai"
                        />
                      </div>
                    </div>

                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      <label className="block">
                        <span className="font-display text-[13px] font-semibold text-[#697693]">
                          Waktu Pengerjaan
                        </span>
                        <div className="relative mt-1.5">
                          <select
                            value={duration}
                            onChange={(e) => setDuration(e.target.value)}
                            className="h-[46px] w-full appearance-none rounded-[10px] border border-[#e0e4f2] bg-[#f7f7fc] pl-3.5 pr-10 font-display text-[14px] font-medium text-[#172977] focus:outline-none"
                          >
                            <option>10 menit</option>
                            <option>15 menit</option>
                            <option>20 menit</option>
                            <option>30 menit</option>
                          </select>
                          <IconChevronSmall className="pointer-events-none absolute right-3.5 top-1/2 size-[18px] -translate-y-1/2 text-[#697693]" />
                        </div>
                      </label>

                      <label className="block">
                        <span className="font-display text-[13px] font-semibold text-[#697693]">
                          Jumlah soal
                        </span>
                        <div className="relative mt-1.5">
                          <select
                            value={questionCount}
                            onChange={(e) => setQuestionCount(e.target.value)}
                            className="h-[46px] w-full appearance-none rounded-[10px] border border-[#e0e4f2] bg-[#f7f7fc] pl-3.5 pr-10 font-display text-[14px] font-medium text-[#172977] focus:outline-none"
                          >
                            <option>5 soal</option>
                            <option>10 soal</option>
                            <option>15 soal</option>
                            <option>20 soal</option>
                          </select>
                          <IconChevronSmall className="pointer-events-none absolute right-3.5 top-1/2 size-[18px] -translate-y-1/2 text-[#697693]" />
                        </div>
                      </label>
                    </div>
                  </div>
                </section>
              </>
            )}

            {/* TAB 2: MODE PERMAINAN */}
            {activeTab === 'mode' && (
              <>
                <section className="relative overflow-hidden rounded-[24px] border border-[#e3e9fc] bg-white/[0.95] p-6 shadow-[0_8px_20px_rgba(23,41,119,0.06)] backdrop-blur-[2px]">
                  <CardCornerWave />
                  <div className="relative z-10">
                    <div className="flex items-center gap-3">
                      <IconSetGamepad className="size-6 shrink-0 text-[#2563ff]" />
                      <div>
                        <h2 className="font-display text-[21px] font-bold text-[#172977]">
                          Pilih Mode Permainan
                        </h2>
                        <p className="font-display text-[13px] font-medium text-[#697693]">
                          Temukan permainan yang cocok untuk tujuan belajarmu.
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-3">
                      <input
                        type="search"
                        value={modeSearch}
                        onChange={(e) => setModeSearch(e.target.value)}
                        placeholder="Cari game berdasarkan nama..."
                        className="h-[44px] min-w-[220px] flex-1 rounded-[10px] border border-[#e0e4f2] bg-[#f7f7fc] px-4 font-display text-[14px] font-medium text-[#172977] placeholder:text-[#697693] focus:outline-none"
                      />
                      <div className="relative">
                        <select
                          aria-label="Filter kategori game"
                          value={modeCat}
                          onChange={(e) => setModeCat(e.target.value)}
                          className="h-[44px] appearance-none rounded-[10px] border border-[#dce7f6] bg-white pl-4 pr-10 font-display text-[14px] font-semibold text-[#2d64ff] focus:outline-none"
                        >
                          <option>Semua kategori</option>
                          <option>Umum</option>
                          <option>Kompetitif</option>
                          <option>Interaktif</option>
                        </select>
                        <IconChevronSmall className="pointer-events-none absolute right-3 top-1/2 size-[18px] -translate-y-1/2 text-[#2d64ff]" />
                      </div>
                    </div>

                    <div className="mt-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                      {filteredModes.map((mode) => {
                        const active = selectedMode === mode.id
                        return (
                          <button
                            key={mode.id}
                            type="button"
                            onClick={() => setSelectedMode(mode.id)}
                            className={`relative flex min-h-[146px] flex-col justify-between overflow-hidden rounded-[18px] p-4 text-left transition-all ${
                              active
                                ? 'border-2 border-[#2d64ff] shadow-md'
                                : 'border border-[#e7ecff] hover:border-[#b5c8ff]'
                            }`}
                            style={{
                              backgroundImage: active
                                ? 'linear-gradient(135deg, #e8f1ff 0%, #e4e7ff 100%)'
                                : 'linear-gradient(135deg, #ffffff 0%, #f5f6ff 100%)',
                            }}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`rounded-[10px] px-2.5 py-0.5 font-display text-[11px] font-bold ${
                                  active ? 'bg-[#2d64ff] text-white' : 'bg-[#eaf0ff] text-[#2d64ff]'
                                }`}
                              >
                                {mode.code}
                              </span>
                              {active && (
                                <span className="inline-flex items-center gap-1 font-display text-[11px] font-bold text-[#2d64ff]">
                                  <IconScheduleCheck className="size-3.5" />
                                  Dipilih
                                </span>
                              )}
                            </div>

                            <div className="relative z-10 pr-16">
                              <p className="font-display text-[16px] font-bold text-[#172977]">
                                {mode.title}
                              </p>
                              <p className="mt-1 font-display text-[12px] font-medium leading-snug text-[#697693]">
                                {mode.desc}
                              </p>
                            </div>

                            <img
                              src={mode.img}
                              alt=""
                              className="pointer-events-none absolute -bottom-1 right-1 h-[84px] w-auto object-contain"
                            />
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </section>

                <section className="relative overflow-hidden rounded-[24px] border border-[#e3e9fc] bg-white/[0.95] p-6 shadow-[0_8px_20px_rgba(23,41,119,0.06)] backdrop-blur-[2px]">
                  <CardCornerWave />
                  <div className="relative z-10">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <h2 className="font-display text-[20px] font-bold text-[#172977]">
                          Pengaturan Mode Permainan
                        </h2>
                        <p className="font-display text-[13px] font-medium text-[#697693]">
                          Atur sistem penilaian dan durasi kuis.
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-5">
                        <div className="flex items-center gap-2.5 font-display text-[12px] font-semibold text-[#697693]">
                          <span>Sistem Skor</span>
                          <ToggleSwitch
                            checked={scoreSystemOn}
                            onChange={() => setScoreSystemOn((v) => !v)}
                            label="Sistem Skor"
                          />
                        </div>
                        <div className="flex items-center gap-2.5 font-display text-[12px] font-semibold text-[#697693]">
                          <span>Timer</span>
                          <ToggleSwitch
                            checked={modeTimerOn}
                            onChange={() => setModeTimerOn((v) => !v)}
                            label="Timer"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      <label className="block">
                        <span className="font-display text-[12px] font-semibold text-[#697693]">
                          Poin per Jawaban Benar
                        </span>
                        <input
                          type="text"
                          value={pointsCorrect}
                          onChange={(e) => setPointsCorrect(e.target.value)}
                          className="mt-1.5 h-[44px] w-full rounded-[12px] border border-[#e0e4f2] bg-[#f4f5ff] px-3.5 font-display text-[14px] font-medium text-[#172977]"
                        />
                      </label>
                      <label className="block">
                        <span className="font-display text-[12px] font-semibold text-[#697693]">
                          Pengurangan Poin (Salah)
                        </span>
                        <input
                          type="text"
                          value={pointsWrong}
                          onChange={(e) => setPointsWrong(e.target.value)}
                          className="mt-1.5 h-[44px] w-full rounded-[12px] border border-[#e0e4f2] bg-[#f4f5ff] px-3.5 font-display text-[14px] font-medium text-[#172977]"
                        />
                      </label>
                      <label className="block">
                        <span className="font-display text-[12px] font-semibold text-[#697693]">
                          Durasi Waktu
                        </span>
                        <div className="relative mt-1.5">
                          <select
                            value={modeDuration}
                            onChange={(e) => setModeDuration(e.target.value)}
                            className="h-[44px] w-full appearance-none rounded-[12px] border border-[#e0e4f2] bg-[#f4f5ff] pl-3.5 pr-9 font-display text-[14px] font-medium text-[#172977]"
                          >
                            <option>5 menit</option>
                            <option>10 menit</option>
                            <option>15 menit</option>
                          </select>
                          <IconChevronSmall className="pointer-events-none absolute right-3 top-1/2 size-[18px] -translate-y-1/2 text-[#697693]" />
                        </div>
                      </label>
                      <label className="block">
                        <span className="font-display text-[12px] font-semibold text-[#697693]">
                          Bonus Skor
                        </span>
                        <input
                          type="text"
                          value={bonusPoint}
                          onChange={(e) => setBonusPoint(e.target.value)}
                          className="mt-1.5 h-[44px] w-full rounded-[12px] border border-[#e0e4f2] bg-[#f4f5ff] px-3.5 font-display text-[14px] font-medium text-[#172977]"
                        />
                      </label>
                    </div>

                    <p className="mt-4 font-display text-[12px] font-medium text-[#697693]">
                      Mode permainan yang tepat dapat meningkatkan fokus dan motivasi belajar siswa.
                    </p>
                  </div>
                </section>
              </>
            )}

            {/* TAB 3: TAMPILAN */}
            {activeTab === 'tampilan' && (
              <>
                <section className="relative overflow-hidden rounded-[20px] border border-[#e3e9fc] bg-white/[0.95] p-6 shadow-[0_8px_20px_rgba(23,41,119,0.06)] backdrop-blur-[2px]">
                  <CardCornerWave />
                  <div className="relative z-10">
                    <h2 className="font-display text-[20px] font-bold text-[#172977]">
                      Pengaturan Font
                    </h2>
                    <p className="mt-1 font-display text-[13px] font-medium text-[#697693]">
                      Atur jenis huruf dan ukuran teks pada kuis.
                    </p>

                    <p className="mt-4 font-display text-[13px] font-semibold text-[#697693]">
                      Pilih Font
                    </p>
                    <div className="mt-2.5 grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
                      {FONT_OPTIONS.map((font) => {
                        const active = selectedFont === font
                        return (
                          <button
                            key={font}
                            type="button"
                            onClick={() => setSelectedFont(font)}
                            className={`rounded-[10px] border p-3.5 text-left transition-colors ${
                              active
                                ? 'border-[#2d64ff] bg-[#eaf0ff]'
                                : 'border-[#e7ecff] bg-white hover:bg-[#f7f9ff]'
                            }`}
                          >
                            <p
                              className={`font-display text-[22px] font-bold ${
                                active ? 'text-[#2d64ff]' : 'text-[#172977]'
                              }`}
                            >
                              Aa
                            </p>
                            <p className="mt-1 truncate font-display text-[11px] font-semibold text-[#697693]">
                              {font}
                            </p>
                          </button>
                        )
                      })}
                    </div>

                    <div className="mt-6 flex flex-wrap items-center gap-4">
                      <span className="font-display text-[14px] font-semibold text-[#172977]">
                        Ukuran Font
                      </span>
                      <button
                        type="button"
                        onClick={() => setFontSizePx((v) => Math.max(12, v - 1))}
                        aria-label="Perkecil font"
                        className="flex size-7 items-center justify-center rounded-full bg-[#2563ff] text-white"
                      >
                        <Minus className="size-4" />
                      </button>
                      <input
                        type="range"
                        min={12}
                        max={24}
                        value={fontSizePx}
                        onChange={(e) => setFontSizePx(Number(e.target.value))}
                        className="w-56 accent-[#2d64ff]"
                      />
                      <button
                        type="button"
                        onClick={() => setFontSizePx((v) => Math.min(24, v + 1))}
                        aria-label="Perbesar font"
                        className="flex size-7 items-center justify-center rounded-full bg-[#2563ff] text-white"
                      >
                        <Plus className="size-4" />
                      </button>
                      <span className="ml-auto font-display text-[14px] font-bold text-[#172977]">
                        {fontSizePx}px
                      </span>
                    </div>
                  </div>
                </section>

                <section className="relative overflow-hidden rounded-[20px] border border-[#e3e9fc] bg-white/[0.95] p-6 shadow-[0_8px_20px_rgba(23,41,119,0.06)] backdrop-blur-[2px]">
                  <CardCornerWave />
                  <div className="relative z-10">
                    <h2 className="font-display text-[20px] font-bold text-[#172977]">Subtitle</h2>
                    <p className="mt-1 font-display text-[13px] font-medium text-[#697693]">
                      Atur bahasa subtitle yang akan ditampilkan di kuis.
                    </p>
                    <div className="mt-4 flex flex-wrap items-center gap-4">
                      <div className="relative w-full max-w-[360px]">
                        <select
                          aria-label="Pilih bahasa subtitle"
                          value={subtitleLang}
                          onChange={(e) => setSubtitleLang(e.target.value)}
                          className="h-[44px] w-full appearance-none rounded-[10px] border border-[#e0e4f2] bg-[#f7f7fc] pl-4 pr-10 font-display text-[14px] font-medium text-[#172977] focus:outline-none"
                        >
                          <option>Bahasa Indonesia</option>
                          <option>English</option>
                          <option>Bahasa Sunda / Daerah</option>
                        </select>
                        <IconChevronSmall className="pointer-events-none absolute right-3.5 top-1/2 size-[18px] -translate-y-1/2 text-[#697693]" />
                      </div>
                      <p className="font-display text-[13px] font-medium text-[#697693]">
                        Subtitle akan muncul di bagian bawah saat kuis dimainkan.
                      </p>
                    </div>
                  </div>
                </section>

                <section className="relative overflow-hidden rounded-[20px] border border-[#e3e9fc] bg-white/[0.95] p-6 shadow-[0_8px_20px_rgba(23,41,119,0.06)] backdrop-blur-[2px]">
                  <CardCornerWave />
                  <div className="relative z-10">
                    <div className="flex items-center gap-2.5">
                      <IconSetPalette className="size-6 shrink-0 text-[#1174ff]" />
                      <div>
                        <h2 className="font-display text-[20px] font-bold text-[#172977]">
                          Pengaturan Visual Kuis
                        </h2>
                        <p className="font-display text-[13px] font-medium text-[#697693]">
                          Sesuaikan warna aksen dan elemen visual kuis.
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 grid gap-6 lg:grid-cols-2">
                      <div>
                        <p className="font-display text-[13px] font-semibold text-[#697693]">
                          Warna Aksen
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-3.5">
                          {ACCENT_COLORS.map((hex) => {
                            const picked = accentColor === hex
                            return (
                              <button
                                key={hex}
                                type="button"
                                onClick={() => setAccentColor(hex)}
                                aria-label={`Pilih warna aksen ${hex}`}
                                className="flex size-[34px] items-center justify-center rounded-full shadow-sm transition-transform hover:scale-105"
                                style={{ backgroundColor: hex }}
                              >
                                {picked && <IconScheduleCheck className="size-4 text-white" />}
                              </button>
                            )
                          })}
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-display text-[14px] font-semibold text-[#172977]">
                            Tampilkan progress bar
                          </span>
                          <ToggleSwitch
                            checked={showProgressBar}
                            onChange={() => setShowProgressBar((v) => !v)}
                            label="Tampilkan progress bar"
                          />
                        </div>
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-display text-[14px] font-semibold text-[#172977]">
                            Tampilkan nomor soal
                          </span>
                          <ToggleSwitch
                            checked={showQuestionNum}
                            onChange={() => setShowQuestionNum((v) => !v)}
                            label="Tampilkan nomor soal"
                          />
                        </div>
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-display text-[14px] font-semibold text-[#172977]">
                            Tampilkan identitas kuis
                          </span>
                          <ToggleSwitch
                            checked={showQuizIdentity}
                            onChange={() => setShowQuizIdentity((v) => !v)}
                            label="Tampilkan identitas kuis"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              </>
            )}

            {/* TAB 4: AKSES & BAGIKAN */}
            {activeTab === 'bagikan' && (
              <>
                <section className="relative overflow-hidden rounded-[20px] border border-[#e3e9fc] bg-white/[0.95] p-6 shadow-[0_8px_20px_rgba(23,41,119,0.06)] backdrop-blur-[2px]">
                  <CardCornerWave />
                  <div className="relative z-10">
                    <h2 className="font-display text-[20px] font-bold text-[#172977]">
                      Link Akses Kuis
                    </h2>
                    <p className="mt-1 font-display text-[13px] font-medium text-[#697693]">
                      Bagikan link ini kepada siswa untuk mengakses kuis.
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <input
                        type="text"
                        readOnly
                        value={shareUrl}
                        className="h-[46px] min-w-[220px] flex-1 rounded-[10px] border border-[#e0e4f2] bg-[#f7f7fc] px-3.5 font-display text-[14px] font-medium text-[#172977]"
                      />
                      <button
                        type="button"
                        onClick={copyShareUrl}
                        className="inline-flex h-[42px] items-center gap-2 rounded-[10px] border border-[#dce7f6] bg-white px-4 font-display text-[14px] font-semibold text-[#2d64ff] hover:bg-[#f4f7ff]"
                      >
                        <Copy className="size-4" />
                        <span>Salin</span>
                      </button>
                      <Link
                        to="/classes/informatika-x/kuis"
                        className="inline-flex h-[42px] items-center gap-2 rounded-[10px] bg-[#2d64ff] px-4 font-display text-[14px] font-semibold text-white hover:bg-[#1e54db]"
                      >
                        <span>Buka Link</span>
                        <ExternalLink className="size-4" />
                      </Link>
                    </div>

                    <p className="mt-3 font-display text-[13px] font-medium text-[#697693]">
                      Link ini dapat digunakan kapan saja selama kuis masih aktif.
                    </p>
                  </div>
                </section>

                <section className="relative overflow-hidden rounded-[20px] border border-[#e3e9fc] bg-white/[0.95] p-6 shadow-[0_8px_20px_rgba(23,41,119,0.06)] backdrop-blur-[2px]">
                  <CardCornerWave />
                  <div className="relative z-10">
                    <div className="flex items-center gap-2.5">
                      <IconSetQrCode className="size-7 shrink-0 text-[#2d64ff]" />
                      <div>
                        <h2 className="font-display text-[20px] font-bold text-[#172977]">Kode QR</h2>
                        <p className="font-display text-[13px] font-medium text-[#697693]">
                          Scan QR code ini agar siswa dapat langsung bergabung ke kuis.
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-6">
                      {/* Crisp Vector QR Representation */}
                      <div className="flex size-[136px] shrink-0 items-center justify-center rounded-[14px] border border-[#e3e8ff] bg-[#fafbff] p-3">
                        <svg viewBox="0 0 21 21" className="size-full text-[#172977]">
                          <rect width="7" height="7" x="0" y="0" rx="1" fill="currentColor" />
                          <rect width="3" height="3" x="2" y="2" fill="#ffffff" />
                          <rect width="7" height="7" x="14" y="0" rx="1" fill="currentColor" />
                          <rect width="3" height="3" x="16" y="2" fill="#ffffff" />
                          <rect width="7" height="7" x="0" y="14" rx="1" fill="currentColor" />
                          <rect width="3" height="3" x="2" y="16" fill="#ffffff" />
                          <rect width="2" height="2" x="9" y="1" fill="currentColor" />
                          <rect width="2" height="3" x="9" y="5" fill="#2d64ff" />
                          <rect width="3" height="2" x="9" y="10" fill="#2d64ff" />
                          <rect width="2" height="2" x="14" y="10" fill="currentColor" />
                          <rect width="3" height="3" x="17" y="13" fill="currentColor" />
                          <rect width="2" height="4" x="9" y="15" fill="currentColor" />
                          <rect width="3" height="2" x="14" y="18" fill="currentColor" />
                          <rect width="2" height="2" x="19" y="19" fill="currentColor" />
                        </svg>
                      </div>

                      <div>
                        <p className="font-display text-[17px] font-semibold text-[#172977]">
                          Akses cepat dari perangkat siswa
                        </p>
                        <p className="mt-1 font-display text-[13px] font-medium text-[#697693]">
                          Tampilkan kode QR di kelas atau bagikan sebagai gambar.
                        </p>
                        <div className="mt-4 flex flex-wrap items-center gap-4">
                          <button
                            type="button"
                            onClick={() => showToast('Kode QR PNG 512x512 diunduh.')}
                            className="inline-flex h-[42px] items-center gap-2 rounded-[10px] border border-[#dce7f6] bg-white px-4 font-display text-[14px] font-semibold text-[#087cff] hover:bg-[#f4f7ff]"
                          >
                            <IconResultDownload className="size-4" />
                            <span>Unduh QR</span>
                          </button>
                          <span className="font-display text-[12px] font-medium text-[#697693]">
                            Format: PNG • Ukuran: 512x512
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                <section className="relative overflow-hidden rounded-[20px] border border-[#e3e9fc] bg-white/[0.95] p-6 shadow-[0_8px_20px_rgba(23,41,119,0.06)] backdrop-blur-[2px]">
                  <CardCornerWave />
                  <div className="relative z-10">
                    <h2 className="font-display text-[20px] font-bold text-[#172977]">
                      Bagikan ke Siswa
                    </h2>
                    <p className="mt-1 font-display text-[13px] font-medium text-[#697693]">
                      Bagikan kuis dengan mudah melalui berbagai cara.
                    </p>

                    <div className="mt-4 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={copyShareUrl}
                        className="inline-flex h-[42px] items-center gap-2 rounded-[10px] border border-[#dce7f6] bg-white px-4 font-display text-[14px] font-semibold text-[#2d64ff] hover:bg-[#f4f7ff]"
                      >
                        <Copy className="size-4" />
                        <span>Copy Link</span>
                      </button>
                      {['WhatsApp', 'Google Classroom', 'Bagikan Lainnya'].map((channel) => (
                        <button
                          key={channel}
                          type="button"
                          onClick={() => showToast(`Membagikan kuis via ${channel}...`)}
                          className="inline-flex h-[42px] items-center gap-2 rounded-[10px] border border-[#dce7f6] bg-white px-4 font-display text-[14px] font-semibold text-[#2d64ff] hover:bg-[#f4f7ff]"
                        >
                          <Share2 className="size-4" />
                          <span>{channel}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </section>
              </>
            )}

            {/* Save Settings CTA */}
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => showToast('Semua pengaturan kuis berhasil disimpan.')}
                className="inline-flex h-[44px] min-w-[220px] items-center justify-center rounded-[10px] px-6 font-display text-[14px] font-semibold text-white shadow-[0_8px_18px_rgba(36,92,255,0.22)] hover:opacity-95"
                style={{ backgroundImage: 'linear-gradient(90deg, #508bff 0%, #245cff 100%)' }}
              >
                Simpan Pengaturan
              </button>
            </div>
          </div>

          {/* Right Column: Quiz Summary + Tips */}
          <aside className="space-y-4">
            <section className="relative overflow-hidden rounded-[20px] border border-[#e3e9fc] bg-white/[0.95] p-6 shadow-[0_8px_20px_rgba(23,41,119,0.06)] backdrop-blur-[2px]">
              <CardCornerWave size="side" />
              <div className="relative z-10">
                <p className="font-display text-[12px] font-bold tracking-wider text-[#2d64ff]">
                  RINGKASAN KUIS
                </p>
                <h2 className="mt-2 font-display text-[23px] font-bold text-[#172977]">{subject}</h2>
                <p className="mt-0.5 font-display text-[15px] font-semibold text-[#172977]">
                  {topic}
                </p>
                <p className="mt-3 font-display text-[14px] font-medium text-[#697693]">
                  {gradeClass}
                </p>

                <hr className="my-5 border-[#e0e4f2]" />

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="font-display text-[21px] font-bold text-[#172977]">
                      {questionCount}
                    </p>
                    <p className="font-display text-[12px] font-medium text-[#697693]">
                      Jumlah soal
                    </p>
                  </div>
                  <div>
                    <p className="font-display text-[21px] font-bold text-[#172977]">
                      {activeTab === 'mode' ? modeDuration : duration}
                    </p>
                    <p className="font-display text-[12px] font-medium text-[#697693]">
                      Waktu pengerjaan
                    </p>
                  </div>
                </div>

                <div className="mt-6 space-y-2.5">
                  <Link
                    to={`/teacher/quizzes/${selectedQuiz?.modeId ?? 'pilihan-ganda'}/edit${selectedQuiz ? `?quizId=${selectedQuiz.id}` : ''}`}
                    className="inline-flex h-[42px] w-full items-center justify-center gap-2 rounded-[10px] bg-[#2563ff] font-display text-[14px] font-semibold text-white hover:bg-[#1c52dc]"
                  >
                    <Edit3 className="size-4" />
                    <span>Susun / Edit Soal</span>
                  </Link>
                  <Link
                    to={`/teacher/quizzes/${selectedQuiz?.modeId ?? 'pilihan-ganda'}/preview`}
                    className="inline-flex h-[42px] w-full items-center justify-center rounded-[10px] border border-[#d6e2ff] bg-[#f4f7ff] font-display text-[14px] font-semibold text-[#2563ff] hover:bg-[#eaf0ff]"
                  >
                    Tinjau kuis
                  </Link>
                </div>
              </div>
            </section>

            <section className="relative overflow-hidden rounded-[20px] border border-[#dce6ff] bg-[#eaf0ff]/[0.95] p-6 shadow-[0_8px_20px_rgba(23,41,119,0.05)] backdrop-blur-[2px]">
              <CardCornerWave size="side" />
              <div className="relative z-10">
                <h3 className="font-display text-[18px] font-bold text-[#172977]">
                  Tips Pengaturan
                </h3>
                <ul className="mt-4 space-y-3">
                  {[
                    'Gunakan nama yang jelas dan mudah diingat oleh siswa.',
                    'Pilih mata pelajaran dan kelas yang sesuai.',
                    'Atur waktu pengerjaan agar tetap fokus.',
                    'Gunakan mode acak untuk mengurangi kecurangan.',
                    'Pastikan jumlah soal sesuai tujuan pembelajaran.',
                  ].map((tip) => (
                    <li key={tip} className="flex items-start gap-2.5">
                      <IconSetCircleCheck className="mt-0.5 size-[18px] shrink-0 text-[#2d64ff]" />
                      <span className="font-display text-[12px] font-medium leading-relaxed text-[#697693]">
                        {tip}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </TeacherLayout>
  )
}
