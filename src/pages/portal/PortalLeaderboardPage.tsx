import { useMemo, useState } from 'react'
import {
  BookOpen,
  Calendar,
  CalendarDays,
  ChevronDown,
  Eye,
  FlaskConical,
  Globe2,
  GraduationCap,
  Laptop,
  LayoutGrid,
  Sparkles,
  Target,
  Users,
  type LucideIcon,
} from 'lucide-react'
import lbBlueHeartSvg from '@/assets/portal/icons/lb-blue-heart.svg'
import leaderboardMascotSvg from '@/assets/portal/leaderboard-mascot.svg'
import podium1FrameSvg from '@/assets/portal/podium-1-frame.svg'
import podium2FrameSvg from '@/assets/portal/podium-2-frame.svg'
import podium3FrameSvg from '@/assets/portal/podium-3-frame.svg'
import {
  LeaderboardDetailModal,
  buildLiveLeaderboard,
} from '@/components/portal/LeaderboardDetailModal'
import { StudentPortalLayout } from '@/components/portal/StudentPortalLayout'
import { AnimatedNumber } from '@/components/shared/AnimatedNumber'
import { useAppData } from '@/context/AppDataContext'
import { usePreview } from '@/context/PreviewContext'
import { TOP_3_SUBJECTS, computeLevelInfo } from '@/data/mockPart5'

type ScopeFilter = 'Semua' | 'Kelas Saya' | 'Teman'
type PeriodFilter = 'Semua' | 'Mingguan' | 'Bulanan'

const SCOPE_TABS: Array<{ label: ScopeFilter; icon: LucideIcon }> = [
  { label: 'Semua', icon: LayoutGrid },
  { label: 'Kelas Saya', icon: GraduationCap },
  { label: 'Teman', icon: Users },
]

const PERIOD_TABS: Array<{ label: Exclude<PeriodFilter, 'Semua'>; icon: LucideIcon }> = [
  { label: 'Mingguan', icon: Calendar },
  { label: 'Bulanan', icon: CalendarDays },
]

function getTopSubjectIcon(name: string): { icon: LucideIcon; bg: string } {
  const lower = name.toLowerCase()
  if (lower.includes('ipa')) return { icon: FlaskConical, bg: '#10b981' }
  if (lower.includes('bahasa')) return { icon: Globe2, bg: '#8b5cf6' }
  return { icon: Laptop, bg: '#2563ff' }
}

