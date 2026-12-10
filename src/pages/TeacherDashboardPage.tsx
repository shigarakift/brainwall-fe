import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BadgeHelp,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock3,
  Copy,
  EllipsisVertical,
  Eye,
  Link2,
  ListChecks,
  MessagesSquare,
  Pause,
  Play,
  Plus,
  QrCode,
  Rocket,
  RotateCcw,
  Share2,
  Timer,
  X,
} from 'lucide-react'
import { TeacherLayout } from '@/components/layout/TeacherLayout'
import { useAppData } from '@/context/AppDataContext'
import { usePreview } from '@/context/PreviewContext'
import {
  MOCK_SAMPLE_QUESTIONS,
  MOCK_SESSION_PARTICIPANTS,
  type SessionParticipant,
} from '@/data/mockPart1'

type DashboardTab = 'progres' | 'detail' | 'pengaturan'
type ParticipantFilter = 'Semua' | SessionParticipant['status']

const AVATAR_TONES = [
  'bg-[#e8f1ff] text-[#246bfd]',
  'bg-[#e6f8f1] text-[#179b6b]',
  'bg-[#f2edff] text-[#7354f5]',
  'bg-[#fff3e4] text-[#d97706]',
  'bg-[#ffeef2] text-[#e11d48]',
]

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'S'
  if (parts.length === 1) return (parts[0] ?? 'S').slice(0, 2).toUpperCase()
  return `${parts[0]?.[0] ?? ''}${parts[1]?.[0] ?? ''}`.toUpperCase()
}

