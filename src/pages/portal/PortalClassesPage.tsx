import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BarChart3, ChevronDown, ChevronRight, Flag, LayoutGrid, Trophy, User, Users } from 'lucide-react'
import kelasGridWhiteSvg from '@/assets/portal/icons/kelas-grid-white.svg'
import trendUpMiniSvg from '@/assets/portal/icons/trend-up-mini.svg'
import shieldCrownBadgeImg from '@/assets/portal/shield-crown-badge.png'
import { StudentPortalLayout } from '@/components/portal/StudentPortalLayout'
import { useAppData } from '@/context/AppDataContext'
import {
  CLASSES_ACTIVITY_PERFORMANCE_LIST,
  CLASSES_KPI_CARDS,
} from '@/data/mockPart5'

const CLASS_COLORS = ['#246bfd', '#10b981', '#8b5cf6', '#f59e0b']

export function PortalClassesPage() {
  const [period, setPeriod] = useState<'Semua Periode' | 'Semester Ini'>('Semua Periode')
  const { classes, materials, readingProgress } = useAppData()
  const joinedClasses = classes.filter((c) => c.joined)

  return (
    <StudentPortalLayout
      breadcrumb="Kelas Saya"
      heroTitle="Kelas Saya"
      heroSubtitle="Pantau kelas, aktivitas dan perkembangan belajarmu di sini."
    >
      {/* 4 KPI Stat Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CLASSES_KPI_CARDS.map((kpi) => (
          <div
            key={kpi.label}
            className="relative flex h-[109px] items-center gap-4 overflow-hidden rounded-[22px] border border-white/80 bg-white/90 px-5 shadow-[0_8px_22px_rgba(17,24,95,0.05)]"
          >
            <img
              src={kpi.waveImg}
              alt=""
              aria-hidden="true"
              className="pointer-events-none -bottom-1 right-0 absolute h-[58px] w-auto opacity-95"
            />
            <span
              className="relative z-10 flex size-[64px] shrink-0 items-center justify-center rounded-[18px] shadow-[0_6px_14px_rgba(17,24,95,0.12)]"
              style={{ backgroundColor: kpi.bg }}
            >
              <img src={kpi.icon} alt="" aria-hidden="true" className="size-9" />
            </span>
            <div className="relative z-10 min-w-0">
              <p className="truncate font-display text-[13px] font-semibold text-[#35509d]">
                {kpi.label}
              </p>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="whitespace-nowrap font-display text-[24px] font-extrabold leading-none tracking-tight text-[#080c55]">
                  {kpi.value}
                </span>
                <span className="inline-flex items-center gap-0.5 font-display text-[11px] font-bold text-[#08ae80]">
                  <img src={trendUpMiniSvg} alt="" aria-hidden="true" className="h-2 w-auto" />
                  <span>{kpi.badge}</span>
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Middle Row: Kelas Aktif + Performa Belajarmu */}
      <div className="mt-6 grid grid-cols-1 items-start gap-5 lg:grid-cols-[534px_minmax(0,1fr)]">
        <section className="min-w-0 rounded-[20px] bg-white/95 p-4 shadow-[0_8px_24px_rgba(17,24,95,0.05)] sm:p-6">
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-[12px] bg-[#246bfd] text-white shadow-2xs">
              <Users className="size-5" strokeWidth={2.2} />
            </span>
            <h2 className="font-display text-[20px] font-extrabold text-[#080c55]">Kelas Aktif</h2>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {joinedClasses.map((cls, idx) => {
              const color = CLASS_COLORS[idx % CLASS_COLORS.length]!
              const clsMats = materials.filter((m) => m.classId === cls.id)
              const totalSec = clsMats.reduce((acc, m) => acc + m.sections.length, 0)
              const studiedSec = clsMats.reduce(
                (acc, m) => acc + (readingProgress[m.id]?.studiedSectionIds.length ?? 0),
                0,
              )
              const pct = totalSec > 0 ? Math.min(100, Math.round((studiedSec / totalSec) * 100)) : 65

              return (
                <Link
                  key={cls.id}
                  to={`/classes/${cls.id}`}
                  className="group relative rounded-[16px] border border-[#e7eefb] bg-gradient-to-br from-[#f6f9ff] to-[#eef4fd] p-4 transition-all hover:border-[#246bfd]"
                >
                  <div className="flex items-start gap-3">
                    <span
                      className="flex size-[42px] shrink-0 items-center justify-center rounded-[12px]"
                      style={{ backgroundColor: color }}
                    >
                      <img src={kelasGridWhiteSvg} alt="" aria-hidden="true" className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-display text-[15px] font-extrabold text-[#080c55]">
                        {cls.name}
                      </p>
                      <p className="mt-0.5 inline-flex items-center gap-1 font-display text-[11px] font-semibold text-[#7184c3]">
                        <User className="size-3" />
                        <span>{cls.teacher}</span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-2.5">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#dce7fb]">
                      <div
                        className="animate-chart-bar h-full rounded-full"
                        style={{ width: `${Math.max(15, pct)}%`, backgroundColor: color }}
                      />
                    </div>
                    <span className="font-display text-[10px] font-bold text-[#080d4b]">
                      {pct}%
                    </span>
                    <span className="flex size-5 items-center justify-center rounded-full bg-white text-[#246bfd] shadow-xs">
                      <ChevronRight className="size-3.5" />
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>
        </section>

        <section className="min-w-0 rounded-[20px] bg-white/95 p-4 shadow-[0_8px_24px_rgba(17,24,95,0.05)] sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-[12px] bg-[#246bfd] text-white shadow-2xs">
                <BarChart3 className="size-5" strokeWidth={2.2} />
              </span>
              <div>
                <h2 className="font-display text-[19px] font-extrabold leading-tight text-[#080c55]">
                  Performa Belajarmu
                </h2>
                <p className="mt-0.5 font-display text-[10.5px] font-medium text-[#687bb4]">
                  Grafik menunjukkan performa belajar kamu selama beberapa waktu terakhir.
                </p>
              </div>
            </div>

            <div className="relative shrink-0">
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value as 'Semua Periode' | 'Semester Ini')}
                aria-label="Pilih periode performa"
                className="h-[34px] appearance-none rounded-[16px] border border-[#dce6fb] bg-white pl-3.5 pr-7 font-display text-[11px] font-bold text-[#4b64a8] outline-none"
              >
                <option value="Semua Periode">Semua Periode</option>
                <option value="Semester Ini">Semester Ini</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-3 -translate-y-1/2 text-[#4b64a8]" />
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 items-center gap-4 sm:grid-cols-[150px_minmax(0,1fr)]">
            <div className="border-r border-[#edf2fb] py-3 pr-4">
              <p className="font-display text-[44px] font-extrabold leading-none text-[#111442]">
                {period === 'Semua Periode' ? '86.5' : '88.2'}
              </p>
              <p className="mt-2 font-display text-[13px] font-bold text-[#465487]">
                Rata-rata Nilai
              </p>
              <p className="mt-5 font-display text-[12px] font-bold text-[#00a267]">
                ↑ 0.5 dari periode lalu
              </p>
            </div>

            <div className="flex min-w-0 flex-col">
              <div className="flex items-stretch gap-2">
                <div className="flex flex-col justify-between py-0.5 text-right font-display text-[11px] font-semibold text-[#596a9f]">
                  <span>100</span>
                  <span>75</span>
                  <span>50</span>
                  <span>25</span>
                  <span>0</span>
                </div>

                <svg key={period} viewBox="0 0 364 236" className="h-[195px] w-full min-w-0 flex-1" aria-hidden="true">
                  <defs>
                    <linearGradient id="classesChartArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#1671ff" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="#1671ff" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>
                  {[4, 61, 118, 175, 232].map((y) => (
                    <line key={y} x1="4" y1={y} x2="360" y2={y} stroke="#edf2fa" strokeWidth="1.2" />
                  ))}
                  <path
                    d="M 4 122 C 33 108, 63 88, 93 73 C 123 58, 151 45, 177 45 C 204 45, 236 41, 274 36 C 313 31, 341 20, 360 4 L 360 232 L 4 232 Z"
                    fill="url(#classesChartArea)"
                    className="animate-chart-area"
                  />
                  <path
                    d="M 4 122 C 33 108, 63 88, 93 73 C 123 58, 151 45, 177 45 C 204 45, 236 41, 274 36 C 313 31, 341 20, 360 4"
                    fill="none"
                    stroke="#1671ff"
                    strokeWidth="3"
                    strokeLinecap="round"
                    className="animate-chart-line"
                  />
                  {[
                    [4, 122],
                    [93, 73],
                    [177, 45],
                    [274, 36],
                    [360, 4],
                  ].map(([cx, cy], idx) => (
                    <circle
                      key={`${cx}-${cy}`}
                      cx={cx}
                      cy={cy}
                      r="4.8"
                      fill="#1671ff"
                      className="animate-chart-dot"
                      style={{ animationDelay: `${0.15 + idx * 0.12}s` }}
                    />
                  ))}
                </svg>
              </div>

              <div className="mt-1.5 flex justify-between pl-7 pr-1 font-display text-[11px] font-semibold text-[#596a9f]">
                <span>Agu</span>
                <span>Sep</span>
                <span>Okt</span>
                <span>Nov</span>
                <span>Des</span>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Bottom Row: Achievement & Leaderboard + Aktivitas Saya */}
      <div className="mt-6 grid grid-cols-1 items-start gap-5 lg:grid-cols-[453px_minmax(0,1fr)]">
        <section className="relative min-w-0 overflow-hidden rounded-[24px] bg-white/95 p-4 shadow-[0_8px_24px_rgba(17,24,95,0.05)] sm:p-6">
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-[12px] bg-[#f59e0b] text-white shadow-2xs">
              <Trophy className="size-5" strokeWidth={2.2} />
            </span>
            <div>
              <h2 className="font-display text-[19px] font-extrabold text-[#080d50]">
                Achievement & Leaderboard
              </h2>
              <p className="font-display text-[12px] font-medium text-[#64748b]">
                Raih lebih banyak badge dan lihat posisimu di kelas!
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 items-center gap-4 sm:grid-cols-[1fr_198px]">
            <div className="flex flex-col items-center text-center">
              <img
                src={shieldCrownBadgeImg}
                alt="Perisai Achievement Quiz Master"
                className="h-[158px] w-auto object-contain drop-shadow"
              />
              <p className="mt-2 font-display text-[18px] font-extrabold text-[#080953]">
                Quiz Master
              </p>
              <p className="mt-1 font-display text-[12px] font-semibold leading-snug text-[#4050a4]">
                Selesaikan 10 kuis dengan skor di atas 90%!
              </p>
            </div>

            <div className="space-y-3">
              {[
                { rank: 1, name: 'Rizky Pratama', xp: '2.850 XP', badgeBg: '#ffc53d' },
                { rank: 2, name: 'Indah Pratama', xp: '2.500 XP', badgeBg: '#b9c9de' },
                { rank: 3, name: 'Andi Pratama', xp: '2.250 XP', badgeBg: '#e7a87b' },
              ].map((row) => (
                <Link
                  key={row.rank}
                  to="/portal/leaderboard"
                  className="flex h-[46px] items-center justify-between gap-2 rounded-[16px] border border-[#edf2fb] bg-[#f8faff] px-3 transition-colors hover:border-[#246bfd]"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="flex size-7 shrink-0 items-center justify-center rounded-full font-display text-[12px] font-extrabold text-[#080953]"
                      style={{ backgroundColor: row.badgeBg }}
                    >
                      {row.rank}
                    </span>
                    <span className="truncate font-display text-[10.5px] font-bold text-[#080953]">
                      {row.name}
                    </span>
                  </div>
                  <span className="shrink-0 whitespace-nowrap font-display text-[10.5px] font-extrabold text-[#080953]">
                    {row.xp}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="min-w-0 rounded-[24px] bg-white/95 p-4 shadow-[0_8px_24px_rgba(17,24,95,0.05)] sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-[12px] bg-[#246bfd] text-white shadow-2xs">
                <LayoutGrid className="size-5" strokeWidth={2.2} />
              </span>
              <div>
                <h2 className="font-display text-[20px] font-extrabold text-[#080d50]">
                  Aktivitas Saya
                </h2>
                <p className="font-display text-[12px] font-medium text-[#64748b]">
                  Pantau progres dan hasil belajar terakhirmu
                </p>
              </div>
            </div>
            <Link
              to="/portal/activities"
              className="inline-flex h-[34px] shrink-0 items-center gap-1 whitespace-nowrap rounded-[12px] bg-[#eef4ff] px-3 font-display text-[12px] font-bold text-[#005bff] transition-colors hover:bg-[#e1ecff]"
            >
              <span>Lihat Semua</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="mt-5 max-h-[460px] space-y-3.5 overflow-y-auto pr-1.5">
            {CLASSES_ACTIVITY_PERFORMANCE_LIST.map((act) => (
              <Link
                key={act.title}
                to="/play/quiz"
                className="flex flex-wrap items-center justify-between gap-4 rounded-[16px] bg-[#f6f9fc] px-4 py-3.5 transition-colors hover:bg-[#edf4ff]"
              >
                <div className="flex items-center gap-3.5">
                  <span
                    className="flex size-[41px] shrink-0 items-center justify-center rounded-[12px] text-[#2871ff]"
                    style={{ background: act.iconBg }}
                  >
                    {act.iconType === 'flag' ? (
                      <Flag className="size-4 fill-[#2871ff] text-[#2871ff]" />
                    ) : (
                      <img src={act.iconSvg} alt="" aria-hidden="true" className="size-6" />
                    )}
                  </span>
                  <div>
                    <p className="font-display text-[14px] font-extrabold text-[#080c55]">
                      {act.title}
                    </p>
                    <p className="font-display text-[11px] font-medium text-[#64738b]">
                      {act.meta}
                    </p>
                  </div>
                </div>

                <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:gap-5">
                  <div className="min-w-0 flex-1 sm:w-[84px] sm:flex-initial">
                    <p className="font-display text-[11px] font-bold text-[#64738b]">Performa</p>
                    <p className="font-display text-[18px] font-extrabold leading-tight text-[#0d8768]">
                      {act.perf}%
                    </p>
                    <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-[#e4f3ed]">
                      <div
                        className="animate-chart-bar h-full rounded-full bg-[#20ab85]"
                        style={{ width: `${act.perf}%` }}
                      />
                    </div>
                  </div>

                  <span className="hidden h-12 w-px bg-[#e7edf4] sm:block" />

                  <div className="min-w-0 flex-1 sm:min-w-[116px] sm:flex-initial">
                    <p className="font-display text-[11px] font-bold text-[#64738b]">
                      Nilai Rata-rata
                    </p>
                    <div className="flex items-baseline gap-2">
                      <span className="font-display text-[18px] font-extrabold leading-tight text-[#253758]">
                        {act.avg}
                      </span>
                      <span
                        className={`font-display text-[11px] font-extrabold ${
                          act.up ? 'text-[#087353]' : 'text-[#b42e45]'
                        }`}
                      >
                        {act.up ? '▲' : '▼'} {act.delta}
                      </span>
                    </div>
                  </div>

                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-[#246bfc] shadow-xs">
                    <ChevronRight className="size-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </StudentPortalLayout>
  )
}
