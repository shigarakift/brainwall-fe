import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useIntegrity } from '@/lib/integrity/IntegrityContext'
import {
  computeEffectiveEventWeight,
  ModeIntegrityProvider,
  STRICT_AUTO_SUBMIT_THRESHOLD,
} from './IntegrityProvider'

function TestHarness({
  onDrained,
}: {
  onDrained?: (events: ReturnType<ReturnType<typeof useIntegrity>['drain']>) => void
}) {
  const { emit, drain } = useIntegrity()
  return (
    <div>
      <button type="button" onClick={() => emit({ jenis: 'tab_tersembunyi' })}>
        emit-tab
      </button>
      <button type="button" onClick={() => emit({ jenis: 'multi_tab' })}>
        emit-multi
      </button>
      <button type="button" onClick={() => emit({ jenis: 'keluar_fullscreen' })}>
        emit-fs
      </button>
      <button type="button" onClick={() => emit({ jenis: 'fokus_hilang_singkat' })}>
        emit-soft
      </button>
      <button type="button" onClick={() => onDrained?.(drain())}>
        drain
      </button>
    </div>
  )
}

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
  window.sessionStorage.clear()
})

describe('computeEffectiveEventWeight', () => {
  it('menghormati capability no_fullscreen dan lingkungan_terbatas', () => {
    expect(computeEffectiveEventWeight('keluar_fullscreen', [])).toBe(1)
    expect(computeEffectiveEventWeight('keluar_fullscreen', ['no_fullscreen'])).toBe(0)
    expect(computeEffectiveEventWeight('tab_tersembunyi', ['no_fullscreen'])).toBe(1)
    expect(computeEffectiveEventWeight('tab_tersembunyi', ['lingkungan_terbatas'])).toBe(0)
    expect(computeEffectiveEventWeight('keluar_fullscreen', ['lingkungan_terbatas'])).toBe(0)
    expect(computeEffectiveEventWeight('multi_tab', ['lingkungan_terbatas'])).toBe(2)
  })
})

describe('ModeIntegrityProvider', () => {
  it('mode off tidak mencatat event maupun menampilkan peringatan', () => {
    const onAuto = vi.fn()
    const drained = vi.fn()

    render(
      <ModeIntegrityProvider attemptId="att-off" level="off" onAutoIntegritySubmit={onAuto}>
        <TestHarness onDrained={drained} />
      </ModeIntegrityProvider>,
    )

    fireEvent.click(screen.getByText('emit-multi'))
    fireEvent.click(screen.getByText('emit-multi'))
    fireEvent.click(screen.getByText('emit-multi'))
    fireEvent.click(screen.getByText('drain'))

    expect(drained).toHaveBeenCalledWith([])
    expect(onAuto).not.toHaveBeenCalled()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('mode standar menampilkan banner tapi tidak pernah auto-submit', () => {
    const onAuto = vi.fn()

    render(
      <ModeIntegrityProvider attemptId="att-std" level="standar" onAutoIntegritySubmit={onAuto}>
        <TestHarness />
      </ModeIntegrityProvider>,
    )

    fireEvent.click(screen.getByText('emit-tab'))
    fireEvent.click(screen.getByText('emit-multi'))
    fireEvent.click(screen.getByText('emit-multi'))

    expect(
      screen.getByText('Perpindahan tab tercatat untuk guru. Tetap fokus di halaman aktivitas, ya.'),
    ).toBeInTheDocument()
    expect(onAuto).not.toHaveBeenCalled()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('blur 1.5 detik (fokus_hilang_singkat) tidak menambah bobot keras dan tidak memicu modal ketat', () => {
    vi.useFakeTimers()
    const onAuto = vi.fn()

    render(
      <ModeIntegrityProvider attemptId="att-blur" level="ketat" onAutoIntegritySubmit={onAuto}>
        <TestHarness />
      </ModeIntegrityProvider>,
    )

    act(() => {
      window.dispatchEvent(new Event('blur'))
      vi.advanceTimersByTime(1500)
      window.dispatchEvent(new Event('focus'))
    })

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onAuto).not.toHaveBeenCalled()
  })

  it('mode ketat: event keras pertama menampilkan grace warning + bukti grace_warning_shown, lalu auto-submit saat bobot >= 5', () => {
    const onAuto = vi.fn()
    const drained = vi.fn()

    render(
      <ModeIntegrityProvider attemptId="att-ketat" level="ketat" onAutoIntegritySubmit={onAuto}>
        <TestHarness onDrained={drained} />
      </ModeIntegrityProvider>,
    )

    // Event keras 1 -> bobot 2 -> modal grace muncul + event grace_warning_shown tercatat
    fireEvent.click(screen.getByText('emit-multi'))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText('Peringatan Pemantauan Aktivitas')).toBeInTheDocument()
    expect(onAuto).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: 'Saya Mengerti, Lanjutkan' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    // Event keras 2 -> total bobot 4 (< 5), belum auto-submit
    fireEvent.click(screen.getByText('emit-multi'))
    expect(onAuto).not.toHaveBeenCalled()

    // Event keras 3 -> total bobot 5 (>= STRICT_AUTO_SUBMIT_THRESHOLD) -> auto-submit
    expect(STRICT_AUTO_SUBMIT_THRESHOLD).toBe(5)
    fireEvent.click(screen.getByText('emit-tab'))
    expect(onAuto).toHaveBeenCalledTimes(1)
    expect(onAuto).toHaveBeenCalledWith('auto_integrity')
    expect(
      screen.getByText(
        'Aktivitas dihentikan dan dikirim otomatis karena batas peringatan mode ketat tercapai.',
      ),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByText('drain'))
    const events = drained.mock.calls[0]?.[0] as Array<{ jenis: string }>
    expect(events.some((ev) => ev.jenis === 'grace_warning_shown')).toBe(true)
  })

  it('menampilkan badge Ketat terbatas (iOS) saat capability no_fullscreen aktif di mode ketat', () => {
    render(
      <ModeIntegrityProvider
        attemptId="att-ios"
        level="ketat"
        capabilities={['no_fullscreen']}
      >
        <TestHarness />
      </ModeIntegrityProvider>,
    )

    expect(screen.getByText('Ketat terbatas (iOS)')).toBeInTheDocument()
    // keluar_fullscreen diabaikan pada no_fullscreen (bobot 0)
    fireEvent.click(screen.getByText('emit-fs'))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
