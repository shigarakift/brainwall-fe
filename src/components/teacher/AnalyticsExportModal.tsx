import { useEffect, useRef, useState } from 'react'
import { Icon } from '@iconify/react'
import logoBrainwallSvg from '@/components/brand/logo-brainwall.svg'
import {
  buildReportFilename,
  runAnalyticsExport,
  type AnalyticsExportPayload,
  type ExportFormat,
  type ExportSections,
} from '@/utils/exportAnalyticsReport'

interface AnalyticsExportModalProps {
  open: boolean
  onClose: () => void
  payload: Omit<AnalyticsExportPayload, 'sections' | 'exportedAt'>
  onExportComplete: (message: string) => void
}

const FORMAT_OPTIONS: Array<{
  id: ExportFormat
  title: string
  ext: string
  desc: string
  icon: string
  iconBg: string
  iconColor: string
  badge?: string
}> = [
  {
    id: 'pdf',
    title: 'PDF Laporan Visual',
    ext: '.pdf',
    desc: 'Layout resmi Brainwall siap cetak & simpan PDF dengan grafik berwarna.',
    icon: 'lucide:file-text',
    iconBg: 'bg-[#eef3ff]',
    iconColor: 'text-[#246bfd]',
    badge: 'Direkomendasikan',
  },
  {
    id: 'excel',
    title: 'Microsoft Excel',
    ext: '.xls',
    desc: 'Tabel rapi berdesain Brainwall untuk dibuka di Excel atau Spreadsheet.',
    icon: 'lucide:file-spreadsheet',
    iconBg: 'bg-[#e8f8ef]',
    iconColor: 'text-[#1f9d57]',
  },
  {
    id: 'csv',
    title: 'Data Mentah CSV',
    ext: '.csv',
    desc: 'Format tabel ringan UTF-8 untuk pengolahan data lanjutan.',
    icon: 'lucide:table-2',
    iconBg: 'bg-[#f3eeff]',
    iconColor: 'text-[#7c5cfc]',
  },
]

const KPI_PREVIEW_STYLES = [
  { bg: 'bg-[#eff3ff]', border: 'border-[#dbe6ff]' },
  { bg: 'bg-[#ecf9f3]', border: 'border-[#c9eedc]' },
  { bg: 'bg-[#f3eeff]', border: 'border-[#dfd4ff]' },
  { bg: 'bg-[#fff7e6]', border: 'border-[#ffe5ad]' },
]