export function PortalLeaderboardPage() {
  const { user, showToast } = usePreview()
  const {
    studentXp,
    quizzesCompleted,
    streakDays,
    unlockedBadgeIds,
    levelInfo,
    awardXp,
  } = useAppData()

  const [scope, setScope] = useState<ScopeFilter>('Semua')
  const [period, setPeriod] = useState<PeriodFilter>('Semua')
  const [subject, setSubject] = useState('Semua Mata Pelajaran')
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null)

  const liveLeaderboard = useMemo(
    () =>
      buildLiveLeaderboard({
        studentName: user?.name || 'Nadia Azzahra',
        studentXp,
        quizzesCompleted,
        streakDays,
        badgeCount: unlockedBadgeIds.length,
      }),
    [quizzesCompleted, streakDays, studentXp, unlockedBadgeIds.length, user?.name],
  )

  const rows = useMemo(() => {
    return liveLeaderboard.filter((r) => {
      if (scope !== 'Semua' && r.scope !== scope) return false
      if (period !== 'Semua' && r.period !== period) return false
      if (subject !== 'Semua Mata Pelajaran' && r.subject !== subject) return false
      return true
    })
  }, [liveLeaderboard, period, scope, subject])

  const selectedEntry = useMemo(
    () => liveLeaderboard.find((item) => item.id === selectedEntryId) ?? null,
    [liveLeaderboard, selectedEntryId],
  )

  const topOne = liveLeaderboard[0]!
  const podiumSecond = liveLeaderboard[1] ?? topOne
  const podiumThird = liveLeaderboard[2] ?? podiumSecond
  const myEntry = liveLeaderboard.find((e) => e.isCurrentUser) ?? topOne

  const rowBgByRank = (rank: number, isCurrentUser?: boolean) => {
    if (isCurrentUser) return 'bg-[#eaf2ff] ring-1 ring-[#246bfd]/30'
    if (rank === 1) return 'bg-[#fff6db]'
    if (rank === 2) return 'bg-[#eef3fa]'
    if (rank === 3) return 'bg-[#fdeee0]'
    return 'bg-white hover:bg-[#f7f9ff]'
  }

  const medalColorByRank = (rank: number) => {
    if (rank === 1) return 'bg-[#ffc53d] text-[#29275f]'
    if (rank === 2) return 'bg-[#b9c9de] text-[#29275f]'
    if (rank === 3) return 'bg-[#e8a87c] text-[#29275f]'
    return 'bg-transparent text-[#697693]'
  }

  const handleSimulateXpBoost = () => {
    const res = awardXp(120, { reason: 'Simulasi Pertambahan Poin Peringkat' })
    showToast(
      res.leveledUp
        ? `+120 XP! Naik ke Level ${res.newLevel}!`
        : `+120 XP! Total skor XP kamu menjadi ${res.newXp.toLocaleString('id-ID')}.`,
    )
  }

  return (
    <StudentPortalLayout breadcrumb="Papan Peringkat" variant="clean">
      {/* Page Title */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-[30px] font-extrabold leading-tight text-[#172977]">
            Papan Peringkat
          </h1>
          <p className="mt-1 font-display text-[14px] font-medium text-[#687693]">
            Peringkat XP aktif di Brainwall — klik baris siswa untuk melihat detail level &amp; target XP berikutnya.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSimulateXpBoost}
          className="inline-flex h-[40px] items-center gap-2 rounded-[12px] bg-[#246bfd] px-4 font-display text-[13px] font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#1959df]"
        >
          <Sparkles className="size-4 text-[#ffd34d]" />
          <span>Simulasi Tambah +120 XP</span>
        </button>
      </div>

      {/* Main Grid: Left (Filters + Podium + Table) | Right (Motivasi + Target + Top 3 Mapel) */}
      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,824px)_380px]">
        <div className="flex min-w-0 flex-col gap-5">
          {/* Filter Bar */}
          <div className="flex flex-col gap-2 rounded-[16px] bg-white p-3 shadow-[0_6px_18px_rgba(23,41,119,0.04)] lg:flex-row lg:flex-nowrap lg:items-center lg:gap-1.5">
            <div className="grid grid-cols-3 gap-1.5 lg:flex lg:items-center">
              {SCOPE_TABS.map((tab) => {
                const TabIcon = tab.icon
                const active = scope === tab.label && period === 'Semua'
                return (
                  <button
                    key={tab.label}
                    type="button"
                    onClick={() => {
                      setScope(tab.label)
                      setPeriod('Semua')
                    }}
                    className={`inline-flex h-[36px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-[12px] border px-2.5 font-display text-[12px] font-bold transition-colors lg:px-3 lg:text-[12.5px] ${
                      active || scope === tab.label
                        ? 'border-[#246bfc] bg-[#eaf0ff] text-[#246bfc]'
                        : 'border-[#dfe6f2] bg-white text-[#24334e] hover:bg-[#f5f8ff]'
                    }`}
                  >
                    <TabIcon className="size-3.5 shrink-0 lg:size-4" strokeWidth={2.2} />
                    <span>{tab.label}</span>
                  </button>
                )
              })}
            </div>

            <div className="grid grid-cols-2 gap-1.5 lg:flex lg:items-center">
              {PERIOD_TABS.map((tab) => {
                const TabIcon = tab.icon
                return (
                  <button
                    key={tab.label}
                    type="button"
                    onClick={() => setPeriod((prev) => (prev === tab.label ? 'Semua' : tab.label))}
                    className={`inline-flex h-[36px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-[12px] border px-2.5 font-display text-[12px] font-bold transition-colors lg:px-3 lg:text-[12.5px] ${
                      period === tab.label
                        ? 'border-[#246bfc] bg-[#eaf0ff] text-[#246bfc]'
                        : 'border-[#dfe6f2] bg-white text-[#24334e] hover:bg-[#f5f8ff]'
                    }`}
                  >
                    <TabIcon className="size-3.5 shrink-0 lg:size-4" strokeWidth={2.2} />
                    <span>{tab.label}</span>
                  </button>
                )
              })}
            </div>

            <div className="relative w-full shrink-0 lg:ml-auto lg:w-auto">
              <BookOpen className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#246bfc] lg:left-2.5" />
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                aria-label="Filter mata pelajaran"
                className="h-[38px] w-full appearance-none rounded-[12px] border border-[#dfe6f2] bg-white pl-9 pr-8 font-display text-[12px] font-bold text-[#24334e] outline-none hover:bg-[#f5f8ff] lg:h-[36px] lg:w-auto lg:pl-8 lg:pr-7 lg:text-[11.5px]"
              >
                <option value="Semua Mata Pelajaran">Semua Mata Pelajaran</option>
                <option value="Informatika">Informatika</option>
                <option value="Matematika">Matematika</option>
                <option value="IPA">IPA</option>
                <option value="Bahasa Indonesia">Bahasa Indonesia</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-1/2 size-3.5 -translate-y-1/2 text-[#687693]" />
            </div>
          </div>

          {/* Podium Peringkat (Dinamis + Animasi Count-Up) */}
          <section className="rounded-[14px] bg-white p-4 shadow-[0_6px_18px_rgba(23,41,119,0.04)]">
            <div className="relative overflow-hidden rounded-[14px] bg-[#e7f1ff] px-5 pb-5 pt-6">
              <span className="pointer-events-none absolute -bottom-10 -left-6 h-24 w-56 rounded-full bg-white/95" />
              <span className="pointer-events-none absolute -bottom-12 left-44 h-24 w-64 rounded-full bg-white/95" />
              <span className="pointer-events-none absolute -bottom-10 right-24 h-24 w-60 rounded-full bg-white/95" />
              <span className="pointer-events-none absolute -bottom-12 -right-6 h-24 w-56 rounded-full bg-white/95" />
              <span className="pointer-events-none absolute left-[44%] top-8 hidden size-2 rounded-full bg-[#2563ff] sm:block" />
              <span className="pointer-events-none absolute right-[20%] top-12 hidden size-2 rounded-full bg-[#34c77a] sm:block" />
              <span className="pointer-events-none absolute right-5 top-12 text-[16px] leading-none text-[#ffc53d] sm:right-8 sm:top-14">
                ★
              </span>

              <div className="relative z-10 flex items-start justify-between gap-2 text-[12px] font-bold text-[#2b5ce6] sm:text-[13px]">
                <p className="max-w-[175px] leading-snug sm:max-w-[160px]">
                  Belajar hari ini, lebih baik dari kemarin!
                </p>
                <p className="-rotate-6 whitespace-nowrap pr-2 pt-1 font-display text-[13px] font-extrabold sm:pr-6 sm:text-[15px]">
                  Kamu Bisa!
                </p>
              </div>

              <div className="relative z-10 mt-1 grid grid-cols-3 items-end gap-2 text-center sm:gap-3">
                {/* Juara 2 */}
                {(() => {
                  const Wrapper = podiumSecond.isCurrentUser ? 'button' : 'div'
                  return (
                    <Wrapper
                      {...(podiumSecond.isCurrentUser
                        ? { type: 'button' as const, onClick: () => setSelectedEntryId(podiumSecond.id) }
                        : {})}
                      className={`group flex min-w-0 flex-col items-center ${
                        podiumSecond.isCurrentUser
                          ? 'cursor-pointer transition-transform hover:-translate-y-1'
                          : ''
                      }`}
                    >
                      <div className="relative flex items-center justify-center">
                        <img src={podium2FrameSvg} alt="" className="h-[116px] w-[90px] object-contain sm:h-[180px] sm:w-[144px]" />
                        <span className="absolute top-[37px] flex size-[36px] items-center justify-center rounded-full bg-[#ddeaff] font-display text-[14px] font-extrabold text-[#3b68ae] sm:top-[58px] sm:size-[58px] sm:text-[22px]">
                          {podiumSecond.initials}
                        </span>
                      </div>
                      <p className="-mt-1 w-full truncate font-display text-[12px] font-extrabold text-[#29275f] sm:max-w-[140px] sm:text-[15px]">
                        {podiumSecond.name}
                        {podiumSecond.isCurrentUser ? ' (Kamu)' : ''}
                      </p>
                      <p className="whitespace-nowrap font-display text-[11px] font-bold text-[#496199] sm:text-[12px]">
                        <AnimatedNumber value={podiumSecond.xpValue} suffix=" XP" />
                      </p>
                    </Wrapper>
                  )
                })()}

                {/* Juara 1 */}
                {(() => {
                  const Wrapper = topOne.isCurrentUser ? 'button' : 'div'
                  return (
                    <Wrapper
                      {...(topOne.isCurrentUser
                        ? { type: 'button' as const, onClick: () => setSelectedEntryId(topOne.id) }
                        : {})}
                      className={`group flex min-w-0 flex-col items-center ${
                        topOne.isCurrentUser
                          ? 'cursor-pointer transition-transform hover:-translate-y-1'
                          : ''
                      }`}
                    >
                      <div className="relative flex items-center justify-center">
                        <img src={podium1FrameSvg} alt="" className="h-[132px] w-[98px] object-contain sm:h-[202px] sm:w-[154px]" />
                        <span className="absolute top-[35px] flex size-[40px] items-center justify-center rounded-full bg-[#ffe6a0] font-display text-[15px] font-extrabold text-[#986100] sm:top-[54px] sm:size-[62px] sm:text-[24px]">
                          {topOne.initials}
                        </span>
                      </div>
                      <p className="-mt-1 w-full truncate font-display text-[12.5px] font-extrabold text-[#29275f] sm:max-w-[150px] sm:text-[16px]">
                        {topOne.name}
                        {topOne.isCurrentUser ? ' (Kamu)' : ''}
                      </p>
                      <p className="whitespace-nowrap font-display text-[11px] font-bold text-[#496199] sm:text-[12px]">
                        <AnimatedNumber value={topOne.xpValue} suffix=" XP" />
                      </p>
                    </Wrapper>
                  )
                })()}

                {/* Juara 3 */}
                {(() => {
                  const Wrapper = podiumThird.isCurrentUser ? 'button' : 'div'
                  return (
                    <Wrapper
                      {...(podiumThird.isCurrentUser
                        ? { type: 'button' as const, onClick: () => setSelectedEntryId(podiumThird.id) }
                        : {})}
                      className={`group flex min-w-0 flex-col items-center ${
                        podiumThird.isCurrentUser
                          ? 'cursor-pointer transition-transform hover:-translate-y-1'
                          : ''
                      }`}
                    >
                      <div className="relative flex items-center justify-center">
                        <img src={podium3FrameSvg} alt="" className="h-[112px] w-[90px] object-contain sm:h-[174px] sm:w-[144px]" />
                        <span className="absolute top-[36px] flex size-[36px] items-center justify-center rounded-full bg-[#ffd7c4] font-display text-[14px] font-extrabold text-[#ad5f42] sm:top-[56px] sm:size-[58px] sm:text-[22px]">
                          {podiumThird.initials}
                        </span>
                      </div>
                      <p className="-mt-1 w-full truncate font-display text-[12px] font-extrabold text-[#29275f] sm:max-w-[140px] sm:text-[15px]">
                        {podiumThird.name}
                        {podiumThird.isCurrentUser ? ' (Kamu)' : ''}
                      </p>
                      <p className="whitespace-nowrap font-display text-[11px] font-bold text-[#496199] sm:text-[12px]">
                        <AnimatedNumber value={podiumThird.xpValue} suffix=" XP" />
                      </p>
                    </Wrapper>
                  )
                })()}
              </div>
            </div>
          </section>

          {/* Tabel Peringkat (Dinamis + Detail Modal) */}
          <section className="rounded-[14px] bg-white p-4 shadow-[0_6px_18px_rgba(23,41,119,0.04)]">
            <div className="max-h-[520px] overflow-auto pr-1">
              <table className="w-full min-w-[660px] border-collapse">
                <thead>
                  <tr className="border-b border-[#e7eef7] text-left font-display text-[12px] font-bold text-[#687693]">
                    <th className="whitespace-nowrap px-3 pb-3">#</th>
                    <th className="whitespace-nowrap px-3 pb-3">Nama</th>
                    <th className="whitespace-nowrap px-3 pb-3">Level</th>
                    <th className="whitespace-nowrap px-3 pb-3">Kelas</th>
                    <th className="whitespace-nowrap px-3 pb-3">Total XP</th>
                    <th className="whitespace-nowrap px-3 pb-3">Rata-rata</th>
                    <th className="whitespace-nowrap px-3 pb-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-transparent">
                  {rows.map((r) => {
                    const entryLv = computeLevelInfo(r.xpValue)
                    return (
                      <tr
                        key={r.id}
                        className={`rounded-[10px] font-display text-[13px] ${rowBgByRank(r.rank, r.isCurrentUser)}`}
                      >
                        <td className="whitespace-nowrap rounded-l-[10px] px-3 py-2.5">
                          <span
                            className={`inline-flex size-[26px] items-center justify-center rounded-full text-[12px] font-extrabold ${medalColorByRank(
                              r.rank,
                            )}`}
                          >
                            {r.rank}
                          </span>
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="flex max-w-[220px] items-center gap-2.5">
                            <span
                              className="flex size-8 shrink-0 items-center justify-center rounded-full text-[12px] font-extrabold text-[#29275f]"
                              style={{ backgroundColor: r.avatarBg }}
                            >
                              {r.initials}
                            </span>
                            <span className="truncate whitespace-nowrap font-bold text-[#172977]" title={r.name}>
                              {r.name}
                            </span>
                            {r.isCurrentUser && (
                              <span className="shrink-0 whitespace-nowrap rounded-md bg-[#246bfd] px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                                Kamu
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5">
                          <span className="whitespace-nowrap rounded-[8px] bg-[#edf2ff] px-2 py-0.5 text-[11px] font-extrabold text-[#246bfd]">
                            Lv.{entryLv.level}
                          </span>
                        </td>
                        <td className="max-w-[180px] truncate whitespace-nowrap px-3 py-2.5 font-medium text-[#5b6b84]" title={r.className}>
                          {r.className}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5 font-extrabold text-[#172977]">
                          <AnimatedNumber value={r.xpValue} suffix=" XP" />
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5 font-extrabold text-[#172977]">
                          {r.avg}
                        </td>
                        <td className="whitespace-nowrap rounded-r-[10px] px-3 py-2.5 text-right">
                          {r.isCurrentUser ? (
                            <button
                              type="button"
                              onClick={() => setSelectedEntryId(r.id)}
                              className="inline-flex h-[30px] items-center gap-1.5 whitespace-nowrap rounded-[10px] bg-[#edf0ff] px-3 text-[12px] font-bold text-[#2d64ff] transition-colors hover:bg-[#dce6ff]"
                            >
                              <Eye className="size-3.5" />
                              <span>Detail</span>
                            </button>
                          ) : (
                            <span className="font-display text-[11px] font-semibold text-[#94a3b8]">
                              —
                            </span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Right Sidebar Cards */}
        <div className="flex flex-col gap-5">
          {/* Kartu Peringkat Teratas (Dinamis) */}
          <section className="relative overflow-hidden rounded-[14px] bg-[#2d64ff] p-6 text-white shadow-[0_12px_28px_rgba(45,100,255,0.28)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-10 size-52 rounded-full bg-white/10"
            />
            <div className="relative z-10 max-w-[215px]">
              <p className="font-display text-[11px] font-extrabold tracking-wider text-white/85">
                PERINGKAT TERATAS
              </p>
              <p className="mt-2 font-display text-[52px] font-extrabold leading-none">
                #{topOne.rank}
              </p>
              <p className="mt-1 font-display text-[22px] font-extrabold">{topOne.name}</p>
              <p className="font-display text-[12.5px] text-white/85">
                {topOne.className} · Rata-rata {topOne.avg}
              </p>

              <p className="mt-6 font-display text-[12px] text-white/80">Total XP</p>
              <div className="relative inline-flex items-center gap-3">
                <span className="font-display text-[34px] font-extrabold leading-tight">
                  <AnimatedNumber value={topOne.xpValue} />
                </span>
                <img src={lbBlueHeartSvg} alt="" aria-hidden="true" className="-mt-4 h-9 w-8" />
                <span aria-hidden="true" className="text-[14px] text-[#ffc53d]">
                  ★
                </span>
              </div>
            </div>

            <img
              src={leaderboardMascotSvg}
              alt="Maskot Peringkat Teratas"
              className="pointer-events-none absolute right-4 top-28 h-[155px] w-[134px] object-contain"
            />

            <button
              type="button"
              onClick={() => setSelectedEntryId(myEntry.id)}
              className="relative z-10 mt-5 block w-full rounded-[12px] bg-white px-4 py-3 text-left text-[#29275f] transition-colors hover:bg-[#f4f8ff]"
            >
              <p className="font-display text-[14.5px] font-extrabold">
                Lihat Detail XP &amp; Level Kamu →
              </p>
              <p className="mt-0.5 font-display text-[11px] font-medium text-[#687693]">
                Posisi kamu saat ini #{myEntry.rank} dengan {studentXp.toLocaleString('id-ID')} XP.
              </p>
            </button>
          </section>

          {/* Target Level & XP Berikutnya */}
          <section className="rounded-[14px] bg-white p-5 shadow-[0_6px_18px_rgba(23,41,119,0.04)]">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-full bg-[#e7f1ff] text-[#2563ff]">
                  <Target className="size-5" />
                </span>
                <div>
                  <p className="font-display text-[12px] font-medium text-[#687693]">
                    Target Level Kamu
                  </p>
                  <p className="font-display text-[18px] font-extrabold text-[#172977]">
                    Lv.{levelInfo.level + 1} ({levelInfo.nextLevelTitle})
                  </p>
                </div>
              </div>
              <span className="font-display text-[14px] font-extrabold text-[#2563ff]">
                {levelInfo.progressPct}%
              </span>
            </div>
            <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#e7eef6]">
              <div
                className="h-full rounded-full bg-[#2563ff] transition-all duration-700"
                style={{ width: `${levelInfo.progressPct}%` }}
              />
            </div>
            <p className="mt-2.5 font-display text-[11.5px] font-semibold text-[#586383]">
              Butuh{' '}
              <strong className="text-[#172977]">
                {levelInfo.remainingToNext.toLocaleString('id-ID')} XP
              </strong>{' '}
              lagi. Setelah itu butuh{' '}
              <strong className="text-[#246bfd]">
                {levelInfo.afterLevelUpNeed.toLocaleString('id-ID')} XP
              </strong>{' '}
              ke Lv.{levelInfo.level + 2}.
            </p>
          </section>

          {/* Top 3 Mata Pelajaran */}
          <section className="rounded-[14px] bg-white p-5 shadow-[0_6px_18px_rgba(23,41,119,0.04)]">
            <h2 className="font-display text-[17px] font-extrabold text-[#172977]">
              Top 3 Mata Pelajaran
            </h2>
            <div className="mt-4 space-y-2.5">
              {TOP_3_SUBJECTS.map((m) => {
                const subj = getTopSubjectIcon(m.name)
                const SubjIcon = subj.icon
                return (
                  <div
                    key={m.name}
                    className="flex h-[60px] items-center justify-between rounded-[14px] bg-[#f6faff] px-3.5"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="flex size-10 shrink-0 items-center justify-center rounded-[10px] text-white shadow-2xs"
                        style={{ backgroundColor: subj.bg }}
                      >
                        <SubjIcon className="size-5" strokeWidth={2.2} />
                      </span>
                      <div>
                        <p className="font-display text-[13px] font-extrabold text-[#172977]">
                          {m.name}
                        </p>
                        <p className="font-display text-[11px] font-bold text-[#2563ff]">
                          {m.rankLabel}
                        </p>
                      </div>
                    </div>
                    <span className="font-display text-[15px] font-extrabold text-[#172977]">
                      {m.pct}
                    </span>
                  </div>
                )
              })}
            </div>
          </section>
        </div>
      </div>

      <LeaderboardDetailModal
        entry={selectedEntry}
        onClose={() => setSelectedEntryId(null)}
      />
    </StudentPortalLayout>
  )
}
