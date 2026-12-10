import { useMemo, useState, type ComponentType, type SVGProps } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { TeacherLayout } from '@/components/layout/TeacherLayout'
import { AnalyticsExportModal } from '@/components/teacher/AnalyticsExportModal'
import {
  IconAnCalendar,
  IconAnCardWave,
  IconAnDeltaDown,
  IconAnDeltaUp,
  IconAnDownload,
  IconAnKpiCheckCircle,
  IconAnKpiClipboard,
  IconAnKpiStar,
  IconAnQuizGrid,
  IconAnTitleChart,
  IconAnTop3Chart,
  IconAnUsers,
  IconArrowRightNarrow,
  IconChevronSmall,
  IconEditorClock,
  IconTplLanguage,
  IconTplMath,
  IconTplScience,
  IconTplSocial,
} from '@/components/teacher/FigmaIcons'
import { useAppData } from '@/context/AppDataContext'
import { usePreview } from '@/context/PreviewContext'
import {
  MOCK_ANALYTICS_ACTIVITIES,
  MOCK_ANALYTICS_TREND,
  MOCK_SUBJECT_PERFORMANCE,
} from '@/data/mockPart3'

type SvgIcon = ComponentType<SVGProps<SVGSVGElement>>

const ACTIVITY_ICON_STYLE: Record<string, { boxClass: string; Icon: SvgIcon }> = {
  Matematika: { boxClass: 'bg-[#eef3ff] text-[#2563ff]', Icon: IconTplMath },
  IPA: { boxClass: 'bg-[#e8f8ef] text-[#1f9d57]', Icon: IconTplScience },
  'Bahasa Indonesia': { boxClass: 'bg-[#f2edff] text-[#7c5cfc]', Icon: IconTplLanguage },
  'Bahasa Inggris': { boxClass: 'bg-[#fdecf4] text-[#e5539a]', Icon: IconAnQuizGrid },
  IPS: { boxClass: 'bg-[#e6f8f5] text-[#12a594]', Icon: IconTplSocial },
}