export function TeacherDashboardPage() {
  const { showToast } = usePreview()
  const { quizzes } = useAppData()

  const [selectedSessionQuizId, setSelectedSessionQuizId] = useState(
    quizzes[0]?.id ?? 'energi-terbarukan',
  )
  const activeSessionQuiz =
    quizzes.find((q) => q.id === selectedSessionQuizId) ?? quizzes[0]

  const [activeTab, setActiveTab] = useState<DashboardTab>('progres')
  const [participantFilter, setParticipantFilter] = useState<ParticipantFilter>('Semua')
  const [page, setPage] = useState(1)
  const [sessionOpen, setSessionOpen] = useState(true)
  const [timerPaused, setTimerPaused] = useState(false)
  const [totalDurationSeconds, setTotalDurationSeconds] = useState(15 * 60)
  const [remainingSeconds, setRemainingSeconds] = useState(12 * 60 + 34)
  const [shareModalOpen, setShareModalOpen] = useState(false)
  const [closeConfirmOpen, setCloseConfirmOpen] = useState(false)
  const [openRowMenu, setOpenRowMenu] = useState<number | null>(null)

  const [settings, setSettings] = useState({
    shuffleQuestions: true,
    showLeaderboard: true,
    standardIntegrity: true,
    allowLateJoin: true,
  })

  useEffect(() => {
    if (!sessionOpen || timerPaused) return
    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [sessionOpen, timerPaused])

  const participantStats = useMemo(() => {
    const total = MOCK_SESSION_PARTICIPANTS.length
    const working = MOCK_SESSION_PARTICIPANTS.filter((p) => p.status === 'Mengerjakan').length
    const completed = MOCK_SESSION_PARTICIPANTS.filter((p) => p.status === 'Selesai').length
    const notJoined = MOCK_SESSION_PARTICIPANTS.filter(
      (p) => p.status === 'Belum bergabung',
    ).length
    const joined = working + completed
    return { total, working, completed, notJoined, joined }
  }, [])

  const filteredParticipants = useMemo(() => {
    if (participantFilter === 'Semua') return MOCK_SESSION_PARTICIPANTS
    return MOCK_SESSION_PARTICIPANTS.filter((p) => p.status === participantFilter)
  }, [participantFilter])

  const pageSize = 5
  const totalPages = Math.max(1, Math.ceil(filteredParticipants.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const visibleParticipants = filteredParticipants.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  )

  const minutes = String(Math.floor(remainingSeconds / 60)).padStart(2, '0')
  const seconds = String(remainingSeconds % 60).padStart(2, '0')
  const timeProgressPercent = Math.max(
    4,
    Math.min(100, (remainingSeconds / Math.max(1, totalDurationSeconds)) * 100),
  )
  const isLowTime = remainingSeconds > 0 && remainingSeconds <= 60

  const donutRadius = 46
  const donutCircumference = 2 * Math.PI * donutRadius
  const joinedRatio = participantStats.joined / Math.max(1, participantStats.total)
  const donutOffset = donutCircumference * (1 - joinedRatio)

  const copyValue = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // Clipboard API may be blocked in insecure previews; toast still informs user.
    }
    showToast(`${label} disalin: ${text}`)
  }

  const handleAddMinute = () => {
    setRemainingSeconds((prev) => prev + 60)
    setTotalDurationSeconds((prev) => prev + 60)
    showToast('Waktu sesi ditambah 1 menit.')
  }

  const handleResetTimer = () => {
    setTotalDurationSeconds(15 * 60)
    setRemainingSeconds(15 * 60)
    setTimerPaused(false)
    showToast('Timer sesi direset ke 15:00.')
  }

  return (
    <TeacherLayout breadcrumb="Ruang guru  /  Sesi Kelas" showNotificationBell solidAvatar>
      <div className="mx-auto max-w-[1240px] pt-1">
        {/* Page Heading */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-[26px] font-bold leading-tight text-ink-dash sm:text-[30px]">
              {sessionOpen ? 'Sesi Sedang Berlangsung' : 'Sesi Telah Ditutup'}
            </h1>
            <span
              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1 font-display text-xs font-bold ${
                sessionOpen
                  ? 'bg-status-success-bg text-status-success'
                  : 'bg-status-danger-bg text-status-danger'
              }`}
            >
              <span className="relative flex size-2">
                {sessionOpen && (
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-status-success opacity-75" />
                )}
                <span
                  className={`relative inline-flex size-2 rounded-full ${
                    sessionOpen ? 'bg-status-success' : 'bg-status-danger'
                  }`}
                />
              </span>
              <span>{sessionOpen ? 'Aktif Live' : 'Ditutup'}</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShareModalOpen(true)}
              className="inline-flex h-[40px] items-center gap-2 rounded-[10px] border border-[#d6e4ff] bg-white px-4 font-display text-[13px] font-bold text-ink-dash shadow-sm transition-colors hover:border-[#246bfd] hover:text-[#246bfd]"
            >
              <QrCode className="size-4 text-[#246bfd]" />
              <span>Tampilkan QR</span>
            </button>
            <Link
              to="/play/preview"
              className="inline-flex h-[40px] items-center gap-2 rounded-[10px] bg-[#edf3ff] px-4 font-display text-[13px] font-bold text-[#246bfd] transition-colors hover:bg-[#dfeaff]"
            >
              <Eye className="size-4" />
              <span>Pratinjau Kuis</span>
            </Link>
          </div>
        </div>

        {/* Two-column body */}
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
          {/* Left Main Column */}
          <div className="min-w-0 space-y-5">
            {/* Aktivitas & Undangan Card */}
            <section className="min-w-0 rounded-[18px] border border-[#e3ecfc] bg-white p-5 shadow-[0_6px_20px_rgba(23,41,119,0.05)] sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#eef4ff] px-2.5 py-1 font-display text-[12px] font-bold text-[#246bfd]">
                      <ClipboardList className="size-3.5" />
                      <span>{activeSessionQuiz?.modeLabel || 'Pilihan Ganda'}</span>
                    </span>
                    <span className="inline-flex items-center rounded-[8px] bg-[#f4f7fc] px-2.5 py-1 font-display text-[12px] font-semibold text-[#52658d]">
                      {activeSessionQuiz?.questionCount ?? 10} Soal • {activeSessionQuiz?.className || 'Kelas Aktif'}
                    </span>
                  </div>

                  <h2 className="mt-2.5 font-display text-[22px] font-bold text-ink-dash sm:text-[24px]">
                    {activeSessionQuiz?.title || 'Penggunaan Energi Terbarukan'}
                  </h2>
                </div>

                <select
                  aria-label="Pilih kuis untuk sesi kelas"
                  value={selectedSessionQuizId}
                  onChange={(e) => {
                    setSelectedSessionQuizId(e.target.value)
                    const picked = quizzes.find((q) => q.id === e.target.value)
                    if (picked) showToast(`Sesi dialihkan ke "${picked.title}".`)
                  }}
                  className="h-[36px] max-w-[230px] rounded-[10px] border border-[#d6e4ff] bg-[#f8fbff] px-3 font-display text-[12.5px] font-bold text-[#122879] outline-none"
                >
                  {quizzes.map((q) => (
                    <option key={q.id} value={q.id}>
                      Ganti Kuis: {q.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-4 flex flex-col justify-between gap-4 rounded-[14px] border border-[#e6eefc] bg-[#f8fbff] p-4 sm:flex-row sm:items-center sm:px-5">
                {/* Kode Sesi */}
                <div>
                  <p className="font-display text-[11px] font-bold uppercase tracking-wider text-ink-dash-muted">
                    Kode Sesi
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
                    <span className="tabular rounded-[10px] border border-[#d6e4ff] bg-white px-3.5 py-1.5 font-display text-[26px] font-bold leading-none tracking-[0.12em] text-ink-dash sm:text-[28px]">
                      B7K3F9
                    </span>
                    <button
                      type="button"
                      onClick={() => copyValue('B7K3F9', 'Kode sesi')}
                      className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#e0e9fb] bg-white px-3 py-1.5 font-display text-[12px] font-bold text-[#3f5585] transition-colors hover:border-[#246bfd] hover:text-[#246bfd]"
                    >
                      <Copy className="size-3.5" />
                      <span>Salin kode</span>
                    </button>
                  </div>
                </div>

                <div className="hidden h-[56px] w-px bg-[#e1ebfc] sm:block" />

                {/* Link Undangan */}
                <div className="min-w-0 flex-1">
                  <p className="font-display text-[11px] font-bold uppercase tracking-wider text-ink-dash-muted">
                    Link Undangan
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    <span className="inline-flex min-w-0 items-center gap-2 rounded-[10px] border border-[#e1ebfc] bg-white px-3 py-1.5">
                      <Link2 className="size-4 shrink-0 text-[#246bfd]" />
                      <span className="truncate font-display text-[12.5px] font-bold text-ink-dash">
                        brainwall.app/join/B7K3F9
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        copyValue('https://brainwall.app/join/B7K3F9', 'Link undangan')
                      }
                      className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#e0e9fb] bg-white px-3 py-1.5 font-display text-[12px] font-bold text-[#3f5585] transition-colors hover:border-[#246bfd] hover:text-[#246bfd]"
                    >
                      <Copy className="size-3.5" />
                      <span>Salin link</span>
                    </button>
                  </div>
                </div>

                {/* Bagikan CTA */}
                <button
                  type="button"
                  onClick={() => setShareModalOpen(true)}
                  className="inline-flex h-[42px] shrink-0 items-center justify-center gap-2 rounded-[10px] bg-[#246bfd] px-5 font-display text-[13.5px] font-bold text-white shadow-xs transition-colors hover:bg-brand-hover"
                >
                  <Share2 className="size-4" />
                  <span>Bagikan</span>
                </button>
              </div>
            </section>

            {/* Progres & Peserta Card */}
            <section className="min-w-0 rounded-[20px] border border-[#e2ebfc] bg-white p-4 shadow-[0_8px_24px_rgba(23,41,119,0.06)] sm:p-6">
              {/* Tabs */}
              <div
                role="tablist"
                aria-label="Tab informasi sesi"
                className="flex gap-8 overflow-x-auto border-b border-border-dash px-1 sm:gap-12 sm:px-2"
              >
                {(
                  [
                    { id: 'progres', label: 'Progres Siswa' },
                    { id: 'detail', label: 'Detail Aktivitas' },
                    { id: 'pengaturan', label: 'Pengaturan' },
                  ] as const
                ).map((tab) => {
                  const active = activeTab === tab.id
                  return (
                    <button
                      key={tab.id}
                      role="tab"
                      aria-selected={active}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`shrink-0 border-b-[3px] pb-3.5 pt-1 font-display text-[14px] font-bold transition-colors ${
                        active
                          ? 'border-[#246bfd] text-[#246bfd]'
                          : 'border-transparent text-ink-dash-muted hover:text-ink-dash'
                      }`}
                    >
                      {tab.label}
                    </button>
                  )
                })}
              </div>

              {/* Tab 1: Progres Siswa */}
              {activeTab === 'progres' && (
                <div className="pt-5">
                  {/* Top metrics row: Donut + Breakdown + Clean Simple Timer */}
                  <div className="grid gap-4 lg:grid-cols-[172px_1fr_256px]">
                    {/* Donut Ring */}
                    <div className="flex flex-col items-center justify-center rounded-[14px] border border-[#e9f0fc] bg-[#fbfdff] p-4">
                      <div className="relative size-[108px]">
                        <svg viewBox="0 0 110 110" className="size-full -rotate-90">
                          <circle
                            cx="55"
                            cy="55"
                            r={donutRadius}
                            fill="none"
                            stroke="#e7effb"
                            strokeWidth="10"
                          />
                          <circle
                            cx="55"
                            cy="55"
                            r={donutRadius}
                            fill="none"
                            stroke="#246bfd"
                            strokeWidth="10"
                            strokeLinecap="round"
                            strokeDasharray={donutCircumference}
                            strokeDashoffset={donutOffset}
                            className="transition-all duration-500"
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="tabular font-display text-[21px] font-bold leading-none text-ink-dash">
                            {participantStats.joined}/{participantStats.total}
                          </span>
                          <span className="mt-1 font-display text-[10.5px] font-bold text-ink-dash-muted">
                            Siswa
                          </span>
                        </div>
                      </div>
                      <p className="mt-2.5 font-display text-[12px] font-bold text-ink-dash-muted">
                        Sudah bergabung
                      </p>
                    </div>

                    {/* Status Breakdown */}
                    <div className="flex flex-col justify-center gap-3 rounded-[14px] border border-[#e9f0fc] bg-[#f8fbff] px-5 py-4">
                      <StatusMetricRow
                        icon={
                          <span className="size-2.5 rounded-full bg-white" />
                        }
                        circleClass="bg-status-success"
                        count={String(participantStats.working)}
                        total={participantStats.total}
                        label="Sedang mengerjakan"
                        pillClass="bg-[#def7f0] text-[#158c7d]"
                      />
                      <StatusMetricRow
                        icon={<span className="size-2.5 rounded-full bg-white" />}
                        circleClass="bg-[#246bfd]"
                        count={String(participantStats.completed)}
                        total={participantStats.total}
                        label="Selesai"
                        pillClass="bg-[#e8f1ff] text-[#246bfd]"
                      />
                      <StatusMetricRow
                        icon={<span className="size-2.5 rounded-full bg-white" />}
                        circleClass="bg-[#8ea1c4]"
                        count={String(participantStats.notJoined)}
                        total={participantStats.total}
                        label="Belum bergabung"
                        pillClass="bg-[#edf2fa] text-[#5e7194]"
                      />
                    </div>

                    {/* Clean Minimal Timer Card */}
                    <div className="flex flex-col justify-between rounded-[14px] border border-[#e9f0fc] bg-[#fbfdff] p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-display text-[12.5px] font-bold text-[#3f5585]">
                          <Clock3 className="size-4 text-[#246bfd]" />
                          <span>Waktu tersisa</span>
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-display text-[10.5px] font-bold ${
                            !sessionOpen || remainingSeconds === 0
                              ? 'bg-[#ffeef2] text-[#e11d48]'
                              : timerPaused
                                ? 'bg-[#fff4db] text-[#b45309]'
                                : 'bg-[#e7f7f0] text-[#0e9f6e]'
                          }`}
                        >
                          {!sessionOpen
                            ? 'Ditutup'
                            : remainingSeconds === 0
                              ? 'Habis'
                              : timerPaused
                                ? 'Dijeda'
                                : 'Berjalan'}
                        </span>
                      </div>

                      <div className="my-2 text-center">
                        <p
                          className={`tabular font-display text-[36px] font-extrabold leading-none tracking-tight ${
                            isLowTime ? 'text-[#e11d48]' : 'text-ink-dash'
                          }`}
                        >
                          {minutes}:{seconds}
                        </p>
                        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#e6eefc]">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              isLowTime ? 'bg-[#e11d48]' : 'bg-[#246bfd]'
                            }`}
                            style={{ width: `${timeProgressPercent}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={!sessionOpen || remainingSeconds === 0}
                          onClick={() => {
                            setTimerPaused((p) => !p)
                            showToast(
                              timerPaused ? 'Timer dilanjutkan.' : 'Timer dijeda sementara.',
                            )
                          }}
                          className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-[9px] bg-[#246bfd] px-2.5 font-display text-[11.5px] font-bold text-white transition-colors hover:bg-[#1a5ce0] disabled:opacity-55"
                        >
                          {timerPaused ? (
                            <>
                              <Play className="size-3.5 fill-current" />
                              <span>Lanjut</span>
                            </>
                          ) : (
                            <>
                              <Pause className="size-3.5" />
                              <span>Jeda</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          disabled={!sessionOpen}
                          onClick={handleAddMinute}
                          className="inline-flex h-8 items-center justify-center gap-1 rounded-[9px] border border-[#dce6fb] bg-white px-2.5 font-display text-[11.5px] font-bold text-[#102678] transition-colors hover:border-[#246bfd] hover:text-[#246bfd] disabled:opacity-55"
                        >
                          <Plus className="size-3.5" />
                          <span>1 mnt</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleResetTimer}
                          aria-label="Reset timer ke 15 menit"
                          title="Reset timer ke 15:00"
                          className="inline-flex size-8 shrink-0 items-center justify-center rounded-[9px] border border-[#dce6fb] bg-white text-[#52658d] transition-colors hover:border-[#246bfd] hover:text-[#246bfd]"
                        >
                          <RotateCcw className="size-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Participant Table */}
                  <div className="mt-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="font-display text-[16px] font-bold text-ink-dash">
                        Daftar Peserta
                      </h3>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {(
                          [
                            'Semua',
                            'Mengerjakan',
                            'Selesai',
                            'Belum bergabung',
                          ] as const
                        ).map((filterOption) => {
                          const active = participantFilter === filterOption
                          return (
                            <button
                              key={filterOption}
                              type="button"
                              onClick={() => {
                                setParticipantFilter(filterOption)
                                setPage(1)
                              }}
                              className={`rounded-full px-3 py-1 font-display text-[11.5px] font-bold transition-colors ${
                                active
                                  ? 'bg-[#246bfd] text-white shadow-xs'
                                  : 'bg-[#f2f6ff] text-[#5e7194] hover:bg-[#e5eeff] hover:text-[#246bfd]'
                              }`}
                            >
                              {filterOption}
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    <div className="mt-3 max-h-[460px] overflow-auto pr-1">
                      <table className="w-full min-w-[640px] border-collapse text-left">
                        <thead>
                          <tr className="rounded-[10px] bg-surface-panel font-display text-[12px] font-bold text-ink-dash-muted">
                            <th className="rounded-l-[10px] px-3 py-2.5">No</th>
                            <th className="px-3 py-2.5">Nama Siswa</th>
                            <th className="px-3 py-2.5">Status</th>
                            <th className="px-3 py-2.5">Skor</th>
                            <th className="px-3 py-2.5">Waktu Mulai</th>
                            <th className="rounded-r-[10px] px-3 py-2.5 text-right">
                              <span className="sr-only">Aksi</span>
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border-dash font-display text-[12.5px] font-bold text-ink-dash">
                          {visibleParticipants.map((row) => {
                            const avatarTone =
                              AVATAR_TONES[(row.no - 1) % AVATAR_TONES.length] ?? AVATAR_TONES[0]!
                            return (
                              <tr key={row.no} className="h-[46px] hover:bg-surface-panel/70">
                                <td className="tabular px-3 text-ink-dash-muted">{row.no}</td>
                                <td className="px-3">
                                  <div className="flex items-center gap-3">
                                    <span
                                      className={`inline-flex size-[32px] shrink-0 items-center justify-center rounded-full font-display text-[11px] font-bold ${avatarTone}`}
                                    >
                                      {getInitials(row.name)}
                                    </span>
                                    <span>{row.name}</span>
                                  </div>
                                </td>
                                <td className="px-3">
                                  <ParticipantStatusBadge status={row.status} />
                                </td>
                                <td className="tabular px-3">{row.score}</td>
                                <td className="tabular px-3 text-ink-dash-muted">{row.startedAt}</td>
                                <td className="relative px-3 text-right">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setOpenRowMenu((prev) => (prev === row.no ? null : row.no))
                                    }
                                    aria-label={`Opsi untuk ${row.name}`}
                                    className="inline-flex size-7 items-center justify-center rounded-md text-ink-dash-muted hover:bg-brand-tint hover:text-ink-dash"
                                  >
                                    <EllipsisVertical className="size-4" />
                                  </button>

                                  {openRowMenu === row.no && (
                                    <div className="absolute right-4 top-9 z-20 w-44 rounded-md border border-border-dash bg-surface p-1 text-left shadow-lg">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setOpenRowMenu(null)
                                          showToast(
                                            `Detail peserta "${row.name}" (${row.status}).`,
                                          )
                                        }}
                                        className="block w-full rounded-sm px-3 py-1.5 font-display text-xs font-bold text-ink-dash hover:bg-brand-tint"
                                      >
                                        Lihat detail progres
                                      </button>
                                    </div>
                                  )}
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>

                    {/* Pagination */}
                    <div className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row">
                      <p className="font-display text-[12px] font-bold text-ink-dash-muted">
                        Menampilkan {(safePage - 1) * pageSize + 1}–
                        {Math.min(safePage * pageSize, filteredParticipants.length)} dari{' '}
                        {filteredParticipants.length} peserta
                      </p>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={safePage === 1}
                          onClick={() => setPage((p) => Math.max(1, p - 1))}
                          aria-label="Halaman sebelumnya"
                          className="inline-flex size-8 items-center justify-center rounded-[8px] border border-[#e2ebfc] text-ink-dash-muted transition-colors hover:border-[#246bfd] disabled:opacity-40"
                        >
                          <ChevronLeft className="size-3.5" />
                        </button>
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                          <button
                            key={p}
                            type="button"
                            onClick={() => setPage(p)}
                            className={`inline-flex size-8 items-center justify-center rounded-[8px] font-display text-[13px] font-bold transition-colors ${
                              safePage === p
                                ? 'bg-[#246bfd] text-white'
                                : 'border border-[#e2ebfc] text-ink-dash-muted hover:border-[#246bfd]'
                            }`}
                          >
                            {p}
                          </button>
                        ))}
                        <button
                          type="button"
                          disabled={safePage === totalPages}
                          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                          aria-label="Halaman berikutnya"
                          className="inline-flex size-8 items-center justify-center rounded-[8px] border border-[#e2ebfc] text-ink-dash-muted transition-colors hover:border-[#246bfd] disabled:opacity-40"
                        >
                          <ChevronRight className="size-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 2: Detail Aktivitas */}
              {activeTab === 'detail' && (
                <div className="space-y-4 pt-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-display text-[16px] font-bold text-ink-dash">
                        Pratinjau Daftar Soal (3 dari 10 Soal)
                      </h3>
                      <p className="font-display text-xs font-semibold text-ink-dash-muted">
                        Snapshot soal yang sedang dimainkan siswa pada sesi B7K3F9.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {MOCK_SAMPLE_QUESTIONS.map((q) => (
                      <div
                        key={q.no}
                        className="rounded-[12px] border border-border-dash bg-surface-panel p-4"
                      >
                        <p className="font-display text-[14px] font-bold text-ink-dash">
                          {q.no}. {q.question}
                        </p>
                        <div className="mt-3 grid gap-2 sm:grid-cols-2">
                          {q.options.map((opt, idx) => {
                            const isCorrect = idx === q.correctIndex
                            return (
                              <div
                                key={opt}
                                className={`rounded-[8px] border px-3 py-2 font-display text-xs font-bold ${
                                  isCorrect
                                    ? 'border-status-success bg-status-success-bg text-status-success'
                                    : 'border-border-dash bg-surface text-ink-dash-muted'
                                }`}
                              >
                                {String.fromCharCode(65 + idx)}. {opt}
                                {isCorrect ? ' ✓' : ''}
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab 3: Pengaturan */}
              {activeTab === 'pengaturan' && (
                <div className="space-y-3 pt-5">
                  <SettingToggleRow
                    title="Acak Urutan Soal"
                    description="Setiap siswa mendapat urutan pertanyaan yang berbeda."
                    checked={settings.shuffleQuestions}
                    onChange={() =>
                      setSettings((s) => ({ ...s, shuffleQuestions: !s.shuffleQuestions }))
                    }
                  />
                  <SettingToggleRow
                    title="Tampilkan Papan Peringkat"
                    description="Siswa dapat melihat peringkat nickname setelah selesai."
                    checked={settings.showLeaderboard}
                    onChange={() =>
                      setSettings((s) => ({ ...s, showLeaderboard: !s.showLeaderboard }))
                    }
                  />
                  <SettingToggleRow
                    title="Mode Integritas Standar"
                    description="Catat perpindahan tab di atas 3 detik tanpa auto-submit paksa."
                    checked={settings.standardIntegrity}
                    onChange={() =>
                      setSettings((s) => ({ ...s, standardIntegrity: !s.standardIntegrity }))
                    }
                  />
                  <SettingToggleRow
                    title="Izinkan Gabung Terlambat"
                    description="Siswa tetap bisa masuk selama sesi berstatus aktif."
                    checked={settings.allowLateJoin}
                    onChange={() =>
                      setSettings((s) => ({ ...s, allowLateJoin: !s.allowLateJoin }))
                    }
                  />
                </div>
              )}
            </section>
          </div>

          {/* Right Summary Column */}
          <aside className="min-w-0 space-y-4">
            {/* Ringkasan Aktivitas */}
            <div className="rounded-[18px] border border-[#e3ecfc] bg-white p-5 shadow-[0_6px_20px_rgba(23,41,119,0.05)]">
              <div className="flex items-center gap-2.5 text-ink-dash">
                <span className="flex size-8 items-center justify-center rounded-[10px] bg-[#edf3ff] text-[#246bfd]">
                  <Rocket className="size-4" />
                </span>
                <h2 className="font-display text-[15px] font-bold">Ringkasan Aktivitas</h2>
              </div>

              <dl className="mt-4 space-y-3">
                <SummaryItem
                  icon={<BadgeHelp className="size-4 text-[#246bfd]" />}
                  label="Mode Game"
                  value={activeSessionQuiz?.modeLabel || 'Pilihan Ganda'}
                  highlight
                />
                <SummaryItem
                  icon={<ListChecks className="size-4 text-[#246bfd]" />}
                  label="Jumlah Pertanyaan"
                  value={String(activeSessionQuiz?.questionCount ?? 10)}
                />
                <SummaryItem
                  icon={<Timer className="size-4 text-[#246bfd]" />}
                  label="Durasi"
                  value={`${Math.ceil(totalDurationSeconds / 60)} Menit`}
                />
                <SummaryItem
                  icon={<MessagesSquare className="size-4 text-[#246bfd]" />}
                  label="Mode"
                  value="Individu"
                />
                <SummaryItem
                  icon={<CalendarDays className="size-4 text-[#246bfd]" />}
                  label="Tanggal Dibuat"
                  value="19 Okt 2026"
                />
              </dl>
            </div>

            {/* Tutup / Buka Kembali Sesi */}
            <button
              type="button"
              onClick={() => {
                if (sessionOpen) {
                  setCloseConfirmOpen(true)
                } else {
                  setSessionOpen(true)
                  showToast('Sesi dibuka kembali untuk siswa.')
                }
              }}
              className={`flex h-[46px] w-full items-center justify-center rounded-[12px] border font-display text-[14px] font-bold transition-all ${
                sessionOpen
                  ? 'border-[#ffd4dc] bg-status-danger-bg text-status-danger hover:bg-[#ffe1e7]'
                  : 'border-[#c9dcff] bg-brand-tint-soft text-brand-dash hover:bg-[#dce9ff]'
              }`}
            >
              {sessionOpen ? 'Tutup Sesi' : 'Buka Kembali Sesi'}
            </button>
          </aside>
        </div>
      </div>

      {/* Share Modal */}
      {shareModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="share-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-dash/35 p-4 backdrop-blur-[1px]"
        >
          <div className="animate-auth-panel w-full max-w-md rounded-[20px] border border-[#dce6fb] bg-surface p-6 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <h2 id="share-modal-title" className="font-display text-xl font-bold text-ink-dash">
                  Bagikan Sesi Kelas
                </h2>
                <p className="mt-1 font-display text-sm font-semibold text-ink-dash-muted">
                  Penggunaan Energi Terbarukan
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShareModalOpen(false)}
                aria-label="Tutup modal bagikan"
                className="rounded-lg p-1 text-ink-dash-muted hover:bg-brand-tint"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="mt-5 flex flex-col items-center rounded-[16px] border border-border-dash bg-surface-panel p-5">
              <div className="flex size-32 items-center justify-center rounded-[14px] border border-border-dash bg-surface shadow-xs">
                <QrCode className="size-24 text-ink-dash" />
              </div>
              <p className="mt-3 font-display text-xs font-bold text-ink-dash-muted">
                Kode Gabung Sesi
              </p>
              <p className="tabular font-display text-3xl font-bold tracking-[0.1em] text-ink-dash">
                B7K3F9
              </p>
            </div>

            <div className="mt-4 flex gap-3">
              <button
                type="button"
                onClick={() => copyValue('B7K3F9', 'Kode sesi')}
                className="h-11 flex-1 rounded-[10px] border border-border-dash font-display text-sm font-bold text-ink-dash hover:bg-brand-tint"
              >
                Salin Kode
              </button>
              <button
                type="button"
                onClick={() => copyValue('https://brainwall.app/join/B7K3F9', 'Link undangan')}
                className="h-11 flex-1 rounded-[10px] bg-brand-dash font-display text-sm font-bold text-white hover:bg-brand-hover"
              >
                Salin Link
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Close Session Modal */}
      {closeConfirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="close-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-dash/35 p-4 backdrop-blur-[1px]"
        >
          <div className="animate-auth-panel w-full max-w-sm rounded-[20px] border border-[#dce6fb] bg-surface p-6 shadow-xl">
            <h2 id="close-modal-title" className="font-display text-lg font-bold text-ink-dash">
              Tutup Sesi Sekarang?
            </h2>
            <p className="mt-2 font-display text-sm font-semibold text-ink-dash-muted">
              Siswa baru tidak bisa bergabung lagi, tetapi kamu masih bisa melihat progres dan
              membuka kembali sesi kapan saja.
            </p>
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => setCloseConfirmOpen(false)}
                className="h-10 flex-1 rounded-[10px] border border-border-dash font-display text-sm font-bold text-ink-dash hover:bg-brand-tint"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  setSessionOpen(false)
                  setCloseConfirmOpen(false)
                  showToast('Sesi kelas B7K3F9 berhasil ditutup.')
                }}
                className="h-10 flex-1 rounded-[10px] bg-status-danger font-display text-sm font-bold text-white hover:opacity-90"
              >
                Ya, Tutup Sesi
              </button>
            </div>
          </div>
        </div>
      )}
    </TeacherLayout>
  )
}

function StatusMetricRow({
  icon,
  circleClass,
  count,
  total,
  label,
  pillClass,
}: {
  icon: React.ReactNode
  circleClass: string
  count: string
  total: number
  label: string
  pillClass: string
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-[11px] bg-white px-3.5 py-2.5 shadow-[0_2px_8px_rgba(23,41,119,0.04)]">
      <div className="flex items-center gap-3">
        <span
          className={`inline-flex size-7 shrink-0 items-center justify-center rounded-full ${circleClass}`}
        >
          {icon}
        </span>
        <p className="font-display text-[12.5px] font-bold text-ink-dash">{label}</p>
      </div>
      <span
        className={`tabular inline-flex items-center rounded-full px-2.5 py-0.5 font-display text-[12px] font-bold ${pillClass}`}
      >
        {count}/{total}
      </span>
    </div>
  )
}

function ParticipantStatusBadge({ status }: { status: SessionParticipant['status'] }) {
  if (status === 'Mengerjakan') {
    return (
      <span className="inline-flex rounded-full bg-status-success-bg px-2.5 py-0.5 text-[11px] font-bold text-status-success">
        Mengerjakan
      </span>
    )
  }
  if (status === 'Selesai') {
    return (
      <span className="inline-flex rounded-full bg-brand-tint-soft px-2.5 py-0.5 text-[11px] font-bold text-[#2563ff]">
        Selesai
      </span>
    )
  }
  return (
    <span className="inline-flex rounded-full bg-[#eaf2fc] px-2.5 py-0.5 text-[11px] font-bold text-ink-dash-muted">
      Belum bergabung
    </span>
  )
}

function SummaryItem({
  icon,
  label,
  value,
  highlight = false,
}: {
  icon: React.ReactNode
  label: string
  value: string
  highlight?: boolean
}) {
  return (
    <div className="flex items-center gap-3.5">
      <div className="flex size-[32px] shrink-0 items-center justify-center rounded-[9px] bg-[#edf3ff]">
        {icon}
      </div>
      {highlight ? (
        <div>
          <dt className="font-display text-[11.5px] font-bold text-ink-dash-muted">{label}</dt>
          <dd className="font-display text-[13.5px] font-bold text-ink-dash">{value}</dd>
        </div>
      ) : (
        <div className="flex flex-1 items-center justify-between gap-2 font-display text-[12.5px] font-bold text-ink-dash-muted">
          <dt>{label}</dt>
          <dd className="tabular text-ink-dash">{value}</dd>
        </div>
      )}
    </div>
  )
}

function SettingToggleRow({
  title,
  description,
  checked,
  onChange,
}: {
  title: string
  description: string
  checked: boolean
  onChange: () => void
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-[12px] border border-border-dash bg-surface-panel p-4">
      <div>
        <p className="font-display text-[14px] font-bold text-ink-dash">{title}</p>
        <p className="font-display text-[12px] font-semibold text-ink-dash-muted">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onChange}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
          checked ? 'bg-brand-dash' : 'bg-[#cfd9eb]'
        }`}
      >
        <span
          className={`absolute top-0.5 size-5 rounded-full bg-white shadow-sm transition-transform ${
            checked ? 'left-[22px]' : 'left-0.5'
          }`}
        />
      </button>
    </div>
  )
}
