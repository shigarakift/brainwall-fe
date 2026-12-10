import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  ChevronRight,
  Flag,
  LayoutGrid,
  PieChart,
  TrendingUp,
  Users,
} from 'lucide-react'
import kpiCheckSvg from '@/assets/portal/icons/kpi-check.svg'
import kpiPeopleSvg from '@/assets/portal/icons/kpi-people.svg'
import kpiStarSvg from '@/assets/portal/icons/kpi-star.svg'
import kpiTrophySvg from '@/assets/portal/icons/kpi-trophy.svg'
import kpiWaveBlueSvg from '@/assets/portal/icons/kpi-wave-blue.svg'
import kpiWaveGreenSvg from '@/assets/portal/icons/kpi-wave-green.svg'
import kpiWavePurpleSvg from '@/assets/portal/icons/kpi-wave-purple.svg'
import kpiWaveYellowSvg from '@/assets/portal/icons/kpi-wave-yellow.svg'
import trendUpMiniSvg from '@/assets/portal/icons/trend-up-mini.svg'
import { StudentPortalLayout } from '@/components/portal/StudentPortalLayout'
import {
  ANALYTICS_ANNOUNCEMENTS,
  ANALYTICS_KPI_CARDS,
  ANALYTICS_WEEK_DATA,
  CLASSES_ACTIVITY_PERFORMANCE_LIST,
  SUBJECT_PERFORMANCE,
} from '@/data/mockPart5'

const KPI_VISUALS = [
  { icon: kpiPeopleSvg, waveImg: kpiWaveBlueSvg },
  { icon: kpiCheckSvg, waveImg: kpiWavePurpleSvg },
  { icon: kpiTrophySvg, waveImg: kpiWaveGreenSvg },
  { icon: kpiStarSvg, waveImg: kpiWaveYellowSvg },
] as const

function buildSmoothPath(pts: Array<{ x: number; y: number }>) {
  if (pts.length === 0) return ''
  let d = `M ${pts[0]!.x.toFixed(1)} ${pts[0]!.y.toFixed(1)}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)]!
    const p1 = pts[i]!
    const p2 = pts[i + 1]!
    const p3 = pts[Math.min(pts.length - 1, i + 2)]!
    const cp1x = p1.x + (p2.x - p0.x) / 6
    const cp1y = p1.y + (p2.y - p0.y) / 6
    const cp2x = p2.x - (p3.x - p1.x) / 6
    const cp2y = p2.y - (p3.y - p1.y) / 6
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`
  }
  return d
}

