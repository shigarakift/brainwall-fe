import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { LogOut, Menu, X } from 'lucide-react'
import { BrainwallLogo } from '@/components/brand/BrainwallLogo'
import { usePreview } from '@/context/PreviewContext'

const NAV_ITEMS = [
  { label: 'Beranda', to: '/' },
  { label: 'Aktivitas', to: '/activities' },
  { label: 'Kelas', to: '/classes' },
  { label: 'Gabung Kelas', to: '/join' },
]

export function PublicHeader() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout, showToast } = usePreview()
  const [mobileOpen, setMobileOpen] = useState(false)

  const dashboardHref = user?.role === 'guru' ? '/teacher' : '/portal'
  const dashboardLabel = user?.role === 'guru' ? 'Beranda Guru' : 'Beranda Murid'

  return (
    <header className="sticky top-0 z-30 border-b border-border-soft bg-surface">
      <div className="mx-auto flex h-[88px] max-w-[1440px] items-center justify-between px-4 sm:px-8 lg:px-[85px]">
        <BrainwallLogo variant="header" to="/" />

        <nav aria-label="Navigasi utama" className="hidden items-center gap-[14px] lg:flex">
          {NAV_ITEMS.map((item) => {
            const active = location.pathname === item.to
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`inline-flex h-[44px] items-center justify-center rounded-[10px] px-5 font-display text-[16px] transition-colors ${
                  active
                    ? 'bg-brand-tint font-bold text-brand'
                    : 'font-medium text-ink-secondary hover:bg-brand-tint/60 hover:text-ink'
                }`}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <>
              <Link
                to={dashboardHref}
                className="inline-flex h-[46px] items-center justify-center rounded-md border border-brand bg-brand px-5 font-display text-[15px] font-bold text-white transition-colors hover:bg-brand-hover"
              >
                {dashboardLabel}
              </Link>
              <button
                type="button"
                onClick={() => {
                  logout()
                  showToast('Kamu telah keluar dari sesi pratinjau.')
                  navigate('/')
                }}
                aria-label="Keluar akun"
                className="inline-flex h-[46px] items-center justify-center gap-2 rounded-md border border-brand-border bg-surface px-4 font-display text-[14px] font-bold text-ink-secondary transition-colors hover:border-[#ff476c] hover:text-[#d83c5d]"
              >
                <LogOut className="size-4" />
                <span>Keluar</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/portal"
                className="inline-flex h-[46px] items-center justify-center rounded-md border border-brand-border bg-brand-tint px-4 font-display text-[14px] font-bold text-brand transition-colors hover:bg-brand-tint-soft"
              >
                Demo Murid
              </Link>
              <Link
                to="/teacher"
                className="inline-flex h-[46px] items-center justify-center rounded-md border border-brand-border bg-brand-tint px-4 font-display text-[14px] font-bold text-brand transition-colors hover:bg-brand-tint-soft"
              >
                Demo Guru
              </Link>
              <Link
                to="/login"
                className="inline-flex h-[46px] min-w-[94px] items-center justify-center rounded-md border border-brand-border bg-surface px-5 font-display text-[16px] font-bold text-brand transition-colors hover:bg-brand-tint"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="inline-flex h-[46px] min-w-[118px] items-center justify-center rounded-md border border-brand bg-brand px-5 font-display text-[16px] font-bold text-white transition-colors hover:bg-brand-hover"
              >
                Sign up
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          className="inline-flex size-11 items-center justify-center rounded-md border border-brand-border text-ink lg:hidden"
        >
          {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-border-soft bg-surface px-4 pb-5 pt-3 lg:hidden">
          <nav className="flex flex-col gap-2">
            {NAV_ITEMS.map((item) => {
              const active = location.pathname === item.to
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={`flex h-11 items-center rounded-[10px] px-4 font-display text-[16px] ${
                    active ? 'bg-brand-tint font-bold text-brand' : 'font-medium text-ink-secondary'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>
          <div className="mt-4 border-t border-border-soft pt-4">
            {user ? (
              <Link
                to={dashboardHref}
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-11 w-full items-center justify-center rounded-[10px] bg-brand font-display text-[15px] font-bold text-white"
              >
                {dashboardLabel}
              </Link>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-11 items-center justify-center rounded-[10px] border border-brand-border bg-surface font-display text-[14px] font-bold text-brand"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-11 items-center justify-center rounded-[10px] bg-brand font-display text-[14px] font-bold text-white"
                >
                  Sign up
                </Link>
                <Link
                  to="/portal"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-11 items-center justify-center rounded-[10px] bg-brand-tint font-display text-[14px] font-bold text-brand"
                >
                  Dasbor Murid
                </Link>
                <Link
                  to="/teacher"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-11 items-center justify-center rounded-[10px] bg-brand-tint font-display text-[14px] font-bold text-brand"
                >
                  Dasbor Guru
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