export function TeacherAnalyticsPage() {
  const { user, showToast } = usePreview()
  const { classes } = useAppData()
  const [period, setPeriod] = useState<'7 Hari Terakhir' | '30 Hari Terakhir' | 'Semester Ini'>(
    '7 Hari Terakhir',
  )
  const [subjectFilter, setSubjectFilter] = useState('Semua Mata Pelajaran')
  const [classFilter, setClassFilter] = useState('Semua Kelas')
  const [chartMetric, setChartMetric] = useState<'score' | 'completion'>('score')
  const [exportOpen, setExportOpen] = useState(false)

  const filteredActivities = useMemo(() => {
    if (subjectFilter === 'Semua Mata Pelajaran') return MOCK_ANALYTICS_ACTIVITIES
    return MOCK_ANALYTICS_ACTIVITIES.filter((a) => a.subject === subjectFilter)
  }, [subjectFilter])

  // SVG line coordinates for 7 points over width 620 x height 160
  const points = MOCK_ANALYTICS_TREND.map((item, idx) => {
    const val = chartMetric === 'score' ? item.score : item.completion
    const x = 16 + (idx * (620 - 32)) / (MOCK_ANALYTICS_TREND.length - 1)
    const y = 152 - (val / 100) * 136
    return { x, y, val, label: item.label }
  })

  const linePath = points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
  const areaPath = `${linePath} L ${points[points.length - 1]!.x} 160 L ${points[0]!.x} 160 Z`

  // Donut segments calculation
  const radius = 56
  const circumference = 2 * Math.PI * radius
  const donutSegments = MOCK_SUBJECT_PERFORMANCE.reduce<
    Array<{ subject: string; color: string; dash: number; offset: number }>
  >((acc, item, index) => {
    const portion = 1 / MOCK_SUBJECT_PERFORMANCE.length
    const dash = circumference * portion - 7
    const prevOffset = index === 0 ? 0 : acc[index - 1]!.offset + circumference * portion
    acc.push({ subject: item.subject, color: item.color, dash, offset: prevOffset })
    return acc
  }, [])

  const filterSelects = [
    {
      label: 'Periode',
      value: period,
      onChange: (val: string) => setPeriod(val as typeof period),
      options: ['7 Hari Terakhir', '30 Hari Terakhir', 'Semester Ini'],
      Icon: IconAnCalendar,
    },
    {
      label: 'Mata Pelajaran',
      value: subjectFilter,
      onChange: setSubjectFilter,
      options: ['Semua Mata Pelajaran', 'Informatika', 'IPA', 'IPS', 'Bahasa Indonesia', 'Matematika'],
      Icon: IconTplLanguage,
    },
    {
      label: 'Kelas',
      value: classFilter,
      onChange: setClassFilter,
      options: ['Semua Kelas', ...classes.map((c) => c.name)],
      Icon: IconAnUsers,
    },
  ]

  const kpiCards = [
    {
      title: 'Total Aktivitas',
      value: '12',
      delta: '33%',
      deltaUp: true,
      cardBg: 'bg-[#eff3ff]',
      waveColor: 'text-[#b5c8ff]/55',
      iconColor: 'text-[#2563ff]',
      valueClass: 'text-[28px]',
      Icon: IconAnKpiClipboard,
    },
    {
      title: 'Rata-rata Skor',
      value: '86%',
      delta: '12%',
      deltaUp: true,
      cardBg: 'bg-[#ecf9f3]',
      waveColor: 'text-[#afe6cd]/55',
      iconColor: 'text-[#1f9d57]',
      valueClass: 'text-[28px]',
      Icon: IconAnKpiCheckCircle,
    },
    {
      title: 'Waktu Rata-rata',
      value: '8 menit',
      delta: '18%',
      deltaUp: false,
      cardBg: 'bg-[#f3eeff]',
      waveColor: 'text-[#d6bfff]/55',
      iconColor: 'text-[#7c5cfc]',
      valueClass: 'text-[24px]',
      Icon: IconEditorClock,
    },
    {
      title: 'Tingkat Penyelesaian',
      value: '100%',
      delta: '5%',
      deltaUp: true,
      cardBg: 'bg-[#fff7e6]',
      waveColor: 'text-[#ffda99]/60',
      iconColor: 'text-[#e8a100]',
      valueClass: 'text-[28px]',
      Icon: IconAnKpiStar,
    },
  ]

  return (
    <TeacherLayout breadcrumb="Ruang guru  /  Hasil & Analitik">
      <div className="mx-auto max-w-[1220px] space-y-5 pt-1">
          {/* Heading */}
          <div className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-[#eaf0ff] text-[#2563ff]">
              <IconAnTitleChart className="size-7" />
            </span>
            <h1 className="font-display text-[26px] font-bold leading-tight text-[#172977] sm:text-[30px]">
              Hasil &amp; Analitik
            </h1>
          </div>

          {/* Filter Bar */}
          <div className="flex flex-col gap-4 rounded-[14px] bg-white p-4 shadow-[0_4px_14px_rgba(23,41,119,0.05)] sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-5 sm:py-3.5">
            <div className="grid w-full grid-cols-1 gap-3.5 sm:flex-1 sm:grid-cols-3 sm:gap-4">
              {filterSelects.map(({ label, value, onChange, options, Icon }) => (
                <label key={label} className="relative flex min-w-0 items-center gap-3 pr-1">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#f2f7ff] text-[#2563ff]">
                    <Icon className="size-5" />
                  </span>
                  <span className="relative min-w-0 flex-1">
                    <span className="block font-display text-[10px] font-medium text-[#697693]">
                      {label}
                    </span>
                    <select
                      value={value}
                      onChange={(e) => onChange(e.target.value)}
                      className="w-full appearance-none bg-transparent pr-5 font-display text-[13px] font-bold text-[#172977] focus:outline-none"
                    >
                      {options.map((opt) => (
                        <option key={opt}>{opt}</option>
                      ))}
                    </select>
                    <IconChevronSmall className="pointer-events-none absolute bottom-0.5 right-0 size-4 text-[#172977]" />
                  </span>
                </label>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setExportOpen(true)}
              className="inline-flex h-[40px] w-full shrink-0 items-center justify-center gap-2 rounded-[10px] bg-[#2563ff] px-5 font-display text-[13px] font-bold text-white shadow-sm transition-colors hover:bg-[#1d54dc] sm:w-auto"
            >
              <IconAnDownload className="size-4" />
              <span>Ekspor Laporan</span>
            </button>
          </div>

          {/* 4 Pastel KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {kpiCards.map((kpi) => {
              const KpiIcon = kpi.Icon
              return (
                <div
                  key={kpi.title}
                  className={`relative overflow-hidden rounded-[20px] p-4 shadow-[0_6px_14px_rgba(23,41,119,0.05)] ${kpi.cardBg}`}
                >
                  <IconAnCardWave
                    className={`pointer-events-none absolute -bottom-2 -right-2 h-[56px] w-[124px] ${kpi.waveColor}`}
                  />
                  <div className="relative z-10 flex items-center gap-3.5">
                    <span
                      className={`flex size-11 shrink-0 items-center justify-center rounded-full bg-white ${kpi.iconColor}`}
                    >
                      <KpiIcon className="size-[22px]" />
                    </span>
                    <div>
                      <p className="font-display text-[12px] font-bold text-[#64718f]">{kpi.title}</p>
                      <div className="flex items-baseline gap-2">
                        <span className={`font-display font-bold text-[#172977] ${kpi.valueClass}`}>
                          {kpi.value}
                        </span>
                        <span
                          className={`inline-flex items-center gap-0.5 font-display text-[12px] font-bold ${
                            kpi.deltaUp ? 'text-[#1f9d57]' : 'text-[#e5534b]'
                          }`}
                        >
                          {kpi.deltaUp ? (
                            <IconAnDeltaUp className="size-3.5" />
                          ) : (
                            <IconAnDeltaDown className="size-3.5" />
                          )}
                          {kpi.delta}
                        </span>
                      </div>
                      <p className="font-display text-[11px] font-medium text-[#697693]">
                        dibanding periode sebelumnya
                      </p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Middle Charts Row */}
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            {/* Trend Line Chart */}
            <section className="relative overflow-hidden rounded-[20px] bg-white p-5 shadow-[0_6px_18px_rgba(23,41,119,0.06)]">
              <IconAnCardWave className="pointer-events-none absolute bottom-0 right-0 h-[92px] w-[210px] text-[#e7eeff]/75" />

              <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-[17px] font-bold text-[#172977]">
                    Perkembangan Nilai
                  </h2>
                  <p className="font-display text-[12px] font-semibold text-[#697693]">
                    {chartMetric === 'score'
                      ? `Rata-rata skor dalam ${period.toLowerCase()}`
                      : `Tingkat penyelesaian dalam ${period.toLowerCase()}`}
                  </p>
                </div>

                <label className="relative inline-flex items-center">
                  <select
                    aria-label="Metrik perkembangan"
                    value={chartMetric}
                    onChange={(e) => setChartMetric(e.target.value as 'score' | 'completion')}
                    className="h-[34px] appearance-none rounded-[16px] border border-[#dfe7f5] bg-[#f8fbff] pl-3.5 pr-8 font-display text-[11.5px] font-bold text-[#4e5d78] focus:border-[#2563ff] focus:outline-none"
                  >
                    <option value="score">Rata-rata Skor</option>
                    <option value="completion">Penyelesaian</option>
                  </select>
                  <IconChevronSmall className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-[#4e5d78]" />
                </label>
              </div>

            <div className="mt-4 flex gap-3">
              <div className="flex flex-col justify-between pb-6 font-display text-[11px] font-bold text-[#71809c]">
                <span>100%</span>
                <span>75%</span>
                <span>50%</span>
                <span>25%</span>
                <span>0%</span>
              </div>

              <div className="min-w-0 flex-1">
                <svg key={chartMetric} viewBox="0 0 620 172" className="h-[172px] w-full">
                  <defs>
                    <linearGradient id="scoreAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#2563ff" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="#2563ff" stopOpacity="0.01" />
                    </linearGradient>
                  </defs>
                  {[16, 52, 88, 124, 160].map((yPos) => (
                    <line
                      key={yPos}
                      x1="0"
                      y1={yPos}
                      x2="620"
                      y2={yPos}
                      stroke="#edf2fb"
                      strokeWidth="1"
                    />
                  ))}
                  <path d={areaPath} fill="url(#scoreAreaGrad)" className="animate-chart-area" />
                  <path
                    d={linePath}
                    fill="none"
                    stroke="#2563ff"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="animate-chart-line"
                  />
                  {points.map((pt, idx) => (
                    <g
                      key={pt.label}
                      className="animate-chart-dot"
                      style={{ animationDelay: `${0.14 + idx * 0.09}s` }}
                    >
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r="5.5"
                        fill="#ffffff"
                        stroke="#2563ff"
                        strokeWidth="3"
                      />
                    </g>
                  ))}
                </svg>

                <div className="mt-1 flex justify-between px-2 font-display text-[11px] font-bold text-[#71809c]">
                  {points.map((pt) => (
                    <span key={pt.label}>{pt.label}</span>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Subject Donut Card */}
          <section className="relative overflow-hidden rounded-[20px] bg-white p-5 shadow-[0_6px_18px_rgba(23,41,119,0.06)]">
            <IconAnCardWave className="pointer-events-none absolute bottom-0 right-0 h-[92px] w-[195px] text-[#e7eeff]/75" />

            <div className="relative z-10">
              <h2 className="font-display text-[17px] font-bold text-[#172977]">
                Performa per Mata Pelajaran
              </h2>
              <p className="font-display text-[12px] font-semibold text-[#697693]">
                Rata-rata skor berdasarkan mata pelajaran
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-6">
                <div className="relative flex size-[154px] shrink-0 items-center justify-center">
                  <svg viewBox="0 0 154 154" className="animate-chart-donut size-full -rotate-90">
                    {donutSegments.map((seg) => (
                      <circle
                        key={seg.subject}
                        cx="77"
                        cy="77"
                        r={radius}
                        fill="none"
                        stroke={seg.color}
                        strokeWidth="19"
                        strokeDasharray={`${seg.dash} ${circumference}`}
                        strokeDashoffset={-seg.offset}
                        strokeLinecap="butt"
                      />
                    ))}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-display text-[26px] font-bold leading-none text-[#172977]">
                      86%
                    </span>
                    <span className="mt-1 font-display text-[11px] font-medium text-[#697693]">
                      Rata-rata
                    </span>
                  </div>
                </div>

                <ul className="min-w-[160px] flex-1 space-y-2.5">
                  {MOCK_SUBJECT_PERFORMANCE.map((row) => (
                    <li key={row.subject} className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 font-display text-[12px] font-bold text-[#5b6b84]">
                        <span
                          className="size-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: row.color }}
                        />
                        {row.subject}
                      </span>
                      <span className="font-display text-[12px] font-bold text-[#172977]">
                        {row.percent}%
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </div>

        {/* Bottom Row: Recent Activities Table + Top 3 Subject */}
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          {/* Recent Activities */}
          <section className="relative overflow-hidden rounded-[20px] bg-white p-5 shadow-[0_6px_18px_rgba(23,41,119,0.06)]">
            <IconAnCardWave className="pointer-events-none absolute bottom-0 right-0 h-[96px] w-[220px] text-[#e7eeff]/75" />

            <div className="relative z-10">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-[17px] font-bold text-[#172977]">
                    Aktivitas Terbaru
                  </h2>
                  <p className="font-display text-[12px] font-medium text-[#697693]">
                    Daftar aktivitas yang sudah kamu selesaikan
                  </p>
                </div>
                <Link
                  to="/teacher/class-quizzes"
                  className="inline-flex items-center gap-1.5 font-display text-[12px] font-bold text-[#2563ff] hover:underline"
                >
                  <span>Lihat Semua</span>
                  <IconArrowRightNarrow className="size-3.5" />
                </Link>
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[560px] border-collapse">
                  <thead>
                    <tr className="border-b border-[#e7eef8] text-left font-display text-[11px] font-bold text-[#697693]">
                      <th className="pb-2 pl-2.5">Tanggal</th>
                      <th className="pb-2">Nama Aktivitas</th>
                      <th className="pb-2">Mata Pelajaran</th>
                      <th className="pb-2">Skor</th>
                      <th className="pb-2 pr-2.5 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f3f6fc]">
                    {filteredActivities.map((act, idx) => {
                      const actStyle = ACTIVITY_ICON_STYLE[act.subject] ?? ACTIVITY_ICON_STYLE.Matematika!
                      const ActIcon = actStyle.Icon
                      return (
                        <tr
                          key={act.id}
                          className={idx % 2 === 0 ? 'bg-[#f7f8fd]' : 'bg-white'}
                        >
                          <td className="rounded-l-[10px] py-2.5 pl-2.5 font-display text-[12px] font-bold text-[#5b6b84]">
                            {act.date}
                          </td>
                          <td className="py-2.5 font-display text-[13px] font-bold text-[#172977]">
                            <span className="flex items-center gap-2.5">
                              <span
                                className={`flex size-[30px] shrink-0 items-center justify-center rounded-[9px] ${actStyle.boxClass}`}
                              >
                                <ActIcon className="size-4" />
                              </span>
                              <span className="truncate">{act.title}</span>
                            </span>
                          </td>
                          <td className="py-2.5 font-display text-[12px] font-medium text-[#5b6b84]">
                            {act.subject}
                          </td>
                          <td className="py-2.5 font-display text-[13px] font-bold text-[#172977]">
                            {act.score}%
                          </td>
                          <td className="rounded-r-[10px] py-2.5 pr-2.5 text-right">
                            <span className="inline-flex items-center gap-2">
                              <span className="inline-flex rounded-full bg-[#e5f8ec] px-3 py-1 font-display text-[11px] font-bold text-[#1f9d57]">
                                {act.status}
                              </span>
                              <ChevronRight className="size-3.5 text-[#9aa8c4]" />
                            </span>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* Top 3 Mata Pelajaran */}
          <section className="relative overflow-hidden rounded-[20px] bg-white p-5 shadow-[0_6px_18px_rgba(23,41,119,0.06)]">
            <IconAnCardWave className="pointer-events-none absolute bottom-0 right-0 h-[82px] w-[190px] text-[#e7eeff]/75" />

            <div className="relative z-10">
              <div className="flex items-center gap-2.5">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#eef3ff] text-[#2563ff]">
                  <IconAnTop3Chart className="size-3.5" />
                </span>
                <h2 className="font-display text-[17px] font-bold text-[#172977]">
                  Top 3 Mata Pelajaran
                </h2>
              </div>
              <p className="mt-1 font-display text-[11.5px] font-medium text-[#697693]">
                Berdasarkan rata-rata skor tertinggi
              </p>

              <div className="mt-5 space-y-4">
                {[
                  { rank: 1, name: 'Matematika', score: 92, badge: '#ffc53d', bar: '#2b7fff' },
                  { rank: 2, name: 'IPA', score: 88, badge: '#b9c9de', bar: '#2ec4b6' },
                  { rank: 3, name: 'Bahasa Indonesia', score: 84, badge: '#c39bdb', bar: '#8b5cf6' },
                ].map((item) => (
                  <div key={item.rank} className="flex items-center gap-3">
                    <span
                      className="flex size-[30px] shrink-0 items-center justify-center rounded-full font-display text-[13px] font-bold text-[#172977]"
                      style={{ backgroundColor: item.badge }}
                    >
                      {item.rank}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-display text-[13px] font-bold text-[#172977]">
                          {item.name}
                        </span>
                        <span className="font-display text-[13px] font-bold text-[#172977]">
                          {item.score}%
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#eef3fa]">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${item.score}%`, backgroundColor: item.bar }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>

      <AnalyticsExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        onExportComplete={showToast}
        payload={{
          period,
          subjectFilter,
          classFilter,
          teacherName: user?.name || 'Andi Pratama',
          kpis: kpiCards.map((k) => ({
            title: k.title,
            value: k.value,
            delta: k.delta,
            deltaUp: k.deltaUp,
          })),
          subjectPerformance: MOCK_SUBJECT_PERFORMANCE,
          activities: filteredActivities,
        }}
      />
    </TeacherLayout>
  )
}
