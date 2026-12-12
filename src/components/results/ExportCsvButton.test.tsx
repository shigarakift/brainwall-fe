import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import * as csvExport from '@/lib/csv/export'
import {
  buildExportCsvFilename,
  CSV_EXPORT_SUCCESS_MESSAGE,
  filterSessionExportRows,
  type ExportCsvRow,
} from '@/lib/csv/export'
import { ExportCsvButton } from './ExportCsvButton'

function makeRow(overrides: Partial<ExportCsvRow> = {}): ExportCsvRow {
  return {
    participant_id: '5b0f6a52-1c0d-4c1e-9d5f-2f1f0b6a7c11',
    attempt_id: '0c8e0b0a-7a52-4d1e-b1f4-8f3a6c9d2e10',
    nama_asli: 'Dimas Pratama',
    nickname: 'Dimas',
    skor_mentah: 800,
    max_score: 1000,
    score_percent: 80,
    accuracy_percent: 80,
    duration_ms: 45200,
    verification_level: 'verified_full',
    penalty_weight_total: 0,
    status: 'submitted',
    finished_at: '2026-12-11T13:30:00Z',
    capability_flags: [],
    perlu_ditinjau: false,
    ...overrides,
  }
}

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('ExportCsvButton (TASK-156)', () => {
  it('menyaring hanya peserta sesi target dan tanpa attempt arsip serta memformat nama file WIB', () => {
    const rows: ExportCsvRow[] = [
      makeRow({ participant_id: 'p1', nama_asli: 'Sesi 8A Aktif', session_id: 'ses-8a' }),
      makeRow({
        participant_id: 'p2',
        nama_asli: 'Sesi 8A Arsip',
        session_id: 'ses-8a',
        is_archived: true,
      }),
      makeRow({ participant_id: 'p3', nama_asli: 'Sesi 8B Lain', session_id: 'ses-8b' }),
    ]

    const filtered = filterSessionExportRows(rows, 'ses-8a')
    expect(filtered).toHaveLength(1)
    expect(filtered[0]?.nama_asli).toBe('Sesi 8A Aktif')

    // 2026-12-11T18:00:00Z -> 2026-12-12 01:00 WIB
    const filename = buildExportCsvFilename('8a1b2c', new Date('2026-12-11T18:00:00Z'))
    expect(filename).toBe('hasil-8A1B2C-2026-12-12.csv')
  })

  it('menampilkan state loading saat mengekspor, mengunduh Blob CSV, merevoke URL, dan menampilkan toast sukses', async () => {
    vi.useFakeTimers()
    const createObjectUrl = vi.fn(() => 'blob:mock-csv')
    const revokeObjectUrl = vi.fn()
    Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: createObjectUrl })
    Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: revokeObjectUrl })
    const anchorClick = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {})
    const downloadSpy = vi.spyOn(csvExport, 'downloadSessionResultsCsv')

    let resolveRows!: (rows: ExportCsvRow[]) => void
    const loadRows = () =>
      new Promise<ExportCsvRow[]>((resolve) => {
        resolveRows = resolve
      })

    const onToast = vi.fn()

    render(
      <ExportCsvButton
        sessionId="ses-8a"
        sessionKode="k7m2qx"
        rows={loadRows}
        onSuccessToast={onToast}
        now={() => new Date('2026-12-12T03:00:00Z')}
      />,
    )

    const button = screen.getByRole('button', { name: 'Ekspor CSV' })
    fireEvent.click(button)

    expect(button).toHaveAttribute('aria-busy', 'true')
    expect(button).toBeDisabled()
    expect(screen.getByText('Mengekspor...')).toBeInTheDocument()

    await act(async () => {
      resolveRows([
        makeRow({ nama_asli: 'Peserta 8A', session_id: 'ses-8a' }),
        makeRow({ nama_asli: 'Peserta 8B', session_id: 'ses-8b' }),
        makeRow({ nama_asli: 'Arsip 8A', session_id: 'ses-8a', is_archived: true }),
      ])
    })

    expect(downloadSpy).toHaveBeenCalledTimes(1)
    expect(downloadSpy.mock.calls[0]?.[0]).toBe('k7m2qx')
    expect(downloadSpy.mock.calls[0]?.[1]).toHaveLength(1)
    expect(downloadSpy.mock.calls[0]?.[1]?.[0]?.nama_asli).toBe('Peserta 8A')
    expect(downloadSpy.mock.calls[0]?.[2]).toBe('hasil-K7M2QX-2026-12-12.csv')

    expect(createObjectUrl).toHaveBeenCalledTimes(1)
    expect(anchorClick).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('status')).toHaveTextContent(CSV_EXPORT_SUCCESS_MESSAGE)
    expect(onToast).toHaveBeenCalledWith(CSV_EXPORT_SUCCESS_MESSAGE)

    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(revokeObjectUrl).toHaveBeenCalledWith('blob:mock-csv')
  })
})
