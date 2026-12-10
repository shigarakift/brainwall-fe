import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'
import { AnswerFeedbackPopup } from '@/components/gameplay/AnswerFeedbackPopup'
import { MascotDialogModal } from '@/components/gameplay/MascotDialogModal'
import type { MascotDialogCardSpec } from '@/data/mockPart6'
import { getSfxEnabledState, playSoundEffect, setSfxEnabledState } from '@/utils/soundEngine'

const MUSIC_STORAGE_KEY = 'brainwall_music_enabled_v1'

export type PreviewRole = 'guest' | 'siswa' | 'guru'

export interface PreviewUser {
  name: string
  initials: string
  role: PreviewRole
  email: string
}

interface ToastMessage {
  id: number
  text: string
}

export interface AnswerFeedbackEvent {
  id: number
  isCorrect: boolean
}

interface RegisteredAccount {
  name: string
  email: string
  role: Exclude<PreviewRole, 'guest'>
}

interface ActiveMascotDialog {
  spec: MascotDialogCardSpec
  onPrimary?: () => void
}

interface PreviewContextValue {
  user: PreviewUser | null
  registeredAccount: RegisteredAccount | null
  registerAccount: (role: Exclude<PreviewRole, 'guest'>, name: string, email: string) => void
  loginAs: (role: Exclude<PreviewRole, 'guest'>, name?: string, email?: string) => void
  logout: () => void
  toast: ToastMessage | null
  showToast: (text: string) => void
  answerFeedback: AnswerFeedbackEvent | null
  triggerAnswerFeedback: (isCorrect: boolean) => void
  musicEnabled: boolean
  toggleMusic: () => void
  sfxEnabled: boolean
  toggleSfx: () => void
  openMascotDialog: (spec: MascotDialogCardSpec, onPrimary?: () => void) => void
  closeMascotDialog: () => void
}

const PreviewContext = createContext<PreviewContextValue | null>(null)

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'BW'
  if (parts.length === 1) return (parts[0] ?? 'BW').slice(0, 2).toUpperCase()
  return `${parts[0]?.[0] ?? ''}${parts[1]?.[0] ?? ''}`.toUpperCase()
}

export function PreviewProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PreviewUser | null>(null)
  const [registeredAccount, setRegisteredAccount] = useState<RegisteredAccount | null>(null)
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const [answerFeedback, setAnswerFeedback] = useState<AnswerFeedbackEvent | null>(null)
  const [activeMascotDialog, setActiveMascotDialog] = useState<ActiveMascotDialog | null>(null)
  const [musicEnabled, setMusicEnabled] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem(MUSIC_STORAGE_KEY)
      return saved === null ? true : saved === 'true'
    } catch {
      return true
    }
  })
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(() => getSfxEnabledState())
  const answerTimerRef = useRef<number | null>(null)

  const showToast = useCallback((text: string) => {
    const id = Date.now()
    setToast({ id, text })
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev))
    }, 2800)
  }, [])

  const triggerAnswerFeedback = useCallback((isCorrect: boolean) => {
    const id = Date.now() + Math.random()
    setAnswerFeedback({ id, isCorrect })
    if (answerTimerRef.current !== null) {
      window.clearTimeout(answerTimerRef.current)
    }
    answerTimerRef.current = window.setTimeout(() => {
      setAnswerFeedback((prev) => (prev?.id === id ? null : prev))
      answerTimerRef.current = null
    }, 2150)
  }, [])

  const loginAs = useCallback(
    (role: Exclude<PreviewRole, 'guest'>, name?: string, email?: string) => {
      const resolvedName =
        name?.trim() || (role === 'guru' ? 'Andi Pratama' : 'Nadia Azzahra')
      const resolvedEmail =
        email?.trim() ||
        (role === 'guru' ? 'andi.pratama@brainwall.id' : 'nadia.siswa@brainwall.id')

      setUser({
        name: resolvedName,
        initials: getInitials(resolvedName),
        role,
        email: resolvedEmail,
      })
    },
    [],
  )

  const registerAccount = useCallback(
    (role: Exclude<PreviewRole, 'guest'>, name: string, email: string) => {
      const resolvedName =
        name.trim() || (role === 'guru' ? 'Andi Pratama' : 'Nadia Azzahra')
      const resolvedEmail =
        email.trim() ||
        (role === 'guru' ? 'andi.pratama@brainwall.id' : 'nadia.siswa@brainwall.id')

      setRegisteredAccount({
        name: resolvedName,
        email: resolvedEmail,
        role,
      })
    },
    [],
  )

  const toggleMusic = useCallback(() => {
    setMusicEnabled((prev) => {
      const next = !prev
      try {
        window.localStorage.setItem(MUSIC_STORAGE_KEY, String(next))
      } catch {
        // ignore storage errors
      }
      const id = Date.now()
      setToast({ id, text: next ? 'Musik latar diaktifkan' : 'Musik latar dimatikan' })
      window.setTimeout(() => {
        setToast((t) => (t?.id === id ? null : t))
      }, 2200)
      return next
    })
  }, [])

  const toggleSfx = useCallback(() => {
    setSfxEnabled((prev) => {
      const next = !prev
      setSfxEnabledState(next)
      if (next) {
        playSoundEffect('info', true)
      }
      const id = Date.now()
      setToast({ id, text: next ? 'Efek suara popup diaktifkan' : 'Efek suara popup dimatikan' })
      window.setTimeout(() => {
        setToast((t) => (t?.id === id ? null : t))
      }, 2200)
      return next
    })
  }, [])

  const openMascotDialog = useCallback((spec: MascotDialogCardSpec, onPrimary?: () => void) => {
    setActiveMascotDialog({ spec, onPrimary })
  }, [])

  const closeMascotDialog = useCallback(() => {
    setActiveMascotDialog(null)
  }, [])

  const logout = useCallback(() => {
    setUser(null)
  }, [])

  return (
    <PreviewContext.Provider
      value={{
        user,
        registeredAccount,
        registerAccount,
        loginAs,
        logout,
        toast,
        showToast,
        answerFeedback,
        triggerAnswerFeedback,
        musicEnabled,
        toggleMusic,
        sfxEnabled,
        toggleSfx,
        openMascotDialog,
        closeMascotDialog,
      }}
    >
      {children}
      {activeMascotDialog && (
        <MascotDialogModal
          dialog={activeMascotDialog.spec}
          onClose={closeMascotDialog}
          onPrimary={activeMascotDialog.onPrimary}
        />
      )}
      {answerFeedback && (
        <AnswerFeedbackPopup key={answerFeedback.id} isCorrect={answerFeedback.isCorrect} />
      )}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-ink-dash px-4 py-2.5 text-sm font-bold text-white shadow-lg"
        >
          {toast.text}
        </div>
      )}
    </PreviewContext.Provider>
  )
}

export function usePreview() {
  const ctx = useContext(PreviewContext)
  if (!ctx) {
    throw new Error('usePreview must be used inside PreviewProvider')
  }
  return ctx
}
