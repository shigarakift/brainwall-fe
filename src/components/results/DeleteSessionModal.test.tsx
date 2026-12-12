import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import * as rpcMod from '@/lib/rpc'
import { DeleteSessionModal } from './DeleteSessionModal'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('DeleteSessionModal (TASK-158)', () => {
  it('mewajibkan konfirmasi dua langkah (peringatan lalu ketik kode) sebelum memanggil delete_session_data', async () => {
    const rpcSpy = vi.spyOn(rpcMod, 'rpc').mockResolvedValue({
      ok: true,
      data: { deleted_participants: 12 },
    })
    const onDeleted = vi.fn()

    render(
      <DeleteSessionModal
        open
        sessionId="ses-delete-1"
        kode="k7m2qx"
        sessionTitle="Latihan Aljabar 8A"
        onClose={vi.fn()}
        onDeleted={onDeleted}
      />,
    )

    // Langkah 1: peringatan
    expect(screen.getByText(/Langkah 1 dari 2/i)).toBeInTheDocument()
    expect(screen.getByText(/Aktivitas sumber di Creator Studio tetap aman/i)).toBeInTheDocument()
    expect(rpcSpy).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: 'Lanjut ke Konfirmasi' }))

    // Langkah 2: tombol hapus nonaktif sebelum kode cocok
    const submitBtn = screen.getByRole('button', { name: 'Hapus Permanen Data Sesi' })
    expect(submitBtn).toBeDisabled()

    const codeInput = screen.getByLabelText('Konfirmasi Kode Aktivitas')
    fireEvent.change(codeInput, { target: { value: 'SALAH' } })
    expect(submitBtn).toBeDisabled()

    fireEvent.change(codeInput, { target: { value: 'k7m2qx' } })
    expect(submitBtn).not.toBeDisabled()

    fireEvent.click(submitBtn)

    await waitFor(() => {
      expect(onDeleted).toHaveBeenCalledWith({
        sessionId: 'ses-delete-1',
        kode: 'K7M2QX',
        deletedParticipants: 12,
      })
    })
    expect(rpcSpy).toHaveBeenCalledWith(
      'delete_session_data',
      { p_session_id: 'ses-delete-1' },
      expect.anything(),
    )
  })

  it('menampilkan pesan error bila server gagal menghapus sesi', async () => {
    vi.spyOn(rpcMod, 'rpc').mockResolvedValue({
      ok: false,
      error: {
        error_code: 'FORBIDDEN',
        message_id: 'Anda tidak memiliki izin untuk menghapus sesi ini.',
      },
    })

    render(
      <DeleteSessionModal
        open
        sessionId="ses-delete-2"
        kode="ABC123"
        onClose={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Lanjut ke Konfirmasi' }))
    fireEvent.change(screen.getByLabelText('Konfirmasi Kode Aktivitas'), {
      target: { value: 'ABC123' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Hapus Permanen Data Sesi' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Anda tidak memiliki izin untuk menghapus sesi ini.',
    )
  })
})
