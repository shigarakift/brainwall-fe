import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUp,
  Award,
  Crown,
  Gamepad2,
  Lock,
  Sparkles,
  Trophy,
  Unlock,
  X,
} from 'lucide-react'
import badgeTrophyTitleSvg from '@/assets/portal/icons/badge-trophy-title.svg'
import level8MountainsSvg from '@/assets/portal/icons/level-8-mountains.svg'
import riwayatClockSvg from '@/assets/portal/icons/riwayat-clock.svg'
import riwayatWavesSvg from '@/assets/portal/icons/riwayat-waves.svg'
import targetIconCircleSvg from '@/assets/portal/icons/target-icon-circle.svg'
import level8ShieldSvg from '@/assets/portal/level-8-shield.svg'
import statAchievementSvg from '@/assets/portal/stat-achievement.svg'
import statBadgeSvg from '@/assets/portal/stat-badge.svg'
import statStreakSvg from '@/assets/portal/stat-streak.svg'
import statXpSvg from '@/assets/portal/stat-xp.svg'
import targetArrowsSvg from '@/assets/portal/target-arrows.svg'
import {
  LeaderboardDetailModal,
  buildLiveLeaderboard,
} from '@/components/portal/LeaderboardDetailModal'
import { StudentPortalLayout } from '@/components/portal/StudentPortalLayout'
import { AnimatedNumber } from '@/components/shared/AnimatedNumber'
import { useAppData } from '@/context/AppDataContext'
import { usePreview } from '@/context/PreviewContext'
import { PORTAL_BADGES, type LeaderboardEntry, type PortalBadgeSpec } from '@/data/mockPart5'
import { playSoundEffect } from '@/utils/soundEngine'

