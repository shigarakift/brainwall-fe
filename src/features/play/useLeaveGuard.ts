import { useCallback, useEffect, useRef, useState } from 'react'

export interface UseLeaveGuardOptions {
  enabled: boolean
  onConfirmLeave: () => void
  win?: Window
}

export interface UseLeaveGuardResult {
  isConfirmOpen: boolean
  openLeaveConfirm: () => void
  cancelLeave: () => void
  confirmLeave: () => void
}

const GUARD_STATE_MARKER = 'bwLeaveGuard'

/**
 * Mengamankan attempt aktif dari tombol Back (`popstate`), `beforeunload`,
 * serta tombol `Keluar` di `GameShell` dengan modal konfirmasi yang seragam.
 * Rotasi layar (`resize` / `orientationchange`) tidak memicu reset atau guard.
 */
export function useLeaveGuard({
  enabled,
  onConfirmLeave,
  win,
}: UseLeaveGuardOptions): UseLeaveGuardResult {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const leavingRef = useRef(false)
  const pushedSentinelRef = useRef(false)

  useEffect(() => {
    const targetWin = win ?? (typeof window !== 'undefined' ? window : undefined)
    if (!targetWin || !enabled) {
      pushedSentinelRef.current = false
      return
    }

    leavingRef.current = false

    if (!pushedSentinelRef.current) {
      try {
        targetWin.history.pushState(
          { [GUARD_STATE_MARKER]: true },
          '',
          targetWin.location.href,
        )
        pushedSentinelRef.current = true
      } catch {
        pushedSentinelRef.current = false
      }
    }

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (leavingRef.current) return
      event.preventDefault()
      event.returnValue = ''
    }

    const handlePopState = () => {
      if (leavingRef.current) return
      try {
        targetWin.history.pushState(
          { [GUARD_STATE_MARKER]: true },
          '',
          targetWin.location.href,
        )
      } catch {
        // Abaikan jika history tidak dapat diubah pada lingkungan tertentu
      }
      setIsConfirmOpen(true)
    }

    targetWin.addEventListener('beforeunload', handleBeforeUnload)
    targetWin.addEventListener('popstate', handlePopState)

    return () => {
      targetWin.removeEventListener('beforeunload', handleBeforeUnload)
      targetWin.removeEventListener('popstate', handlePopState)
    }
  }, [enabled, win])

  const openLeaveConfirm = useCallback(() => {
    if (!enabled) {
      onConfirmLeave()
      return
    }
    setIsConfirmOpen(true)
  }, [enabled, onConfirmLeave])

  const cancelLeave = useCallback(() => {
    setIsConfirmOpen(false)
  }, [])

  const confirmLeave = useCallback(() => {
    leavingRef.current = true
    setIsConfirmOpen(false)
    onConfirmLeave()
  }, [onConfirmLeave])

  return {
    isConfirmOpen,
    openLeaveConfirm,
    cancelLeave,
    confirmLeave,
  }
}