export function PortalAnalyticsPage() {
  const [range, setRange] = useState<'7 Hari' | '30 Hari' | 'Bulan Ini'>('7 Hari')
  const points = ANALYTICS_WEEK_DATA[range]

  const width = 520
  const height = 228
  const leftPad = 14
  const rightPad = 32
  const topPad = 42
  const bottomPad = 14
  const usableH = height - topPad - bottomPad
  const coords = points.map((p, idx) => {
    const x = leftPad + (idx * (width - leftPad - rightPad)) / (points.length - 1)
    const y = topPad + ((100 - p.score) / 100) * usableH
    return { ...p, x, y }
  })
  const linePath = buildSmoothPath(coords)
  const areaPath = `${linePath} L ${coords[coords.length - 1]!.x.toFixed(1)} ${height - bottomPad} L ${coords[0]!.x.toFixed(1)} ${height - bottomPad} Z`

  // Donut chart segments with crisp white separator gaps
  const radius = 62
  const circ = 2 * Math.PI * radius
  const gapLen = 5
  const totalRatio = SUBJECT_PERFORMANCE.reduce((acc, s) => acc + s.pct, 0)
  const donutSegments = SUBJECT_PERFORMANCE.reduce<
    Array<(typeof SUBJECT_PERFORMANCE)[number] & { dash: number; offset: number }>
  >((acc, s) => {
    const prev = acc[acc.length - 1]
    const prevSlice = prev ? (prev.pct / totalRatio) * circ : 0
    const offset = prev ? prev.offset + prevSlice : 0
    const slice = (s.pct / totalRatio) * circ
    const dash = Math.max(0, slice - gapLen)
    return [...acc, { ...s, dash, offset }]
  }, [])

  return (
    <StudentPortalLayout
      breadcrumb="Hasil & Analitik"
      heroTitle="Hasil & Analitik"
      heroSubtitle="Pantau perkembangan belajar siswa dengan mudah."
    >
      {/* 4 Stat KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ANALYTICS_KPI_CARDS.map((kpi, idx) => {
          const vis = KPI_VISUALS[idx] ?? KPI_VISUALS[0]
          return (
            <div
              key={kpi.label}
              className="relative flex h-[109px] items-center gap-4 overflow-hidden rounded-[22px] border border-white/80 bg-white/90 px-5 shadow-[0_8px_22px_rgba(17,24,95,0.05)]"
            >
              <img
                src={vis.waveImg}
                alt=""
                aria-hidden="true"
                className="pointer-events-none -bottom-1 right-0 absolute h-[58px] w-auto opacity-95"
              />
              <span
                className="relative z-10 flex size-[64px] shrink-0 items-center justify-center rounded-[18px] shadow-[0_6px_14px_rgba(17,24,95,0.12)]"
                style={{ backgroundColor: kpi.bg }}
              >
                <img src={vis.icon} alt="" aria-hidden="true" className="size-9" />
              </span>
              <div className="relative z-10 min-w-0">
                <p className="truncate font-display text-[13px] font-semibold text-[#35509d]">
                  {kpi.label}
                </p>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="whitespace-nowrap font-display text-[25px] font-extrabold leading-none text-[#080c55]">
                    {kpi.value}
                  </span>
                  <span className="inline-flex items-center gap-0.5 font-display text-[11px] font-bold text-[#08ae80]">
                    <img src={trendUpMiniSvg} alt="" aria-hidden="true" className="h-2 w-auto" />
                    <span>{kpi.badge}</span>
                  </span>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Main Row: Line Chart + Announcements */}
      <div className="mt-6 grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_347px]">
        <section className="min-w-0 rounded-[24px] bg-white p-4 shadow-[0_8px_24px_rgba(17,24,95,0.05)] sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-[12px] bg-[#246bfd] text-white shadow-2xs">
                <TrendingUp className="size-5" strokeWidth={2.3} />
              </span>
              <div>
                <h2 className="font-display text-[19px] font-extrabold leading-tight text-[#080c55]">
                  Perkembangan Nilai
                </h2>
                <p className="mt-0.5 font-display text-[11.5px] font-medium text-[#687ab4]">
                  Grafik menunjukkan performa belajar kamu selama beberapa waktu terakhir.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 rounded-[16px] bg-[#f4f7ff] p-1">
              {(['7 Hari', '30 Hari', 'Bulan Ini'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setRange(tab)}
                  className={`rounded-[12px] px-3.5 py-1.5 font-display text-[11.5px] font-bold transition-colors ${
                    range === tab ? 'bg-[#2670ff] text-white shadow-2xs' : 'text-[#52669c] hover:text-[#2670ff]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 items-center gap-5 lg:grid-cols-[minmax(0,1fr)_192px]">
            <div className="min-w-0">
              <div className="flex min-w-0 items-stretch gap-2.5">
                <div className="flex flex-col justify-between pb-3.5 pt-10 text-right font-display text-[11px] font-semibold text-[#596a9f]">
                  <span>100%</span>
                  <span>75%</span>
                  <span>50%</span>
                  <span>25%</span>
                  <span>0%</span>
                </div>

                <svg
                  key={range}
                  viewBox={`0 0 ${width} ${height}`}
                  className="h-[224px] w-full min-w-0 flex-1"
                >
                  <defs>
                    <linearGradient id="portalChartFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#2670ff" stopOpacity="0.24" />
                      <stop offset="100%" stopColor="#2670ff" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>
                  {[0, 25, 50, 75, 100].map((v) => {
                    const y = topPad + ((100 - v) / 100) * usableH
                    return (
                      <line
                        key={v}
                        x1={leftPad}
                        y1={y}
                        x2={width - rightPad}
                        y2={y}
                        stroke="#eef2fb"
                        strokeWidth="1.2"
                      />
                    )
                  })}
                  {coords.map((c) => (
                    <line
                      key={`v-${c.day}`}
                      x1={c.x}
                      y1={topPad}
                      x2={c.x}
                      y2={height - bottomPad}
                      stroke="#f3f6fc"
                      strokeWidth="1"
                    />
                  ))}
                  <path d={areaPath} fill="url(#portalChartFill)" className="animate-chart-area" />
                  <path
                    d={linePath}
                    fill="none"
                    stroke="#2670ff"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="animate-chart-line"
                  />
                  {coords.map((c, idx) => {
                    const isLast = idx === coords.length - 1
                    const badgeVal = range === '7 Hari' ? 92 : c.score
                    return (
                      <g
                        key={c.day}
                        className="animate-chart-dot"
                        style={{ animationDelay: `${0.16 + idx * 0.1}s` }}
                      >
                        <circle
                          cx={c.x}
                          cy={c.y}
                          r={isLast ? 5.5 : 4.8}
                          fill={isLast ? '#2670ff' : '#ffffff'}
                          stroke="#2670ff"
                          strokeWidth="2.8"
                        />
                        {isLast && (
                          <g transform={`translate(${c.x - 28}, ${c.y - 38})`}>
                            <rect width="56" height="24" rx="8" fill="#2670ff" />
                            <polygon points="24,24 32,24 28,29" fill="#2670ff" />
                            <text
                              x="28"
                              y="16"
                              textAnchor="middle"
                              fill="#ffffff"
                              fontSize="11.5"
                              fontWeight="700"
                            >
                              {badgeVal}%
                            </text>
                          </g>
                        )}
                      </g>
                    )
                  })}
                </svg>
              </div>
              <div className="mt-1 flex justify-between pl-10 pr-6 font-display text-[11.5px] font-semibold text-[#6578ae]">
                {points.map((p) => (
                  <span key={p.day}>{p.day}</span>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-3">
              {[
                {
                  label: 'Aktivitas Dibuat',
                  val: '12',
                  delta: '+2',
                  color: '#7f8fa8',
                  icon: LayoutGrid,
                },
                {
                  label: 'Siswa Aktif',
                  val: '342',
                  delta: '+25',
                  color: '#38be8b',
                  icon: Users,
                },
                {
                  label: 'Penyelesaian',
                  val: '88%',
                  delta: '+4%',
                  color: '#ffae21',
                  icon: CheckCircle2,
                },
              ].map((stat) => {
                const StatIcon = stat.icon
                return (
                  <div
                    key={stat.label}
                    className="flex items-center gap-2.5 rounded-[14px] border border-[#edf2fb] bg-[#fafcff] px-3 py-2.5"
                  >
                    <span
                      className="flex size-7 shrink-0 items-center justify-center rounded-[10px] text-white"
                      style={{ backgroundColor: stat.color }}
                    >
                      <StatIcon className="size-4" strokeWidth={2.3} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-display text-[10px] font-semibold text-[#52669b]">
                        {stat.label}
                      </p>
                      <div className="flex items-baseline gap-1">
                        <span className="font-display text-[14px] font-extrabold leading-tight text-[#080d50]">
                          {stat.val}
                        </span>
                        <span className="inline-flex items-center gap-0.5 font-display text-[9.5px] font-bold text-[#08ae80]">
                          <img src={trendUpMiniSvg} alt="" aria-hidden="true" className="h-1.5 w-auto" />
                          <span>{stat.delta}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* Announcements */}
        <section className="min-w-0 rounded-[20px] bg-white p-5 shadow-[0_8px_24px_rgba(17,24,95,0.05)]">
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-[12px] bg-[#246bfd] text-white shadow-2xs">
              <Bell className="size-5" strokeWidth={2.2} />
            </span>
            <h2 className="font-display text-[16px] font-extrabold text-[#080d50]">
              Pengumuman & Tugas
            </h2>
          </div>

          <div className="mt-4 max-h-[360px] divide-y divide-[#eef2fa] overflow-y-auto pr-1.5">
            {ANALYTICS_ANNOUNCEMENTS.map((item) => (
              <div key={item.title} className="flex items-start justify-between gap-3 py-3.5 first:pt-1">
                <div className="flex items-start gap-2.5">
                  <span
                    className="mt-1.5 size-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: item.dotColor }}
                  />
                  <div>
                    <p className="font-display text-[13px] font-extrabold text-[#080d50]">
                      {item.title}
                    </p>
                    <p className="mt-0.5 font-display text-[12px] leading-snug text-[#52669b]">
                      {item.text}
                    </p>
                    <p className="mt-1 font-display text-[10.5px] font-medium text-[#8793b3]">
                      {item.time}
                    </p>
                  </div>
                </div>
                <span
                  className="flex size-7 shrink-0 items-center justify-center rounded-[10px] text-white"
                  style={{ backgroundColor: item.dotColor }}
                >
                  {item.type === 'info' ? (
                    <LayoutGrid className="size-4" />
                  ) : item.type === 'warn' ? (
                    <Bell className="size-4" />
                  ) : (
                    <AlertTriangle className="size-4" />
                  )}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Bottom Row: Donut Statistik Mata Pelajaran + Aktivitas Saya Performa & Nilai */}
      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-[453px_minmax(0,1fr)]">
        <section className="min-w-0 rounded-[20px] bg-white p-4 shadow-[0_8px_24px_rgba(17,24,95,0.05)] sm:p-5">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-[12px] bg-[#246bfd] text-white shadow-2xs">
                <PieChart className="size-5" strokeWidth={2.2} />
              </span>
              <div>
                <h2 className="font-display text-[17px] font-extrabold text-[#172977]">
                  Statistik Mata Pelajaran
                </h2>
                <p className="font-display text-[11px] font-medium text-[#737db2]">
                  Nilai rata-rata pada setiap mata pelajaran
                </p>
              </div>
            </div>
            <span className="flex size-5 items-center justify-center rounded bg-[#f6f6ff] font-display text-[13px] font-bold text-[#9197d4]">
              ···
            </span>
          </div>

          <div className="my-5 flex justify-center">
            <div className="relative flex size-[166px] items-center justify-center">
              <svg viewBox="0 0 166 166" className="animate-chart-donut size-full -rotate-90" aria-hidden="true">
                {donutSegments.map((seg) => (
                  <circle
                    key={seg.subject}
                    cx="83"
                    cy="83"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="20"
                    strokeDasharray={`${seg.dash} ${circ - seg.dash}`}
                    strokeDashoffset={-seg.offset}
                  />
                ))}
              </svg>
              <div className="absolute text-center">
                <p className="font-display text-[24px] font-extrabold leading-none text-[#172977]">
                  87.4%
                </p>
                <p className="mt-1 font-display text-[11px] font-semibold text-[#8197bd]">
                  Rata-rata
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {SUBJECT_PERFORMANCE.map((row) => (
              <div
                key={row.subject}
                className="grid grid-cols-[12px_125px_1fr_36px] items-center gap-2.5"
              >
                <span className="size-2.5 rounded-full" style={{ backgroundColor: row.color }} />
                <span className="truncate font-display text-[12px] font-bold text-[#232273]">
                  {row.subject}
                </span>
                <div className="h-2 overflow-hidden rounded-full bg-[#e4e6f3]">
                  <div
                    className="animate-chart-bar h-full rounded-full"
                    style={{ width: `${row.pct}%`, backgroundColor: row.color }}
                  />
                </div>
                <span className="text-right font-display text-[12px] font-bold text-[#292577]">
                  {row.pct}%
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="min-w-0 rounded-[24px] bg-white p-4 shadow-[0_8px_24px_rgba(17,24,95,0.05)] sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-[12px] bg-[#246bfd] text-white shadow-2xs">
                <LayoutGrid className="size-5" strokeWidth={2.2} />
              </span>
              <div>
                <h2 className="font-display text-[20px] font-extrabold text-[#080d50]">
                  Aktivitas Saya
                </h2>
                <p className="font-display text-[12px] font-medium text-[#64738b]">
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
                        className="h-full rounded-full bg-[#20ab85]"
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
