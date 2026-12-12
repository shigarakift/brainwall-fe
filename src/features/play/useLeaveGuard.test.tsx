import { useState } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { GameShell } from '@/components/gameplay/GameShell'
import { LeaveConfirmModal } from './LeaveConfirmModal'
import { useLeaveGuard } from './useLeaveGuard'

function ArenaLeaveHarness({
  enabled = true,
  onConfirmLeave,
}: {
  enabled?: boolean
  onConfirmLeave: () => void
}) {
  const [questionIndex, setQuestionIndex] = useState(2)
  const { isConfirmOpen, openLeaveConfirm, cancelLeave, confirmLeave } = useLeaveGuard({
    enabled,
    onConfirmLeave,
  })

  return (
    <GameShell currentItem={questionIndex} totalItems={5} onExit={openLeaveConfirm}>
      <button type="button" onClick={() => setQuestionIndex((q) => q + 1)}>
        Lanjut Soal
      </button>
      <LeaveConfirmModal
        open={isConfirmOpen}
        onCancel={cancelLeave}
        onConfirm={confirmLeave}
      />
    </GameShell>
  )
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('useLeaveGuard & LeaveConfirmModal (TASK-131)', () => {
  it('tombol Keluar dan Back popstate membuka modal konfirmasi yang sama; Batal tetap di arena; rotasi tidak mereset state', () => {
    const onConfirmLeave = vi.fn()
    const pushStateSpy = vi.spyOn(window.history, 'pushState')

    render(<ArenaLeaveHarness onConfirmLeave={onConfirmLeave} />)

    expect(pushStateSpy).toHaveBeenCalled()
    expect(screen.getByText('Soal 2 dari 5')).toBeInTheDocument()

    // Rotasi viewport tidak mereset state soal
    act(() => {
      window.dispatchEvent(new Event('resize'))
      window.dispatchEvent(new Event('orientationchange'))
    })
    expect(screen.getByText('Soal 2 dari 5')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    // Tombol Keluar di GameShell memicu modal
    fireEvent.click(screen.getByRole('button', { name: 'Keluar' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(
      screen.getByText(/Tinggalkan permainan\? Progres saat ini akan disimpan/i),
    ).toBeInTheDocument()

    // Batal tetap berada di arena dan progres terjaga
    fireEvent.click(screen.getByRole('button', { name: 'Batal' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onConfirmLeave).not.toHaveBeenCalled()

    // Back / popstate memicu modal yang sama
    act(() => {
      window.dispatchEvent(new PopStateEvent('popstate'))
    })
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    // Konfirmasi Keluar memanggil callback keluar
    const modalButtons = screen.getAllByRole('button', { name: 'Keluar' })
    fireEvent.click(modalButtons[modalButtons.length - 1]!)
    expect(onConfirmLeave).toHaveBeenCalledTimes(1)
  })

  it('menahan beforeunload ketika attempt masih berjalan', () => {
    const onConfirmLeave = vi.fn()
    render(<ArenaLeaveHarness onConfirmLeave={onConfirmLeave} />)

    const unloadEvent = new Event('beforeunload', { cancelable: true })
    window.dispatchEvent(unloadEvent)
    expect(unloadEvent.defaultPrevented).toBe(true)
  })
})
