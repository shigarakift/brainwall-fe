import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import {
  AuthProvider,
  RequireGuru,
  RequireLogin,
  sanitizeNextPath,
} from '@/features/auth/AuthProvider'
import { supabase } from '@/lib/supabase/client'

vi.mock('@/lib/supabase/client', () => ({
  supabase: {
    auth: {
      getSession: vi.fn(),
      onAuthStateChange: vi.fn(),
      signOut: vi.fn(),
    },
    from: vi.fn(),
  },
}))

const mockGetSession = vi.mocked(supabase.auth.getSession)
const mockOnAuthStateChange = vi.mocked(supabase.auth.onAuthStateChange)
const mockFrom = vi.mocked(supabase.from)

function LoginEcho() {
  const location = useLocation()
  return <div data-testid="login-page">Login {location.search}</div>
}

function setupSupabaseMock(role: 'guru' | 'siswa' | null) {
  mockOnAuthStateChange.mockReturnValue({
    data: { subscription: { unsubscribe: vi.fn() } },
  } as never)

  if (!role) {
    mockGetSession.mockResolvedValue({
      data: { session: null },
      error: null,
    } as never)
    return
  }

  mockGetSession.mockResolvedValue({
    data: {
      session: {
        access_token: 'jwt',
        user: { id: 'user-1', email: 'test@sekolah.id' },
      },
    },
    error: null,
  } as never)

  mockFrom.mockReturnValue({
    select: () => ({
      eq: () => ({
        maybeSingle: async () => ({
          data: { id: 'user-1', nama: 'Bu Rani', role },
          error: null,
        }),
      }),
    }),
  } as never)
}

afterEach(() => {
  vi.clearAllMocks()
})

describe('sanitizeNextPath', () => {
  it('hanya mengizinkan path internal yang dimulai satu slash', () => {
    expect(sanitizeNextPath('/activities')).toBe('/activities')
    expect(sanitizeNextPath('/creator/new?jenis=qa')).toBe('/creator/new?jenis=qa')
    expect(sanitizeNextPath('https://evil.example')).toBe('/')
    expect(sanitizeNextPath('//evil.example')).toBe('/')
    expect(sanitizeNextPath('/\\evil')).toBe('/')
    expect(sanitizeNextPath(null, '/activities')).toBe('/activities')
  })
})

describe('AuthProvider, RequireGuru, dan RequireLogin', () => {
  it('mengarahkan pengguna tanpa sesi ke /login?next=<rute> setelah loading skeleton', async () => {
    setupSupabaseMock(null)

    render(
      <MemoryRouter initialEntries={['/activities?tab=all']}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginEcho />} />
            <Route
              path="/activities"
              element={
                <RequireGuru>
                  <div>Halaman Guru</div>
                </RequireGuru>
              }
            />
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    )

    await waitFor(() => {
      expect(screen.getByTestId('login-page')).toHaveTextContent(
        'Login ?next=%2Factivities%3Ftab%3Dall',
      )
    })
  })

  it('mengizinkan guru mengakses rute RequireGuru', async () => {
    setupSupabaseMock('guru')

    render(
      <MemoryRouter initialEntries={['/activities']}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginEcho />} />
            <Route
              path="/activities"
              element={
                <RequireGuru>
                  <div>Halaman Guru</div>
                </RequireGuru>
              }
            />
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    )

    await waitFor(() => {
      expect(screen.getByText('Halaman Guru')).toBeInTheDocument()
    })
  })

  it('menolak siswa akun di rute RequireGuru, namun mengizinkan di RequireLogin', async () => {
    setupSupabaseMock('siswa')

    render(
      <MemoryRouter initialEntries={['/activities']}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginEcho />} />
            <Route
              path="/activities"
              element={
                <RequireGuru>
                  <div>Halaman Guru</div>
                </RequireGuru>
              }
            />
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    )

    await waitFor(() => {
      expect(screen.getByTestId('login-page')).toBeInTheDocument()
    })

    setupSupabaseMock('siswa')
    render(
      <MemoryRouter initialEntries={['/riwayat']}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginEcho />} />
            <Route
              path="/riwayat"
              element={
                <RequireLogin>
                  <div>Riwayat Siswa</div>
                </RequireLogin>
              }
            />
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    )

    await waitFor(() => {
      expect(screen.getByText('Riwayat Siswa')).toBeInTheDocument()
    })
  })
})