export function PortalAchievementsPage() {
  const { user, showToast } = usePreview()
  const {
    studentXp,
    quizzesCompleted,
    streakDays,
    unlockedBadgeIds,
    achievementHistory,
    levelInfo,
    awardXp,
    unlockBadge,
  } = useAppData()

  const [selectedBadge, setSelectedBadge] = useState<PortalBadgeSpec | null>(null)
  const [celebratingUnlockId, setCelebratingUnlockId] = useState<string | null>(null)
  const [selectedStudent, setSelectedStudent] = useState<LeaderboardEntry | null>(null)

  const currentStudentName = user?.name || 'Nadia Azzahra'

  const liveLeaderboard = useMemo(
    () =>
      buildLiveLeaderboard({
        studentName: currentStudentName,
        studentXp,
        quizzesCompleted,
        streakDays,
        badgeCount: unlockedBadgeIds.length,
      }),
    [currentStudentName, quizzesCompleted, streakDays, studentXp, unlockedBadgeIds.length],
  )

  const currentUserRank = liveLeaderboard.find((e) => e.isCurrentUser)
  const top3 = liveLeaderboard.slice(0, 3)

  useEffect(() => {
    if (!selectedBadge) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedBadge(null)
        setCelebratingUnlockId(null)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selectedBadge])

  const nextQuizGoal = Math.max(10, Math.ceil((quizzesCompleted + 1) / 5) * 5)
  const quizGoalPct = Math.min(100, Math.round((quizzesCompleted / nextQuizGoal) * 100))
  const quizRemaining = Math.max(0, nextQuizGoal - quizzesCompleted)
  const radius = 43
  const circumference = 2 * Math.PI * radius
  const donutOffset = circumference * (1 - quizGoalPct / 100)

  const handleTriggerUnlock = (badge: PortalBadgeSpec) => {
    const unlocked = unlockBadge(badge.id)
    setCelebratingUnlockId(badge.id)
    playSoundEffect('achievement')
    if (unlocked) {
      showToast(`Selamat! Kamu membuka badge "${badge.title}"!`)
    }
  }

  const handleQuickAddXp = () => {
    const res = awardXp(100, { reason: 'Simulasi Latihan Harian' })
    showToast(
      res.leveledUp
        ? `+100 XP! Selamat naik ke Level ${res.newLevel}!`
        : `+100 XP! Total XP kamu sekarang ${res.newXp.toLocaleString('id-ID')} XP`,
    )
    if (res.newlyUnlockedBadges.length > 0) {
      playSoundEffect('achievement')
    }
  }

  const isBadgeUnlocked = (id: string) => unlockedBadgeIds.includes(id)

  return (
    <StudentPortalLayout
      breadcrumb="Pencapaian"
      heroTitle="Pencapaian & Badge"
      heroSubtitle="Kumpulkan XP dari game & materi, naikkan levelmu, dan buka seluruh koleksi badge."
    >
      {/* 4 Kartu Statistik Pencapaian (Dinamis) */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div
          className="flex h-[100px] items-center gap-4 rounded-[22px] border border-white/80 px-4 shadow-[0_8px_20px_rgba(17,24,95,0.05)]"
          style={{ backgroundImage: 'linear-gradient(150deg, #fafcff 0%, #e4edff 100%)' }}
        >
          <span className="flex h-[64px] w-[60px] shrink-0 items-center justify-center rounded-[18px] bg-[#e7f0ff]">
            <img src={statBadgeSvg} alt="" aria-hidden="true" className="size-[46px] object-contain" />
          </span>
          <div className="min-w-0">
            <p className="font-display text-[25px] font-extrabold leading-none text-[#080b55]">
              <AnimatedNumber value={unlockedBadgeIds.length} /> / {PORTAL_BADGES.length}
            </p>
            <p className="mt-1 truncate font-display text-[13px] font-bold leading-tight text-[#485ba5]">
              Badge diperoleh
            </p>
            <p className="truncate font-display text-[10.5px] font-semibold text-[#5265a9]">
              {PORTAL_BADGES.length - unlockedBadgeIds.length} masih terkunci
            </p>
          </div>
        </div>

        <div
          className="flex h-[100px] items-center gap-4 rounded-[22px] border border-white/80 px-4 shadow-[0_8px_20px_rgba(17,24,95,0.05)]"
          style={{ backgroundImage: 'linear-gradient(150deg, #fafcff 0%, #e4edff 100%)' }}
        >
          <span className="flex h-[64px] w-[60px] shrink-0 items-center justify-center rounded-[18px] bg-[#fff3de]">
            <img
              src={statAchievementSvg}
              alt=""
              aria-hidden="true"
              className="size-[46px] object-contain"
            />
          </span>
          <div className="min-w-0">
            <p className="font-display text-[25px] font-extrabold leading-none text-[#080b55]">
              <AnimatedNumber value={quizzesCompleted} />
            </p>
            <p className="mt-1 truncate font-display text-[13px] font-bold leading-tight text-[#485ba5]">
              Game diselesaikan
            </p>
            <p className="truncate font-display text-[10.5px] font-semibold text-[#5265a9]">
              Pencapaian aktif
            </p>
          </div>
        </div>

        <div
          className="flex h-[100px] items-center gap-4 rounded-[22px] border border-white/80 px-4 shadow-[0_8px_20px_rgba(17,24,95,0.05)]"
          style={{ backgroundImage: 'linear-gradient(150deg, #fafcff 0%, #e4edff 100%)' }}
        >
          <span className="flex h-[64px] w-[60px] shrink-0 items-center justify-center rounded-[18px] bg-[#f0e4ff]">
            <img src={statXpSvg} alt="" aria-hidden="true" className="size-[46px] object-contain" />
          </span>
          <div className="min-w-0">
            <p className="font-display text-[25px] font-extrabold leading-none text-[#080b55]">
              <AnimatedNumber value={studentXp} />
            </p>
            <p className="mt-1 truncate font-display text-[13px] font-bold leading-tight text-[#485ba5]">
              Total XP
            </p>
            <p className="truncate font-display text-[10.5px] font-semibold text-[#5265a9]">
              Lv.{levelInfo.level} • {levelInfo.title}
            </p>
          </div>
        </div>

        <div
          className="flex h-[100px] items-center gap-4 rounded-[22px] border border-white/80 px-4 shadow-[0_8px_20px_rgba(17,24,95,0.05)]"
          style={{ backgroundImage: 'linear-gradient(150deg, #fafcff 0%, #e4edff 100%)' }}
        >
          <span className="flex h-[64px] w-[60px] shrink-0 items-center justify-center rounded-[18px] bg-[#fff0e4]">
            <img src={statStreakSvg} alt="" aria-hidden="true" className="size-[46px] object-contain" />
          </span>
          <div className="min-w-0">
            <p className="font-display text-[25px] font-extrabold leading-none text-[#080b55]">
              <AnimatedNumber value={streakDays} suffix=" hari" />
            </p>
            <p className="mt-1 truncate font-display text-[13px] font-bold leading-tight text-[#485ba5]">
              Learning streak
            </p>
            <p className="truncate font-display text-[10.5px] font-semibold text-[#5265a9]">
              Konsisten setiap hari
            </p>
          </div>
        </div>
      </div>

      {/* Dynamic Level Progress Banner */}
      <section
        className="relative mt-5 overflow-hidden rounded-[22px] border border-white/75 px-6 py-5 shadow-[0_10px_28px_rgba(36,107,253,0.12)]"
        style={{
          backgroundImage: 'linear-gradient(135deg, #f6faff 0%, #dbe7ff 55%, #c1d4ff 100%)',
        }}
      >
        <img
          src={level8MountainsSvg}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-95"
        />

        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
          <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-center sm:gap-6 sm:text-left">
            {/* Dynamic Shield + Pedestal */}
            <div className="relative h-[146px] w-[176px] shrink-0 sm:h-[168px] sm:w-[204px]">
              <img
                src={level8ShieldSvg}
                alt={`Perisai Level ${levelInfo.level}`}
                className="h-full w-full object-contain"
              />
              <span className="pointer-events-none absolute left-1/2 top-[28px] -translate-x-1/2 font-display text-[12px] font-extrabold tracking-wide text-white drop-shadow-xs sm:top-[33px] sm:text-[13px]">
                Lv
              </span>
              <span className="pointer-events-none absolute left-1/2 top-[42px] -translate-x-1/2 font-display text-[38px] font-extrabold leading-none text-white drop-shadow sm:top-[48px] sm:text-[44px]">
                {levelInfo.level}
              </span>
            </div>

            <div className="w-full max-w-[440px] sm:min-w-0 sm:flex-1">
              <h2 className="font-display text-[22px] font-extrabold leading-tight text-[#080b55] sm:text-[25px]">
                Level {levelInfo.level} • {levelInfo.title}
              </h2>
              <p className="mt-1.5 font-display text-[13px] font-semibold leading-snug text-[#586cb5]">
                {levelInfo.isMaxLevel ? (
                  'Selamat! Kamu telah mencapai level tertinggi di Brainwall.'
                ) : (
                  <>
                    Kumpulkan XP dengan menyelesaikan Game Quiz. Setelah naik ke Level{' '}
                    {levelInfo.level + 1}, kamu butuh{' '}
                    <strong className="text-[#080b55]">
                      {levelInfo.afterLevelUpNeed.toLocaleString('id-ID')} XP
                    </strong>{' '}
                    untuk level berikutnya.
                  </>
                )}
              </p>
              <p className="mt-3 font-display text-[24px] font-extrabold leading-none text-[#080b55] sm:text-[25px]">
                <AnimatedNumber value={studentXp} suffix=" XP" />
              </p>

              <div className="mt-3.5 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                <div className="h-[13px] min-w-[140px] flex-1 overflow-hidden rounded-full bg-[#ceddff]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#246bfd] to-[#4f8bff] transition-all duration-700"
                    style={{ width: `${levelInfo.progressPct}%` }}
                  />
                </div>
                <span className="shrink-0 whitespace-nowrap rounded-full bg-[#eaf3ff] px-3.5 py-1 font-display text-[11px] font-bold text-[#0b124c] shadow-xs">
                  {levelInfo.isMaxLevel
                    ? 'Level Maksimal!'
                    : `${levelInfo.remainingToNext.toLocaleString('id-ID')} XP lagi ke Lv.${levelInfo.level + 1}`}
                </span>
              </div>
            </div>
          </div>

          <div className="grid w-full grid-cols-2 gap-2.5 sm:flex sm:w-auto sm:shrink-0 sm:flex-wrap sm:items-center">
            <button
              type="button"
              onClick={handleQuickAddXp}
              className="inline-flex h-[40px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-[12px] border border-[#bdd2fb] bg-white/95 px-3 font-display text-[12px] font-bold text-[#246bfd] shadow-xs transition-all hover:-translate-y-0.5 hover:bg-white sm:w-auto sm:px-4 sm:text-[12.5px]"
            >
              <Sparkles className="size-4 shrink-0 text-[#f59e0b]" />
              <span>Simulasi +100 XP</span>
            </button>
            <Link
              to="/play/quiz"
              className="inline-flex h-[40px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-[12px] bg-[#246bfd] px-3 font-display text-[12px] font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#1959df] sm:w-auto sm:px-4 sm:text-[12.5px]"
            >
              <Gamepad2 className="size-4 shrink-0" />
              <span>Main Game (+XP)</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Koleksi Badge (Hanya First Quiz, Fast Thinker, Quiz Master terbuka awal) */}
      <section
        className="mt-5 rounded-[22px] border border-white/80 p-5 shadow-[0_8px_22px_rgba(17,24,95,0.05)]"
        style={{
          backgroundImage: 'linear-gradient(180deg, #f6f9ff 0%, #eaf0ff 100%)',
        }}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <img src={badgeTrophyTitleSvg} alt="" aria-hidden="true" className="mt-0.5 h-9 w-8 shrink-0" />
            <div>
              <h2 className="font-display text-[19px] font-extrabold text-[#101457]">
                Koleksi Badge
              </h2>
              <p className="font-display text-[12px] font-semibold text-[#5366ae]">
                Klik badge mana saja untuk melihat syarat XP dan cara membukanya.
              </p>
            </div>
          </div>
          <span className="rounded-[10px] bg-white/90 px-3 py-1 font-display text-[12px] font-extrabold text-[#246bfd] shadow-2xs">
            {unlockedBadgeIds.length} dari {PORTAL_BADGES.length} terbuka
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {PORTAL_BADGES.map((b) => {
            const unlocked = isBadgeUnlocked(b.id)
            const canUnlockNow = !unlocked && studentXp >= b.requiredXp
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => {
                  setCelebratingUnlockId(null)
                  setSelectedBadge(b)
                }}
                className={`group relative flex flex-col items-center rounded-[16px] border px-2 py-3 text-center transition-all hover:-translate-y-1 ${
                  unlocked
                    ? 'border-white/90 bg-gradient-to-b from-[#f7faff] to-[#ebf2ff] shadow-[0_6px_14px_rgba(36,107,253,0.08)]'
                    : canUnlockNow
                      ? 'border-[#10b981] bg-gradient-to-b from-[#edfcf5] to-[#dcf7ea] ring-2 ring-[#10b981]/30'
                      : 'border-[#dce5f7] bg-gradient-to-b from-[#f1f5fc] to-[#e6ecf8] opacity-90'
                }`}
              >
                <div className="relative flex size-[74px] items-center justify-center">
                  <img
                    src={b.svg}
                    alt={b.title}
                    className={`size-[74px] object-contain transition-all duration-300 group-hover:scale-105 ${
                      unlocked ? '' : 'opacity-45 grayscale'
                    }`}
                  />
                  {!unlocked && (
                    <span
                      className={`absolute inset-0 flex items-center justify-center rounded-full ${
                        canUnlockNow ? 'text-[#0b9772]' : 'text-[#475569]'
                      }`}
                    >
                      <span
                        className={`flex size-8 items-center justify-center rounded-full shadow-sm ${
                          canUnlockNow ? 'animate-bounce bg-[#10b981] text-white' : 'bg-white/95 text-[#475569]'
                        }`}
                      >
                        <Lock className="size-4" strokeWidth={2.4} />
                      </span>
                    </span>
                  )}
                </div>

                <span
                  className={`mt-2 line-clamp-1 font-display text-[12px] font-bold ${
                    unlocked ? 'text-[#0b124c]' : 'text-[#64748b]'
                  }`}
                >
                  {b.title}
                </span>

                <span
                  className={`mt-0.5 font-display text-[10px] font-bold ${
                    unlocked
                      ? 'text-[#0b9772]'
                      : canUnlockNow
                        ? 'text-[#0b9772]'
                        : 'text-[#6c7fa3]'
                  }`}
                >
                  {unlocked
                    ? 'Terbuka'
                    : canUnlockNow
                      ? 'Siap Dibuka!'
                      : `${b.requiredXp.toLocaleString('id-ID')} XP`}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      {/* Bottom 2-Column Section */}
      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.96fr)]">
        <div className="flex flex-col gap-5">
          {/* Target Berikutnya */}
          <section
            className="relative overflow-hidden rounded-[22px] border border-white/85 p-5 shadow-[0_8px_22px_rgba(17,24,95,0.05)]"
            style={{
              backgroundImage: 'linear-gradient(160deg, #f9faff 0%, #f0f4ff 100%)',
            }}
          >
            <img
              src={targetArrowsSvg}
              alt=""
              aria-hidden="true"
              className="pointer-events-none -right-2 top-8 absolute h-[136px] w-[128px] object-contain opacity-85"
            />

            <div className="relative z-10">
              <div className="flex items-center gap-2.5">
                <img src={targetIconCircleSvg} alt="" aria-hidden="true" className="size-8 shrink-0" />
                <h2 className="font-display text-[18px] font-extrabold text-[#0b124c]">
                  Target Berikutnya
                </h2>
              </div>
              <p className="mt-1.5 max-w-[330px] font-display text-[12px] font-semibold leading-snug text-[#5868ad]">
                Selesaikan {nextQuizGoal} kuis untuk membuka bonus pencapaian berikutnya.
              </p>

              <div className="mt-4 flex items-center gap-5 pr-8">
                <div className="relative flex size-[108px] shrink-0 items-center justify-center">
                  <svg viewBox="0 0 108 108" className="size-full -rotate-90" aria-hidden="true">
                    <circle
                      cx="54"
                      cy="54"
                      r={radius}
                      fill="none"
                      stroke="#dfe7ff"
                      strokeWidth="12"
                    />
                    <circle
                      cx="54"
                      cy="54"
                      r={radius}
                      fill="none"
                      stroke="#2566ff"
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={donutOffset}
                      className="transition-all duration-700"
                    />
                  </svg>
                  <span className="absolute font-display text-[22px] font-extrabold text-[#090f53]">
                    {quizGoalPct}%
                  </span>
                </div>

                <div className="flex-1">
                  <p className="font-display text-[16px] font-extrabold text-[#0c114b]">
                    {quizzesCompleted} / {nextQuizGoal} kuis
                  </p>
                  <div className="mt-2 h-2.5 w-full max-w-[175px] overflow-hidden rounded-full bg-[#dee7ff]">
                    <div
                      className="h-full rounded-full bg-[#306aff] transition-all duration-700"
                      style={{ width: `${quizGoalPct}%` }}
                    />
                  </div>
                  <p className="mt-2.5 font-display text-[11px] font-semibold leading-snug text-[#5262a4]">
                    {quizRemaining === 0
                      ? 'Target tercapai!'
                      : `${quizRemaining} kuis lagi untuk membuka `}{' '}
                    <strong className="font-extrabold text-[#11164e]">&quot;Quiz Explorer&quot;</strong>
                  </p>
                </div>
              </div>
            </div>

            <Link
              to="/portal/explore"
              aria-label="Jelajahi kuis berikutnya"
              className="absolute bottom-4 right-4 z-10 flex size-[36px] items-center justify-center rounded-full bg-gradient-to-b from-[#dee7ff] to-[#d4e1ff] text-[#246bfd] shadow-xs transition-transform hover:scale-105"
            >
              <ArrowRight className="size-4" />
            </Link>
          </section>

          {/* Leaderboard Kelas (Dinamis & Bersih tanpa gambar podium buram) */}
          <section className="relative overflow-hidden rounded-[22px] border border-[#dce6fb] bg-gradient-to-br from-[#f6f9ff] via-[#eef4ff] to-[#e4edff] p-5 shadow-[0_8px_22px_rgba(17,24,95,0.05)]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-[12px] bg-[#246bfd] text-white shadow-2xs">
                  <Trophy className="size-5" />
                </span>
                <div>
                  <h2 className="font-display text-[17px] font-extrabold leading-tight text-[#0a1054]">
                    Leaderboard Kelas
                  </h2>
                  <p className="font-display text-[11.5px] font-semibold text-[#586eb6]">
                    Peringkat XP aktif — klik siswa untuk detail XP &amp; level.
                  </p>
                </div>
              </div>
              <Link
                to="/portal/leaderboard"
                className="font-display text-[11.5px] font-bold text-[#246bfd] hover:underline"
              >
                Lihat Lengkap →
              </Link>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_118px] sm:items-end">
              {/* Crisp Vector Top-3 Podium */}
              <div className="grid grid-cols-3 items-end gap-2">
                {[top3[1], top3[0], top3[2]].map((entry, idx) => {
                  if (!entry) return null
                  const isFirst = idx === 1
                  const podiumColors = isFirst
                    ? 'bg-gradient-to-b from-[#ffe492] to-[#f8c13b] text-[#7a4b00] h-[68px]'
                    : idx === 0
                      ? 'bg-gradient-to-b from-[#dde7f8] to-[#c4d5f2] text-[#264170] h-[52px]'
                      : 'bg-gradient-to-b from-[#ffd9c2] to-[#f2b591] text-[#7d3d1d] h-[44px]'
                  const Wrapper = entry.isCurrentUser ? 'button' : 'div'
                  return (
                    <Wrapper
                      key={entry.id}
                      {...(entry.isCurrentUser
                        ? { type: 'button' as const, onClick: () => setSelectedStudent(entry) }
                        : {})}
                      className={`group flex flex-col items-center text-center ${
                        entry.isCurrentUser ? 'cursor-pointer' : ''
                      }`}
                    >
                      <div className="relative mb-1.5">
                        {isFirst && (
                          <Crown className="mx-auto mb-0.5 size-4 fill-[#f59e0b] text-[#d97706]" />
                        )}
                        <span
                          className="flex size-11 items-center justify-center rounded-full border-2 border-white font-display text-[13px] font-extrabold text-[#102678] shadow-sm transition-transform group-hover:scale-105"
                          style={{ backgroundColor: entry.avatarBg }}
                        >
                          {entry.initials}
                        </span>
                      </div>
                      <p className="w-full truncate font-display text-[11px] font-extrabold text-[#10145d]">
                        {entry.name.split(' ')[0]}
                        {entry.isCurrentUser ? ' (Kamu)' : ''}
                      </p>
                      <p className="whitespace-nowrap font-display text-[10px] font-bold text-[#4158a2]">
                        <AnimatedNumber value={entry.xpValue} suffix=" XP" />
                      </p>
                      <div
                        className={`mt-1.5 flex w-full items-center justify-center rounded-t-[12px] font-display text-[15px] font-extrabold shadow-inner ${podiumColors}`}
                      >
                        #{entry.rank}
                      </div>
                    </Wrapper>
                  )
                })}
              </div>

              {/* Your Live Rank Card */}
              {currentUserRank && (
                <button
                  type="button"
                  onClick={() => setSelectedStudent(currentUserRank)}
                  className="flex h-[116px] flex-col items-center justify-center rounded-[16px] border border-[#cadbff] bg-white px-2 text-center shadow-2xs transition-all hover:-translate-y-0.5 hover:border-[#246bfd]"
                >
                  <span className="font-display text-[11px] font-bold text-[#0d145b]">
                    Peringkatmu
                  </span>
                  <span className="mt-1 font-display text-[28px] font-extrabold leading-none text-[#246bfd]">
                    #{currentUserRank.rank}
                  </span>
                  <span className="mt-2 inline-flex items-center gap-0.5 font-display text-[11px] font-extrabold text-[#4158a2]">
                    <AnimatedNumber value={currentUserRank.xpValue} suffix=" XP" />
                    <ArrowUp className="size-3 text-[#08ae80]" />
                  </span>
                </button>
              )}
            </div>
          </section>
        </div>

        {/* Riwayat Pencapaian (Dinamis) */}
        <section
          className="relative overflow-hidden rounded-[22px] border border-white/85 p-6 shadow-[0_8px_22px_rgba(17,24,95,0.05)]"
          style={{
            backgroundImage: 'linear-gradient(175deg, #fafaff 0%, #eef3ff 100%)',
          }}
        >
          <img
            src={riwayatWavesSvg}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 h-full w-auto opacity-75"
          />

          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <img src={riwayatClockSvg} alt="" aria-hidden="true" className="size-7 shrink-0" />
              <h2 className="font-display text-[18px] font-extrabold text-[#0c144b]">
                Riwayat Pencapaian
              </h2>
            </div>
            <Link
              to="/portal/leaderboard"
              className="inline-flex items-center gap-1 font-display text-[12px] font-bold text-[#0651ff] hover:underline"
            >
              <span>Papan Peringkat</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          <div className="relative z-10 mt-6 max-h-[430px] space-y-4 overflow-y-auto pr-1">
            <span
              aria-hidden="true"
              className="absolute bottom-9 left-[5px] top-9 w-0.5 bg-[#c4d1ff]"
            />

            {achievementHistory.slice(0, 6).map((ev) => (
              <div key={ev.id} className="relative flex items-center gap-4 pl-6">
                <span
                  aria-hidden="true"
                  className="absolute left-0 size-[11px] rounded-full"
                  style={{ backgroundColor: ev.dotColor }}
                />

                <div
                  className="flex w-full items-center gap-3.5 rounded-[16px] border border-white/90 px-4 py-3 shadow-[0_4px_12px_rgba(36,107,253,0.04)]"
                  style={{
                    backgroundImage:
                      'linear-gradient(90deg, rgba(228,237,255,0.92) 0%, rgba(243,246,255,0.45) 100%)',
                  }}
                >
                  <img
                    src={ev.badgeSvg}
                    alt=""
                    aria-hidden="true"
                    className="h-[50px] w-[44px] shrink-0 object-contain"
                  />
                  <div>
                    <p className="font-display text-[15px] font-extrabold text-[#10164d]">
                      {ev.title}
                    </p>
                    <p className="mt-0.5 font-display text-[12px] font-semibold text-[#5a68ab]">
                      {ev.detail}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Modal Detail & Animasi Pembukaan Badge */}
      {selectedBadge && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="badge-modal-title"
          onClick={() => {
            setSelectedBadge(null)
            setCelebratingUnlockId(null)
          }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#091846]/65 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-auth-panel relative my-auto w-full max-w-[460px] rounded-[26px] border border-white/85 bg-white p-6 text-center shadow-[0_26px_60px_rgba(9,36,119,0.34)] sm:p-7"
          >
            <button
              type="button"
              onClick={() => {
                setSelectedBadge(null)
                setCelebratingUnlockId(null)
              }}
              aria-label="Tutup detail badge"
              className="absolute right-4 top-4 flex size-9 items-center justify-center rounded-[12px] bg-[#eef3ff] text-[#102678] hover:bg-[#dce7ff]"
            >
              <X className="size-4" />
            </button>

            {(() => {
              const unlocked = isBadgeUnlocked(selectedBadge.id)
              const justUnlocked = celebratingUnlockId === selectedBadge.id
              const xpNeededRemaining = Math.max(0, selectedBadge.requiredXp - studentXp)
              const xpPct = Math.min(100, Math.round((studentXp / selectedBadge.requiredXp) * 100))

              return (
                <>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-[10px] px-3 py-1 font-display text-[11.5px] font-extrabold uppercase tracking-wider ${
                      unlocked ? 'bg-[#e6f9f0] text-[#0b9772]' : 'bg-[#eef3ff] text-[#246bfd]'
                    }`}
                  >
                    {unlocked ? <Unlock className="size-3.5" /> : <Lock className="size-3.5" />}
                    <span>
                      {justUnlocked
                        ? 'Selamat! Badge Baru Diperoleh'
                        : unlocked
                          ? 'Badge Sudah Terbuka'
                          : 'Badge Masih Terkunci'}
                    </span>
                  </span>

                  {/* Animated Badge Visual + Pop-Open Lock */}
                  <div className="relative mx-auto mt-4 flex size-[154px] items-center justify-center rounded-[28px] bg-gradient-to-b from-[#f4f8ff] to-[#e4eeff] p-4 shadow-inner">
                    <img
                      key={justUnlocked ? `unlocked-${selectedBadge.id}` : selectedBadge.id}
                      src={selectedBadge.svg}
                      alt={selectedBadge.title}
                      className={`size-[118px] object-contain ${
                        justUnlocked
                          ? 'animate-badge-unlock'
                          : unlocked
                            ? ''
                            : 'opacity-45 grayscale'
                      }`}
                    />
                    {justUnlocked && (
                      <span className="animate-lock-unlock pointer-events-none absolute flex size-12 items-center justify-center rounded-full bg-[#10b981] text-white shadow-lg">
                        <Unlock className="size-6" />
                      </span>
                    )}
                    {!unlocked && !justUnlocked && (
                      <span className="absolute flex size-12 items-center justify-center rounded-full bg-white/95 text-[#334155] shadow-md">
                        <Lock className="size-6" />
                      </span>
                    )}
                  </div>

                  <h3
                    id="badge-modal-title"
                    className="mt-4 font-display text-[23px] font-extrabold text-[#102678]"
                  >
                    {selectedBadge.title}
                  </h3>

                  {justUnlocked && (
                    <div className="mt-2 rounded-[12px] bg-[#e6f9f0] px-4 py-2 font-display text-[13px] font-extrabold text-[#0b9772]">
                      Selamat! Kamu mendapatkan badge {selectedBadge.title}!
                    </div>
                  )}

                  <p className="mt-2 font-display text-[13.5px] font-medium leading-relaxed text-[#52658d]">
                    {selectedBadge.howToComplete}
                  </p>

                  {/* XP Requirement & Progress */}
                  <div className="mt-4 rounded-[16px] border border-[#dce6fb] bg-[#f8fbff] p-4 text-left">
                    <div className="flex items-center justify-between font-display text-[12px] font-bold text-[#102678]">
                      <span>Syarat: {selectedBadge.requirementLabel}</span>
                      <span className="text-[#246bfd]">
                        {Math.min(studentXp, selectedBadge.requiredXp).toLocaleString('id-ID')} /{' '}
                        {selectedBadge.requiredXp.toLocaleString('id-ID')} XP
                      </span>
                    </div>
                    <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#dce7ff]">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          unlocked ? 'bg-[#10b981]' : 'bg-[#246bfd]'
                        }`}
                        style={{ width: `${xpPct}%` }}
                      />
                    </div>
                    <p className="mt-2 font-display text-[11.5px] font-semibold text-[#586383]">
                      {unlocked
                        ? 'Persyaratan XP sudah terpenuhi!'
                        : xpNeededRemaining === 0
                          ? 'XP kamu sudah mencukupi! Klik tombol di bawah untuk membuka badge.'
                          : `Kamu butuh ${xpNeededRemaining.toLocaleString('id-ID')} XP lagi untuk membuka badge ini.`}
                    </p>
                  </div>

                  {/* Modal Actions */}
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                    {!unlocked ? (
                      <>
                        {studentXp >= selectedBadge.requiredXp ? (
                          <button
                            type="button"
                            onClick={() => handleTriggerUnlock(selectedBadge)}
                            className="inline-flex h-[44px] flex-1 items-center justify-center gap-2 rounded-[12px] bg-[#10b981] px-5 font-display text-[14px] font-extrabold text-white shadow-sm hover:bg-[#0b9c6c]"
                          >
                            <Award className="size-4" />
                            <span>Buka Kunci Badge Sekarang!</span>
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => handleTriggerUnlock(selectedBadge)}
                              className="inline-flex h-[42px] items-center justify-center gap-1.5 rounded-[12px] bg-[#eef4ff] px-4 font-display text-[12.5px] font-bold text-[#246bfd] hover:bg-[#dce8ff]"
                            >
                              <Sparkles className="size-4" />
                              <span>Simulasi Penuhi Syarat</span>
                            </button>
                            <Link
                              to="/play/true-false"
                              onClick={() => setSelectedBadge(null)}
                              className="inline-flex h-[42px] flex-1 items-center justify-center gap-1.5 rounded-[12px] bg-[#246bfd] px-4 font-display text-[13px] font-bold text-white hover:bg-[#1959df]"
                            >
                              <Gamepad2 className="size-4" />
                              <span>Main Game (+XP)</span>
                            </Link>
                          </>
                        )}
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedBadge(null)
                          setCelebratingUnlockId(null)
                        }}
                        className="inline-flex h-[42px] w-full items-center justify-center rounded-[12px] bg-[#246bfd] px-6 font-display text-[14px] font-bold text-white hover:bg-[#1959df]"
                      >
                        Keren! Tutup
                      </button>
                    )}
                  </div>
                </>
              )
            })()}
          </div>
        </div>
      )}

      {/* Detail Siswa Modal dari Mini Leaderboard */}
      <LeaderboardDetailModal
        entry={selectedStudent}
        onClose={() => setSelectedStudent(null)}
      />
    </StudentPortalLayout>
  )
}
