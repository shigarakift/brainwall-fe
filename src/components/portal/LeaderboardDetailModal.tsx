import { useEffect } from 'react'
import { Award, Flame, Gamepad2, Shield, Sparkles, TrendingUp, Trophy, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AnimatedNumber } from '@/components/shared/AnimatedNumber'
import { useAppData } from '@/context/AppDataContext'
import { usePreview } from '@/context/PreviewContext'
import {
  BRAINWALL_LEVEL_TIERS,
  LEADERBOARD_ENTRIES,
  computeLevelInfo,
  type LeaderboardEntry,
} from '@/data/mockPart5'

export function buildLiveLeaderboard(params: {
  studentName: string
  studentXp: number
  quizzesCompleted: number
  streakDays: number
  badgeCount: number
}): LeaderboardEntry[] {
  const cleanName = params.studentName.trim() || 'Nadia Azzahra'
  const initials = cleanName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('')

  const baseEntries = LEADERBOARD_ENTRIES.filter(
    (item) => item.name.toLowerCase() !== cleanName.toLowerCase(),
  )

  const currentUserEntry: LeaderboardEntry = {
    id: 'current-student',
    rank: 1,
    initials: initials || 'NA',
    name: cleanName,
    className: 'Kelas X Informatika',
    score: params.studentXp.toLocaleString('id-ID'),
    xpValue: params.studentXp,
    avg: `${Math.min(99, 82 + params.badgeCount * 2)}%`,
    avgPct: Math.min(99, 82 + params.badgeCount * 2),
    quizzesCompleted: params.quizzesCompleted,
    streakDays: params.streakDays,
    badgeCount: params.badgeCount,
    scope: 'Kelas Saya',
    subject: 'Informatika',
    period: 'Mingguan',
    avatarBg: '#99bfff',
    isCurrentUser: true,
  }

  return [...baseEntries, currentUserEntry]
    .sort((a, b) => b.xpValue - a.xpValue)
    .map((item, idx) => ({
      ...item,
      rank: idx + 1,
      score: item.xpValue.toLocaleString('id-ID'),
    }))
}

interface LeaderboardDetailModalProps {
  entry: LeaderboardEntry | null
  onClose: () => void
}

