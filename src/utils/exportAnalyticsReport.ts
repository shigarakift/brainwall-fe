import logoBrainwallRaw from '@/components/brand/logo-brainwall.svg?raw'
import type { AnalyticsActivityRow } from '@/data/mockPart3'

export type ExportFormat = 'pdf' | 'excel' | 'csv'

export interface ExportSections {
  kpi: boolean
  performance: boolean
  activities: boolean
}

export interface AnalyticsExportPayload {
  period: string
  subjectFilter: string
  classFilter: string
  teacherName: string
  exportedAt: string
  kpis: Array<{
    title: string
    value: string
    delta: string
    deltaUp: boolean
  }>
  subjectPerformance: Array<{
    subject: string
    percent: number
    color: string
  }>
  activities: AnalyticsActivityRow[]
  sections: ExportSections
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function buildReportFilename(payload: AnalyticsExportPayload, format: ExportFormat): string {
  const ext = format === 'pdf' ? 'pdf' : format === 'excel' ? 'xls' : 'csv'
  const periodSlug = slugify(payload.period) || 'laporan'
  return `laporan-analitik-brainwall-${periodSlug}.${ext}`
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function escapeCsvCell(value: string | number): string {
  const str = String(value)
  if (/[",\n\r;]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

function triggerFileDownload(content: string, mimeType: string, filename: string) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const KPI_PRINT_PALETTES = [
  { bg: '#eff3ff', accent: '#2563ff', border: '#dbe6ff' },
  { bg: '#ecf9f3', accent: '#1f9d57', border: '#c9eedc' },
  { bg: '#f3eeff', accent: '#7c5cfc', border: '#dfd4ff' },
  { bg: '#fff7e6', accent: '#e8a100', border: '#ffe5ad' },
]

function buildPrintableHtml(payload: AnalyticsExportPayload): string {
  const kpiHtml = payload.sections.kpi
    ? `
      <section class="section">
        <h2 class="section-title">Ringkasan Performa Utama</h2>
        <div class="kpi-grid">
          ${payload.kpis
            .map((kpi, idx) => {
              const palette = KPI_PRINT_PALETTES[idx % KPI_PRINT_PALETTES.length]!
              return `
                <div class="kpi-card" style="background:${palette.bg};border:1px solid ${palette.border};">
                  <div class="kpi-label">${escapeHtml(kpi.title)}</div>
                  <div class="kpi-row">
                    <span class="kpi-value">${escapeHtml(kpi.value)}</span>
                    <span class="kpi-delta" style="color:${kpi.deltaUp ? '#1f9d57' : '#e5534b'};">
                      ${kpi.deltaUp ? '▲' : '▼'} ${escapeHtml(kpi.delta)}
                    </span>
                  </div>
                  <div class="kpi-sub">dibanding periode sebelumnya</div>
                </div>
              `
            })
            .join('')}
        </div>
      </section>
    `
    : ''

  const performanceHtml = payload.sections.performance
    ? `
      <section class="section card">
        <div class="card-head">
          <div>
            <h2 class="section-title" style="margin-bottom:2px;">Performa per Mata Pelajaran</h2>
            <p class="section-sub">Rata-rata skor berdasarkan mata pelajaran</p>
          </div>
          <div class="avg-pill">Rata-rata 86%</div>
        </div>
        <div class="perf-list">
          ${payload.subjectPerformance
            .map(
              (item) => `
              <div class="perf-item">
                <div class="perf-top">
                  <span class="perf-name">
                    <span class="dot" style="background:${item.color};"></span>
                    ${escapeHtml(item.subject)}
                  </span>
                  <span class="perf-val">${item.percent}%</span>
                </div>
                <div class="bar-track">
                  <div class="bar-fill" style="width:${item.percent}%;background:${item.color};"></div>
                </div>
              </div>
            `,
            )
            .join('')}
        </div>
      </section>
    `
    : ''

  const activitiesHtml = payload.sections.activities
    ? `
      <section class="section card">
        <h2 class="section-title" style="margin-bottom:2px;">Aktivitas Terbaru</h2>
        <p class="section-sub">Daftar aktivitas pembelajaran pada filter terpilih</p>
        <table>
          <thead>
            <tr>
              <th>Tanggal</th>
              <th>Nama Aktivitas</th>
              <th>Mata Pelajaran</th>
              <th>Skor</th>
              <th style="text-align:right;">Status</th>
            </tr>
          </thead>
          <tbody>
            ${payload.activities
              .map(
                (act) => `
                <tr>
                  <td>${escapeHtml(act.date)}</td>
                  <td style="font-weight:700;color:#172977;">${escapeHtml(act.title)}</td>
                  <td>${escapeHtml(act.subject)}</td>
                  <td style="font-weight:700;color:#172977;">${act.score}%</td>
                  <td style="text-align:right;"><span class="status-pill">${escapeHtml(act.status)}</span></td>
                </tr>
              `,
              )
              .join('')}
          </tbody>
        </table>
      </section>
    `
    : ''

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>Laporan Hasil &amp; Analitik - Brainwall</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Quicksand:wght@500;600;700&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; font-family: 'Quicksand', system-ui, -apple-system, sans-serif; }
    body {
      margin: 0;
      padding: 28px;
      background: #f5f8ff;
      color: #172977;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .sheet {
      max-width: 860px;
      margin: 0 auto;
      background: #ffffff;
      border-radius: 20px;
      overflow: hidden;
      border: 1px solid #dfe8fa;
      box-shadow: 0 12px 32px rgba(23, 41, 119, 0.08);
    }
    .hero {
      background: linear-gradient(110deg, #246bfd 0%, #4e89ff 58%, #85b2ff 100%);
      color: #ffffff;
      padding: 26px 30px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 20px;
    }
    .brand { display: flex; align-items: center; gap: 14px; }
    .brand-badge {
      background: #ffffff;
      border-radius: 12px;
      padding: 6px 12px;
      display: inline-flex;
      align-items: center;
      box-shadow: 0 4px 12px rgba(10, 33, 89, 0.14);
    }
    .brand-badge svg { height: 40px; width: auto; display: block; flex-shrink: 0; }
    .report-title { font-size: 16px; font-weight: 700; line-height: 1.25; }
    .brand-tag { font-size: 11.5px; font-weight: 600; opacity: 0.92; margin-top: 2px; }
    .hero-meta { text-align: right; font-size: 12px; font-weight: 600; line-height: 1.55; }
    .body { padding: 24px 30px 28px; }
    .filter-row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 20px;
    }
    .chip {
      background: #edf3ff;
      border: 2px solid #c2d7ff;
      color: #172977;
      border-radius: 12px;
      padding: 7px 14px;
      font-size: 12.5px;
      font-weight: 700;
    }
    .section { margin-bottom: 20px; }
    .section-title { font-size: 16px; font-weight: 700; margin: 0 0 12px; color: #172977; }
    .section-sub { font-size: 12px; font-weight: 600; color: #697693; margin: 0 0 14px; }
    .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
    .kpi-card { border-radius: 14px; padding: 14px; }
    .kpi-label { font-size: 11px; font-weight: 700; color: #5b698a; }
    .kpi-row { display: flex; align-items: baseline; gap: 8px; margin: 6px 0 4px; }
    .kpi-value { font-size: 22px; font-weight: 700; color: #172977; }
    .kpi-delta { font-size: 11px; font-weight: 700; }
    .kpi-sub { font-size: 10px; font-weight: 600; color: #697693; }
    .card {
      border: 1px solid #e6ecf8;
      border-radius: 16px;
      padding: 18px 20px;
      background: #ffffff;
    }
    .card-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
    .avg-pill {
      background: #edf3ff;
      color: #246bfd;
      font-size: 12px;
      font-weight: 700;
      padding: 5px 12px;
      border-radius: 999px;
    }
    .perf-list { display: grid; gap: 10px; }
    .perf-top { display: flex; justify-content: space-between; font-size: 12.5px; font-weight: 700; margin-bottom: 5px; }
    .perf-name { display: inline-flex; align-items: center; gap: 8px; }
    .dot { width: 9px; height: 9px; border-radius: 999px; display: inline-block; }
    .bar-track { height: 8px; border-radius: 999px; background: #edf3fa; overflow: hidden; }
    .bar-fill { height: 100%; border-radius: 999px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th {
      text-align: left;
      padding: 8px 10px;
      color: #697693;
      border-bottom: 1px solid #e6ecf8;
      font-weight: 700;
    }
    td { padding: 10px; border-bottom: 1px solid #f2f5fc; font-weight: 600; color: #4e5e82; }
    tr:last-child td { border-bottom: none; }
    .status-pill {
      display: inline-block;
      background: #e5f8ec;
      color: #1f9d57;
      padding: 3px 10px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
    }
    .footer {
      border-top: 1px solid #e8eefb;
      background: #f8fbff;
      padding: 14px 30px;
      display: flex;
      justify-content: space-between;
      font-size: 11px;
      font-weight: 600;
      color: #697693;
    }
    @media print {
      body { padding: 0; background: #ffffff; }
      .sheet { border: none; box-shadow: none; max-width: none; }
      @page { size: A4; margin: 12mm; }
    }
  </style>
</head>
<body>
  <div class="sheet">
    <header class="hero">
      <div class="brand">
        <div class="brand-badge">
          ${logoBrainwallRaw}
        </div>
        <div>
          <div class="report-title">Laporan Hasil &amp; Analitik</div>
          <div class="brand-tag">Ringkasan Capaian Pembelajaran Siswa</div>
        </div>
      </div>
      <div class="hero-meta">
        <div>Guru: <strong>${escapeHtml(payload.teacherName)}</strong></div>
        <div>Diekspor: ${escapeHtml(payload.exportedAt)}</div>
      </div>
    </header>
    <main class="body">
      <div class="filter-row">
        <span class="chip">Periode: ${escapeHtml(payload.period)}</span>
        <span class="chip">Mapel: ${escapeHtml(payload.subjectFilter)}</span>
        <span class="chip">Kelas: ${escapeHtml(payload.classFilter)}</span>
      </div>
      ${kpiHtml}
      ${performanceHtml}
      ${activitiesHtml}
    </main>
    <footer class="footer">
      <span>Brainwall Platform Pembelajaran Interaktif</span>
      <span>Dokumen Analitik Resmi</span>
    </footer>
  </div>
  <script>
    window.addEventListener('load', function () {
      setTimeout(function () { window.print(); }, 250);
    });
  </script>
</body>
</html>`
}

function buildExcelHtml(payload: AnalyticsExportPayload): string {
  const kpiRows = payload.sections.kpi
    ? `
      <tr><td colspan="5" style="height:10px;"></td></tr>
      <tr><th colspan="5" style="background:#edf3ff;color:#172977;text-align:left;padding:8px;">Ringkasan KPI</th></tr>
      <tr>
        <th style="background:#f5f8ff;">Metrik</th>
        <th style="background:#f5f8ff;">Nilai</th>
        <th style="background:#f5f8ff;">Perubahan</th>
        <th style="background:#f5f8ff;" colspan="2">Keterangan</th>
      </tr>
      ${payload.kpis
        .map(
          (k) => `
          <tr>
            <td>${escapeHtml(k.title)}</td>
            <td style="font-weight:bold;">${escapeHtml(k.value)}</td>
            <td style="color:${k.deltaUp ? '#1f9d57' : '#e5534b'};font-weight:bold;">${k.deltaUp ? '+' : '-'}${escapeHtml(k.delta)}</td>
            <td colspan="2">dibanding periode sebelumnya</td>
          </tr>
        `,
        )
        .join('')}
    `
    : ''

  const perfRows = payload.sections.performance
    ? `
      <tr><td colspan="5" style="height:10px;"></td></tr>
      <tr><th colspan="5" style="background:#edf3ff;color:#172977;text-align:left;padding:8px;">Performa per Mata Pelajaran</th></tr>
      <tr>
        <th style="background:#f5f8ff;" colspan="3">Mata Pelajaran</th>
        <th style="background:#f5f8ff;" colspan="2">Rata-rata Skor</th>
      </tr>
      ${payload.subjectPerformance
        .map(
          (p) => `
          <tr>
            <td colspan="3">${escapeHtml(p.subject)}</td>
            <td colspan="2" style="font-weight:bold;">${p.percent}%</td>
          </tr>
        `,
        )
        .join('')}
    `
    : ''

  const actRows = payload.sections.activities
    ? `
      <tr><td colspan="5" style="height:10px;"></td></tr>
      <tr><th colspan="5" style="background:#edf3ff;color:#172977;text-align:left;padding:8px;">Aktivitas Terbaru</th></tr>
      <tr>
        <th style="background:#f5f8ff;">Tanggal</th>
        <th style="background:#f5f8ff;">Nama Aktivitas</th>
        <th style="background:#f5f8ff;">Mata Pelajaran</th>
        <th style="background:#f5f8ff;">Skor</th>
        <th style="background:#f5f8ff;">Status</th>
      </tr>
      ${payload.activities
        .map(
          (a) => `
          <tr>
            <td>${escapeHtml(a.date)}</td>
            <td style="font-weight:bold;">${escapeHtml(a.title)}</td>
            <td>${escapeHtml(a.subject)}</td>
            <td style="font-weight:bold;">${a.score}%</td>
            <td style="color:#1f9d57;font-weight:bold;">${escapeHtml(a.status)}</td>
          </tr>
        `,
        )
        .join('')}
    `
    : ''

  return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
<head><meta charset="UTF-8" /></head>
<body style="font-family:Quicksand,Arial,sans-serif;color:#172977;">
  <table border="1" cellspacing="0" cellpadding="6" style="border-collapse:collapse;border-color:#d8e3f8;font-family:Quicksand,Arial,sans-serif;">
    <tr>
      <th colspan="5" style="background:#246bfd;color:#ffffff;font-size:16px;padding:12px;text-align:left;">
        Brainwall — Laporan Hasil &amp; Analitik
      </th>
    </tr>
    <tr>
      <td colspan="5" style="background:#f8fbff;">
        Guru: <b>${escapeHtml(payload.teacherName)}</b> | Periode: <b>${escapeHtml(payload.period)}</b> | Mapel: <b>${escapeHtml(payload.subjectFilter)}</b> | Kelas: <b>${escapeHtml(payload.classFilter)}</b> | Diekspor: ${escapeHtml(payload.exportedAt)}
      </td>
    </tr>
    ${kpiRows}
    ${perfRows}
    ${actRows}
  </table>
</body>
</html>`
}

function buildCsvContent(payload: AnalyticsExportPayload): string {
  const lines: string[] = [
    'Brainwall - Laporan Hasil & Analitik',
    `Guru,${escapeCsvCell(payload.teacherName)}`,
    `Periode,${escapeCsvCell(payload.period)}`,
    `Mata Pelajaran,${escapeCsvCell(payload.subjectFilter)}`,
    `Kelas,${escapeCsvCell(payload.classFilter)}`,
    `Diekspor,${escapeCsvCell(payload.exportedAt)}`,
    '',
  ]

  if (payload.sections.kpi) {
    lines.push('RINGKASAN KPI')
    lines.push('Metrik,Nilai,Perubahan')
    payload.kpis.forEach((k) => {
      lines.push(
        `${escapeCsvCell(k.title)},${escapeCsvCell(k.value)},${escapeCsvCell(`${k.deltaUp ? '+' : '-'}${k.delta}`)}`,
      )
    })
    lines.push('')
  }

  if (payload.sections.performance) {
    lines.push('PERFORMA PER MATA PELAJARAN')
    lines.push('Mata Pelajaran,Rata-rata Skor')
    payload.subjectPerformance.forEach((p) => {
      lines.push(`${escapeCsvCell(p.subject)},${escapeCsvCell(`${p.percent}%`)}`)
    })
    lines.push('')
  }

  if (payload.sections.activities) {
    lines.push('AKTIVITAS TERBARU')
    lines.push('Tanggal,Nama Aktivitas,Mata Pelajaran,Skor,Status')
    payload.activities.forEach((a) => {
      lines.push(
        [
          escapeCsvCell(a.date),
          escapeCsvCell(a.title),
          escapeCsvCell(a.subject),
          escapeCsvCell(`${a.score}%`),
          escapeCsvCell(a.status),
        ].join(','),
      )
    })
  }

  return `\uFEFF${lines.join('\r\n')}`
}

/** Executes the selected export format in the browser. Returns false if popup was blocked for PDF print. */
export function runAnalyticsExport(
  payload: AnalyticsExportPayload,
  format: ExportFormat,
): boolean {
  const filename = buildReportFilename(payload, format)

  if (format === 'pdf') {
    const win = window.open('', '_blank', 'width=960,height=780')
    if (!win) return false
    win.document.open()
    win.document.write(buildPrintableHtml(payload))
    win.document.close()
    return true
  }

  if (format === 'excel') {
    triggerFileDownload(buildExcelHtml(payload), 'application/vnd.ms-excel;charset=utf-8;', filename)
    return true
  }

  triggerFileDownload(buildCsvContent(payload), 'text/csv;charset=utf-8;', filename)
  return true
}
