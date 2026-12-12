import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import type { Session, User } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase/client'

export type UserRole = 'guru' | 'siswa' | 'admin'

export interface UserProfile {
  id: string
  nama: string
  role: UserRole
}

export interface AuthContextValue {
  session: Session | null
  user: User | null
  profile: UserProfile | null
  role: UserRole | null
  loading: boolean
  refreshProfile: () => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function sanitizeNextPath(rawNext: string | null | undefined, fallback = '/'): string {
  if (!rawNext) return fallback
  const trimmed = rawNext.trim()
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/\\')) {
    return fallback
  }
  return trimmed
}

async function fetchUserProfile(userId: string): Promise<UserProfile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, nama, role')
    .eq('id', userId)
    .maybeSingle()

  if (error || !data) {
    return null
  }

  const roleValue = data.role
  const role: UserRole =
    roleValue === 'guru' || roleValue === 'siswa' || roleValue === 'admin'
      ? roleValue
      : 'siswa'

  return {
    id: String(data.id),
    nama: String(data.nama ?? ''),
    role,
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  const syncProfileForSession = useCallback(async (nextSession: Session | null) => {
    if (!nextSession?.user) {
      setProfile(null)
      return
    }
    const loaded = await fetchUserProfile(nextSession.user.id)
    setProfile(loaded)
  }, [])

  useEffect(() => {
    let active = true

    const init = async () => {
      try {
        const { data } = await supabase.auth.getSession()
        if (!active) return
        setSession(data.session)
        await syncProfileForSession(data.session)
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    void init()

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return
      setSession(nextSession)
      setLoading(true)
      void syncProfileForSession(nextSession).finally(() => {
        if (active) {
          setLoading(false)
        }
      })
    })

    return () => {
      active = false
      subscription.subscription.unsubscribe()
    }
  }, [syncProfileForSession])

  const refreshProfile = useCallback(async () => {
    await syncProfileForSession(session)
  }, [session, syncProfileForSession])

  const signOut = useCallback(async () => {
    await supabase.auth.signOut()
    setSession(null)
    setProfile(null)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      profile,
      role: profile?.role ?? null,
      loading,
      refreshProfile,
      signOut,
    }),
    [loading, profile, refreshProfile, session, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider')
  }
  return ctx
}

function AuthLoadingSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Memeriksa sesi akun"
      className="mx-auto flex min-h-dvh w-full max-w-4xl flex-col gap-4 p-6"
    >
      <div className="h-10 w-48 animate-pulse rounded-md bg-surface border border-border-subtle" />
      <div className="h-32 w-full animate-pulse rounded-lg bg-surface border border-border-subtle" />
      <div className="h-32 w-full animate-pulse rounded-lg bg-surface border border-border-subtle" />
    </div>
  )
}

export function RequireLogin({ children }: { children?: ReactNode }) {
  const { session, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <AuthLoadingSkeleton />
  }

  if (!session) {
    const next = sanitizeNextPath(`${location.pathname}${location.search}`)
    return <Navigate to={`/login?next=${encodeURIComponent(next)}`} replace />
  }

  return children ? <>{children}</> : <Outlet />
}

export function RequireGuru({ children }: { children?: ReactNode }) {
  const { session, role, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <AuthLoadingSkeleton />
  }

  if (!session || role !== 'guru') {
    const next = sanitizeNextPath(`${location.pathname}${location.search}`)
    return <Navigate to={`/login?next=${encodeURIComponent(next)}`} replace />
  }

  return children ? <>{children}</> : <Outlet />
}