export function LeaderboardDetailModal({ entry, onClose }: LeaderboardDetailModalProps) {
  const { awardXp } = useAppData()
  const { showToast } = usePreview()

  useEffect(() => {
    if (!entry) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [entry, onClose])

  if (!entry) return null

  const lv = computeLevelInfo(entry.xpValue)

  const handleSimulateBoost = () => {
    const res = awardXp(100, { reason: 'Simulasi Latihan Peringkat' })
    showToast(
      res.leveledUp
        ? `+100 XP! Selamat, kamu naik ke Level ${res.newLevel}!`
        : `+100 XP ditambahkan! Total XP sekarang ${res.newXp.toLocaleString('id-ID')}`,
    )
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lb-detail-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#091846]/65 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-auth-panel relative my-auto w-full max-w-[540px] rounded-[26px] border border-white/85 bg-white p-6 shadow-[0_24px_60px_rgba(9,36,119,0.32)] sm:p-7"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <span
              className="flex size-14 shrink-0 items-center justify-center rounded-[18px] font-display text-[20px] font-extrabold text-[#102678] shadow-sm"
              style={{ backgroundColor: entry.avatarBg }}
            >
              {entry.initials}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-[8px] bg-[#eaf2ff] px-2.5 py-0.5 font-display text-[11px] font-extrabold text-[#246bfd]">
                  <Trophy className="size-3" />
                  <span>Peringkat #{entry.rank}</span>
                </span>
                {entry.isCurrentUser && (
                  <span className="rounded-[8px] bg-[#e6f9f0] px-2.5 py-0.5 font-display text-[11px] font-extrabold text-[#0b9772]">
                    Akun Kamu
                  </span>
                )}
              </div>
              <h2
                id="lb-detail-title"
                className="mt-1 font-display text-[22px] font-extrabold leading-tight text-[#102678]"
              >
                {entry.name}
              </h2>
              <p className="font-display text-[12.5px] font-semibold text-[#586383]">
                {entry.className} • Fokus {entry.subject}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail peringkat"
            className="flex size-9 shrink-0 items-center justify-center rounded-[12px] bg-[#eef3ff] text-[#102678] transition-colors hover:bg-[#dce7ff]"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* XP & Level Progress Highlight Card */}
        <div className="mt-5 rounded-[20px] border border-[#dce7ff] bg-gradient-to-br from-[#f5f8ff] to-[#ebf2ff] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-[14px] bg-[#246bfd] text-white shadow-xs">
                <Shield className="size-6" />
              </span>
              <div>
                <p className="font-display text-[11px] font-bold uppercase tracking-wider text-[#586383]">
                  Level Saat Ini
                </p>
                <p className="font-display text-[18px] font-extrabold text-[#102678]">
                  Level {lv.level} • {lv.title}
                </p>
              </div>
            </div>

            <div className="text-right">
              <p className="font-display text-[11px] font-bold uppercase tracking-wider text-[#586383]">
                Total XP
              </p>
              <p className="font-display text-[24px] font-extrabold leading-none text-[#246bfd]">
                <AnimatedNumber value={entry.xpValue} startFromZero={false} suffix=" XP" />
              </p>
            </div>
          </div>

          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between font-display text-[12px] font-bold text-[#102678]">
              <span>
                Progres ke Level {lv.isMaxLevel ? lv.level : lv.level + 1} ({lv.nextLevelTitle})
              </span>
              <span className="text-[#246bfd]">{lv.progressPct}%</span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-[#d7e4ff]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#246bfd] to-[#4b8dff] transition-all duration-500"
                style={{ width: `${lv.progressPct}%` }}
              />
            </div>

            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <div className="rounded-[12px] bg-white/90 px-3 py-2 font-display text-[11.5px]">
                <span className="font-semibold text-[#586383]">Untuk naik ke Lv.{lv.level + 1}:</span>
                <p className="mt-0.5 font-extrabold text-[#102678]">
                  {lv.isMaxLevel
                    ? 'Level maksimal tercapai!'
                    : `Butuh ${lv.remainingToNext.toLocaleString('id-ID')} XP lagi (target ${lv.nextLevelXp.toLocaleString('id-ID')} XP)`}
                </p>
              </div>
              <div className="rounded-[12px] bg-white/90 px-3 py-2 font-display text-[11.5px]">
                <span className="font-semibold text-[#586383]">Setelah naik ke Lv.{lv.level + 1}:</span>
                <p className="mt-0.5 font-extrabold text-[#246bfd]">
                  Butuh {lv.afterLevelUpNeed.toLocaleString('id-ID')} XP menuju Lv.{lv.level + 2}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Stat Mini Grid */}
        <div className="mt-4 grid grid-cols-4 gap-2.5 text-center">
          <div className="rounded-[14px] border border-[#e7eefb] bg-[#f8fbff] px-2 py-3">
            <TrendingUp className="mx-auto size-4 text-[#246bfd]" />
            <p className="mt-1 font-display text-[16px] font-extrabold text-[#102678]">{entry.avg}</p>
            <p className="font-display text-[10.5px] font-semibold text-[#586383]">Akurasi</p>
          </div>
          <div className="rounded-[14px] border border-[#e7eefb] bg-[#f8fbff] px-2 py-3">
            <Gamepad2 className="mx-auto size-4 text-[#10b981]" />
            <p className="mt-1 font-display text-[16px] font-extrabold text-[#102678]">
              {entry.quizzesCompleted}
            </p>
            <p className="font-display text-[10.5px] font-semibold text-[#586383]">Kuis Selesai</p>
          </div>
          <div className="rounded-[14px] border border-[#e7eefb] bg-[#f8fbff] px-2 py-3">
            <Award className="mx-auto size-4 text-[#8b5cf6]" />
            <p className="mt-1 font-display text-[16px] font-extrabold text-[#102678]">
              {entry.badgeCount}
            </p>
            <p className="font-display text-[10.5px] font-semibold text-[#586383]">Badge</p>
          </div>
          <div className="rounded-[14px] border border-[#e7eefb] bg-[#f8fbff] px-2 py-3">
            <Flame className="mx-auto size-4 text-[#f59e0b]" />
            <p className="mt-1 font-display text-[16px] font-extrabold text-[#102678]">
              {entry.streakDays} hr
            </p>
            <p className="font-display text-[10.5px] font-semibold text-[#586383]">Streak</p>
          </div>
        </div>

        {/* Compact Level Tiers Reference */}
        <div className="mt-4 rounded-[16px] border border-[#edf2fb] bg-[#fafcff] p-3.5">
          <p className="font-display text-[11.5px] font-extrabold uppercase tracking-wider text-[#52658d]">
            Aturan Kenaikan Level XP Brainwall
          </p>
          <div className="mt-2 grid max-h-[112px] grid-cols-2 gap-1.5 overflow-y-auto pr-1 text-[11px] font-display sm:grid-cols-3">
            {BRAINWALL_LEVEL_TIERS.map((tier) => {
              const active = tier.level === lv.level
              return (
                <div
                  key={tier.level}
                  className={`rounded-[8px] px-2.5 py-1.5 ${
                    active
                      ? 'bg-[#246bfd] font-bold text-white'
                      : 'bg-white font-semibold text-[#475569] ring-1 ring-[#e6ecfa]'
                  }`}
                >
                  Lv.{tier.level} • {tier.minXp.toLocaleString('id-ID')} XP
                </div>
              )
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5 border-t border-[#eef2fa] pt-4">
          {entry.isCurrentUser && (
            <button
              type="button"
              onClick={handleSimulateBoost}
              className="inline-flex h-[40px] items-center gap-1.5 rounded-[12px] bg-[#eef4ff] px-4 font-display text-[12.5px] font-bold text-[#246bfd] hover:bg-[#dce8ff]"
            >
              <Sparkles className="size-4" />
              <span>Simulasi +100 XP</span>
            </button>
          )}
          <Link
            to="/play/quiz"
            onClick={onClose}
            className="inline-flex h-[40px] items-center gap-1.5 rounded-[12px] bg-[#246bfd] px-5 font-display text-[12.5px] font-bold text-white hover:bg-[#1959df]"
          >
            <Gamepad2 className="size-4" />
            <span>Main Game Quiz</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