export function AnalyticsExportModal({
  open,
  onClose,
  payload,
  onExportComplete,
}: AnalyticsExportModalProps) {
  const [step, setStep] = useState<'choose' | 'done'>('choose')
  const [format, setFormat] = useState<ExportFormat>('pdf')
  const [sections, setSections] = useState<ExportSections>({
    kpi: true,
    performance: true,
    activities: true,
  })
  const [isExporting, setIsExporting] = useState(false)
  const [exportedAt, setExportedAt] = useState('')
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    if (open) {
      setStep('choose')
      setIsExporting(false)
    }
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [open])

  if (!open) return null

  const toggleSection = (key: keyof ExportSections) => {
    setSections((prev) => {
      const next = { ...prev, [key]: !prev[key] }
      if (!next.kpi && !next.performance && !next.activities) {
        onExportComplete('Pilih minimal satu bagian laporan untuk diekspor.')
        return prev
      }
      return next
    })
  }

  const fullPayload: AnalyticsExportPayload = {
    ...payload,
    exportedAt:
      exportedAt ||
      new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
    sections,
  }

  const filename = buildReportFilename(fullPayload, format)
  const selectedFormatMeta = FORMAT_OPTIONS.find((f) => f.id === format) ?? FORMAT_OPTIONS[0]!

  const handleConfirmExport = () => {
    const timestamp = new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
    setExportedAt(timestamp)
    setIsExporting(true)

    timerRef.current = window.setTimeout(() => {
      const exportPayload: AnalyticsExportPayload = {
        ...payload,
        exportedAt: timestamp,
        sections,
      }
      const ok = runAnalyticsExport(exportPayload, format)
      setIsExporting(false)
      setStep('done')

      if (format === 'pdf' && !ok) {
        onExportComplete('Pratinjau laporan siap. Izinkan pop-up jika ingin langsung mencetak PDF.')
      } else {
        onExportComplete(`Laporan ${selectedFormatMeta.ext.toUpperCase()} berhasil diekspor!`)
      }
    }, 450)
  }

  const handleReExport = () => {
    const ok = runAnalyticsExport(fullPayload, format)
    if (format === 'pdf' && !ok) {
      onExportComplete('Izinkan pop-up browser untuk membuka halaman cetak PDF.')
      return
    }
    onExportComplete(`Mengunduh ulang ${filename}.`)
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f1f4d]/40 p-3 font-display backdrop-blur-[2px] sm:p-5"
      onClick={onClose}
    >
      <div
        className={`animate-auth-panel relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-[22px] border border-[#dce6fb] bg-white shadow-[0_24px_60px_rgba(16,38,120,0.22)] transition-all duration-300 ${
          step === 'done' ? 'max-w-[820px]' : 'max-w-[600px]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="relative overflow-hidden border-b border-[#e8eefb] bg-gradient-to-r from-[#eef4ff] via-[#f6f9ff] to-[#edf4ff] px-6 py-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <span
                className={`flex size-11 shrink-0 items-center justify-center rounded-[14px] shadow-sm ${
                  step === 'done'
                    ? 'bg-[#e5f8ec] text-[#1f9d57]'
                    : 'bg-[#246bfd] text-white'
                }`}
              >
                <Icon
                  icon={step === 'done' ? 'lucide:check-circle-2' : 'lucide:file-down'}
                  className="size-5"
                />
              </span>
              <div>
                <h2
                  id="export-modal-title"
                  className="font-display text-[19px] font-bold leading-tight text-[#172977] sm:text-[21px]"
                >
                  {step === 'done' ? 'Laporan Berhasil Diekspor!' : 'Ekspor Laporan Analitik'}
                </h2>
                <p className="mt-0.5 font-display text-[12.5px] font-semibold text-[#5f7094]">
                  {step === 'done'
                    ? `${filename} • Desain resmi Brainwall siap digunakan`
                    : 'Pilih format file dan bagian laporan yang ingin kamu unduh.'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup modal ekspor"
              className="rounded-lg p-1.5 text-[#6c7fa3] transition-colors hover:bg-white hover:text-[#172977]"
            >
              <Icon icon="lucide:x" className="size-5" />
            </button>
          </div>

          {/* Active Filters */}
          <div className="mt-4 flex flex-wrap gap-2.5">
            <span className="inline-flex items-center gap-2 rounded-[12px] border-2 border-[#c2d7ff] bg-white px-4 py-2 font-display text-[13px] font-bold text-[#172977] shadow-[0_2px_8px_rgba(36,107,253,0.06)]">
              <Icon icon="lucide:calendar" className="size-4 text-[#246bfd]" />
              {payload.period}
            </span>
            <span className="inline-flex items-center gap-2 rounded-[12px] border-2 border-[#c2d7ff] bg-white px-4 py-2 font-display text-[13px] font-bold text-[#172977] shadow-[0_2px_8px_rgba(36,107,253,0.06)]">
              <Icon icon="lucide:book-open" className="size-4 text-[#246bfd]" />
              {payload.subjectFilter}
            </span>
            <span className="inline-flex items-center gap-2 rounded-[12px] border-2 border-[#c2d7ff] bg-white px-4 py-2 font-display text-[13px] font-bold text-[#172977] shadow-[0_2px_8px_rgba(36,107,253,0.06)]">
              <Icon icon="lucide:users" className="size-4 text-[#246bfd]" />
              {payload.classFilter}
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === 'choose' ? (
            <div className="space-y-5">
              {/* Format Options */}
              <div>
                <p className="mb-2.5 font-display text-[13px] font-bold text-[#172977]">
                  Pilih Format File
                </p>
                <div className="space-y-2.5">
                  {FORMAT_OPTIONS.map((opt) => {
                    const active = format === opt.id
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setFormat(opt.id)}
                        className={`flex w-full items-center gap-3.5 rounded-[14px] border p-3.5 text-left transition-all duration-200 ${
                          active
                            ? 'border-[#246bfd] bg-[#f4f8ff] shadow-[0_4px_14px_rgba(36,107,253,0.10)]'
                            : 'border-[#e4ecfa] bg-white hover:border-[#bdd2f8] hover:bg-[#fafcff]'
                        }`}
                      >
                        <span
                          className={`flex size-11 shrink-0 items-center justify-center rounded-[12px] ${opt.iconBg} ${opt.iconColor}`}
                        >
                          <Icon icon={opt.icon} className="size-5" />
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-display text-[14.5px] font-bold text-[#172977]">
                              {opt.title}
                            </span>
                            <span className="rounded-md bg-[#edf2fc] px-2 py-0.5 font-display text-[11px] font-bold text-[#3a5799]">
                              {opt.ext}
                            </span>
                            {opt.badge && (
                              <span className="rounded-full bg-[#246bfd] px-2.5 py-0.5 font-display text-[10.5px] font-bold text-white">
                                {opt.badge}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 font-display text-[12px] font-semibold text-[#687898]">
                            {opt.desc}
                          </p>
                        </div>

                        <span
                          className={`flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                            active
                              ? 'border-[#246bfd] bg-[#246bfd] text-white'
                              : 'border-[#cbd8ee] bg-white text-transparent'
                          }`}
                        >
                          <Icon icon="lucide:check" className="size-3 stroke-[3]" />
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Section Toggles */}
              <div>
                <p className="mb-2.5 font-display text-[13px] font-bold text-[#172977]">
                  Konten yang Disertakan
                </p>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { key: 'kpi', label: 'Ringkasan KPI' },
                      { key: 'performance', label: 'Performa Mata Pelajaran' },
                      { key: 'activities', label: 'Tabel Aktivitas Terbaru' },
                    ] as const
                  ).map((item) => {
                    const checked = sections[item.key]
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => toggleSection(item.key)}
                        className={`inline-flex items-center gap-2 rounded-[10px] border px-3.5 py-2 font-display text-[12.5px] font-bold transition-all ${
                          checked
                            ? 'border-[#246bfd] bg-[#edf3ff] text-[#246bfd]'
                            : 'border-[#e2eaf7] bg-white text-[#6d7f9e] hover:border-[#c3d5f3]'
                        }`}
                      >
                        <Icon
                          icon={checked ? 'lucide:check-square' : 'lucide:square'}
                          className="size-4"
                        />
                        <span>{item.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          ) : (
            /* Step 2: Polished Brainwall Export Result Preview */
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[#cdecd9] bg-[#eefaf3] px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <Icon icon={selectedFormatMeta.icon} className="size-5 text-[#1f9d57]" />
                  <div className="font-display text-[12.5px] font-bold text-[#15693b]">
                    File siap dalam format {selectedFormatMeta.title} ({selectedFormatMeta.ext})
                  </div>
                </div>
                <span className="rounded-full bg-white px-2.5 py-0.5 font-display text-[11px] font-bold text-[#1f9d57]">
                  Pratinjau Hasil Ekspor
                </span>
              </div>

              {/* Brainwall Styled Document Preview */}
              <div className="overflow-hidden rounded-[18px] border border-[#dce6fb] bg-white shadow-[0_8px_24px_rgba(23,41,119,0.08)]">
                {/* Report Banner */}
                <div
                  className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 text-white sm:px-6"
                  style={{
                    backgroundImage:
                      'linear-gradient(110deg, #246bfd 0%, #4e89ff 58%, #85b2ff 100%)',
                  }}
                >
                  <div className="flex items-center gap-3.5">
                    <span className="inline-flex items-center rounded-[12px] bg-white px-3 py-1.5 shadow-[0_4px_12px_rgba(10,33,89,0.14)]">
                      <img
                        src={logoBrainwallSvg}
                        alt="Brainwall — Learn • Play • Grow"
                        className="h-[40px] w-auto shrink-0"
                      />
                    </span>
                    <div>
                      <p className="font-display text-[15px] font-bold leading-tight text-white">
                        Laporan Hasil &amp; Analitik
                      </p>
                      <p className="mt-0.5 font-display text-[11.5px] font-semibold text-white/90">
                        Ringkasan Capaian Pembelajaran Siswa
                      </p>
                    </div>
                  </div>
                  <div className="text-left font-display text-[11.5px] font-semibold text-white/95 sm:text-right">
                    <p>Guru: {fullPayload.teacherName}</p>
                    <p>Tanggal Ekspor: {fullPayload.exportedAt}</p>
                  </div>
                </div>

                {/* Report Content */}
                <div className="space-y-4 p-5 sm:p-6">
                  {/* KPI Grid */}
                  {sections.kpi && (
                    <div>
                      <p className="mb-2.5 font-display text-[13px] font-bold text-[#172977]">
                        Ringkasan Performa Utama
                      </p>
                      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                        {fullPayload.kpis.map((kpi, idx) => {
                          const style = KPI_PREVIEW_STYLES[idx % KPI_PREVIEW_STYLES.length]!
                          return (
                            <div
                              key={kpi.title}
                              className={`rounded-[12px] border p-3 ${style.bg} ${style.border}`}
                            >
                              <p className="font-display text-[11px] font-bold text-[#5e6c8e]">
                                {kpi.title}
                              </p>
                              <div className="mt-1 flex items-baseline gap-2">
                                <span className="font-display text-[19px] font-bold text-[#172977]">
                                  {kpi.value}
                                </span>
                                <span
                                  className={`font-display text-[11px] font-bold ${
                                    kpi.deltaUp ? 'text-[#1f9d57]' : 'text-[#e5534b]'
                                  }`}
                                >
                                  {kpi.deltaUp ? '▲' : '▼'} {kpi.delta}
                                </span>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {/* Subject Performance */}
                  {sections.performance && (
                    <div className="rounded-[14px] border border-[#e7eefb] bg-[#fbfdff] p-4">
                      <div className="mb-3 flex items-center justify-between">
                        <p className="font-display text-[13px] font-bold text-[#172977]">
                          Performa per Mata Pelajaran
                        </p>
                        <span className="rounded-full bg-[#edf3ff] px-2.5 py-0.5 font-display text-[11px] font-bold text-[#246bfd]">
                          Rata-rata 86%
                        </span>
                      </div>
                      <div className="space-y-2.5">
                        {fullPayload.subjectPerformance.map((item) => (
                          <div key={item.subject}>
                            <div className="mb-1 flex items-center justify-between font-display text-[12px] font-bold text-[#172977]">
                              <span className="inline-flex items-center gap-2">
                                <span
                                  className="size-2 rounded-full"
                                  style={{ backgroundColor: item.color }}
                                />
                                {item.subject}
                              </span>
                              <span>{item.percent}%</span>
                            </div>
                            <div className="h-2 overflow-hidden rounded-full bg-[#eaf0fb]">
                              <div
                                className="h-full rounded-full"
                                style={{
                                  width: `${item.percent}%`,
                                  backgroundColor: item.color,
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Activities Table */}
                  {sections.activities && (
                    <div className="overflow-hidden rounded-[14px] border border-[#e7eefb]">
                      <div className="border-b border-[#e7eefb] bg-[#f8fbff] px-4 py-2.5">
                        <p className="font-display text-[13px] font-bold text-[#172977]">
                          Aktivitas Terbaru ({fullPayload.activities.length} aktivitas)
                        </p>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-left font-display text-[12px]">
                          <thead>
                            <tr className="border-b border-[#edf2fb] text-[#697693]">
                              <th className="px-4 py-2 font-bold">Tanggal</th>
                              <th className="px-4 py-2 font-bold">Aktivitas</th>
                              <th className="px-4 py-2 font-bold">Mapel</th>
                              <th className="px-4 py-2 font-bold">Skor</th>
                              <th className="px-4 py-2 text-right font-bold">Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {fullPayload.activities.map((act) => (
                              <tr
                                key={act.id}
                                className="border-b border-[#f3f6fc] last:border-b-0"
                              >
                                <td className="px-4 py-2.5 font-semibold text-[#5b6b8e]">
                                  {act.date}
                                </td>
                                <td className="px-4 py-2.5 font-bold text-[#172977]">
                                  {act.title}
                                </td>
                                <td className="px-4 py-2.5 font-semibold text-[#5b6b8e]">
                                  {act.subject}
                                </td>
                                <td className="px-4 py-2.5 font-bold text-[#172977]">
                                  {act.score}%
                                </td>
                                <td className="px-4 py-2.5 text-right">
                                  <span className="inline-flex rounded-full bg-[#e5f8ec] px-2.5 py-0.5 font-display text-[11px] font-bold text-[#1f9d57]">
                                    {act.status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>

                {/* Report Footer */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e8eefb] bg-[#f8fbff] px-5 py-2.5 font-display text-[11px] font-semibold text-[#697693] sm:px-6">
                  <span>Brainwall • Learn • Play • Grow</span>
                  <span>Dokumen Laporan Analitik</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e8eefb] bg-[#fafcff] px-6 py-4">
          {step === 'choose' ? (
            <>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-[42px] items-center justify-center rounded-[10px] border border-[#dbe5f4] bg-white px-5 font-display text-[13.5px] font-bold text-[#526580] transition-colors hover:bg-[#f2f6ff]"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isExporting}
                onClick={handleConfirmExport}
                className="inline-flex h-[42px] items-center justify-center gap-2 rounded-[10px] bg-[#246bfd] px-6 font-display text-[13.5px] font-bold text-white shadow-[0_6px_16px_rgba(36,107,253,0.22)] transition-all hover:bg-[#1956db] disabled:opacity-75"
              >
                {isExporting ? (
                  <>
                    <Icon icon="lucide:loader-2" className="size-4 animate-spin" />
                    <span>Menyiapkan Laporan...</span>
                  </>
                ) : (
                  <>
                    <Icon icon="lucide:download" className="size-4" />
                    <span>Ekspor {selectedFormatMeta.ext.toUpperCase()}</span>
                  </>
                )}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setStep('choose')}
                className="inline-flex h-[42px] items-center gap-2 rounded-[10px] border border-[#dbe5f4] bg-white px-4 font-display text-[13px] font-bold text-[#395085] transition-colors hover:bg-[#f2f6ff]"
              >
                <Icon icon="lucide:arrow-left" className="size-4" />
                <span>Pilih Format Lain</span>
              </button>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleReExport}
                  className="inline-flex h-[42px] items-center gap-2 rounded-[10px] border border-[#c9d9f8] bg-[#edf3ff] px-4 font-display text-[13px] font-bold text-[#246bfd] transition-colors hover:bg-[#e1ecff]"
                >
                  <Icon
                    icon={format === 'pdf' ? 'lucide:printer' : 'lucide:download'}
                    className="size-4"
                  />
                  <span>{format === 'pdf' ? 'Cetak / Simpan PDF' : 'Unduh Lagi'}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-[42px] items-center justify-center rounded-[10px] bg-[#246bfd] px-5 font-display text-[13.5px] font-bold text-white shadow-sm transition-colors hover:bg-[#1956db]"
                >
                  Selesai
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
