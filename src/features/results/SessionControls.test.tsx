import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import * as rpcMod from '@/lib/rpc'
import { SessionControls } from './SessionControls'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('SessionControls (TASK-151)', () => {
  it('menampilkan status, waktu kedaluwarsa WIB, penjelasan grace 10 menit, dan menutup/membuka kembali sesi', async () => {
    const rpcSpy = vi.spyOn(rpcMod, 'rpc').mockResolvedValueOnce({
      ok: true,
      data: {
        session_id: 'ses-1',
        status: 'closed',
        closed_at: '2026-12-12T03:00:00Z',
        ended_at: null,
        finalized_attempts: 0,
      },
    })
    const onStatusChanged = vi.fn()

    const { rerender } = render(
      <SessionControls
        sessionId="ses-1"
        kode="k7m2qx"
        status="open"
        expiresAt="2026-12-12T13:30:00Z"
        onStatusChanged={onStatusChanged}
      />,
    )

    expect(screen.getByText(/Status: Terbuka/i)).toBeInTheDocument()
    expect(screen.getByText(/12\/12\/2026 20:30 WIB/i)).toBeInTheDocument()
    expect(screen.getByText(/grace 10 menit/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Tutup Sesi' }))

    await waitFor(() => {
      expect(onStatusChanged).toHaveBeenCalledWith(
        expect.objectContaining({ status: 'closed' }),
      )
    })
    expect(rpcSpy).toHaveBeenCalledWith(
      'set_session_status',
      { p_session_id: 'ses-1', p_status: 'closed' },
      expect.anything(),
    )

    // Rerender dengan status closed -> tombol Buka Kembali muncul & berfungsi
    rpcSpy.mockResolvedValueOnce({
      ok: true,
      data: {
        session_id: 'ses-1',
        status: 'open',
        closed_at: null,
        ended_at: null,
        finalized_attempts: 0,
      },
    })

    rerender(
      <SessionControls
        sessionId="ses-1"
        kode="k7m2qx"
        status="closed"
        onStatusChanged={onStatusChanged}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Buka Kembali' }))

    await waitFor(() => {
      expect(rpcSpy).toHaveBeenLastCalledWith(
        'set_session_status',
        { p_session_id: 'ses-1', p_status: 'open' },
        expect.anything(),
      )
    })
  })

  it('membuka modal konfirmasi akhiri sesi (menjelaskan auto_submitted) dan menonaktifkan aksi saat ended', async () => {
    const rpcSpy = vi.spyOn(rpcMod, 'rpc').mockResolvedValue({
      ok: true,
      data: {
        session_id: 'ses-1',
        status: 'ended',
        closed_at: '2026-12-12T03:00:00Z',
        ended_at: '2026-12-12T03:05:00Z',
        finalized_attempts: 4,
      },
    })
    const onStatusChanged = vi.fn()

    const { rerender } = render(
      <SessionControls
        sessionId="ses-1"
        kode="K7M2QX"
        status="open"
        onStatusChanged={onStatusChanged}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Akhiri Sesi Sekarang' }))

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText(/auto_submitted/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Ya, Akhiri Sesi' }))

    await waitFor(() => {
      expect(rpcSpy).toHaveBeenCalledWith(
        'set_session_status',
        { p_session_id: 'ses-1', p_status: 'ended' },
        expect.anything(),
      )
    })

    rerender(
      <SessionControls
        sessionId="ses-1"
        kode="K7M2QX"
        status="ended"
        onStatusChanged={onStatusChanged}
      />,
    )

    expect(screen.getByRole('button', { name: 'Akhiri Sesi Sekarang' })).toBeDisabled()
    expect(screen.queryByRole('button', { name: 'Buka Kembali' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Tutup Sesi' })).not.toBeInTheDocument()
  })

  it('menampilkan INVALID_TRANSITION dengan pesan jelas dan bisa membuka panel Bagikan & QR', async () => {
    vi.spyOn(rpcMod, 'rpc').mockResolvedValue({
      ok: false,
      error: {
        error_code: 'INVALID_TRANSITION',
        message_id: 'Sesi yang sudah berakhir tidak dapat dibuka kembali.',
      },
    })

    render(<SessionControls sessionId="ses-1" kode="K7M2QX" status="closed" />)

    fireEvent.click(screen.getByRole('button', { name: 'Buka Kembali' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Sesi yang sudah berakhir tidak dapat dibuka kembali.',
    )

    fireEvent.click(screen.getByRole('button', { name: /Bagikan & QR/i }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText('K7M2QX')).toBeInTheDocument()
  })
})
