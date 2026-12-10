import { useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Award,
  BarChart3,
  Bell,
  ChevronDown,
  ChevronRight,
  Compass,
  Gamepad2,
  GraduationCap,
  Home,
  LogOut,
  Menu,
  Search,
  Settings,
  Sparkles,
  Trophy,
  User,
  X,
} from 'lucide-react'
import boyWinkingImg from '@/assets/portal/boy-winking.png'
import girlWinkingImg from '@/assets/portal/girl-winking.png'
import sparkleHeroSvg from '@/assets/portal/icons/sparkle-hero.svg'
import yukSemangatQuoteImg from '@/assets/portal/yuk-semangat-quote.png'
import boyTabletSvg from '@/assets/dashboard/boy-tablet.svg'
import sidebarLightbulbSvg from '@/assets/dashboard/sidebar-lightbulb.svg'
import { BrainwallLogo } from '@/components/brand/BrainwallLogo'
import {
  DEFAULT_NOTIFICATIONS,
  HeaderNotificationsDropdown,
} from '@/components/layout/HeaderNotificationsDropdown'
import { useAppData } from '@/context/AppDataContext'
import { usePreview } from '@/context/PreviewContext'

interface StudentPortalLayoutProps {
  children: ReactNode
  breadcrumb: string
  heroTitle?: string
  heroHighlight?: string
  heroSubtitle?: string
  heroLeading?: ReactNode
  variant?: 'pastel' | 'clean'
}

const PORTAL_PRIMARY_NAV = [
  { label: 'Beranda', to: '/portal', icon: Home },
  { label: 'Jelajahi Aktivitas', to: '/portal/explore', icon: Compass },
  { label: 'Aktivitas Saya', to: '/portal/activities', icon: Gamepad2 },
  { label: 'Kelas Saya', to: '/portal/classes', icon: GraduationCap },
]

const PORTAL_PROGRESS_NAV = [
  { label: 'Papan Peringkat', to: '/portal/leaderboard', icon: Trophy },
  { label: 'Hasil & Analitik', to: '/portal/analytics', icon: BarChart3 },
  { label: 'Pencapaian', to: '/portal/achievements', icon: Award },
]

const PORTAL_OTHER_NAV = [
  { label: 'Profil Saya', to: '/portal/profile', icon: User },
]

export function StudentPortalLayout({
  children,
  breadcrumb,
  heroTitle,
  heroHighlight,
  heroSubtitle,
  heroLeading,
  variant = 'pastel',
}: StudentPortalLayoutProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, loginAs, logout, showToast, openMascotDialog } = usePreview()
  const { studentXp, levelInfo } = useAppData()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [notifications, setNotifications] = useState(DEFAULT_NOTIFICATIONS)
  const [topSearch, setTopSearch] = useState('')
  const unreadCount = notifications.filter((n) => n.unread).length

  const displayName = user?.name || 'Andi Pratama'
  const initials = user?.initials || 'AP'

  const renderGroup = (
    items: typeof PORTAL_PRIMARY_NAV,
    heading?: string,
  ) => (
    <div className="mt-5">
      {heading && (
        <p className="px-3 pb-1.5 font-display text-[11px] font-bold uppercase tracking-[0.06em] text-[#9db2cc]">
          {heading}
        </p>
      )}
      <div className="space-y-1">
        {items.map((item) => {
          const Icon = item.icon
          const active =
            item.to === '/portal' || item.to === '/portal/profile'
              ? location.pathname === item.to
              : location.pathname.startsWith(item.to)
          return (
            <Link
              key={`${item.label}-${item.to}`}
              to={item.to}
              onClick={() => setDrawerOpen(false)}
              className={`flex h-[42px] items-center gap-3 rounded-[10px] px-3.5 font-display text-[14px] font-semibold transition-colors ${
                active
                  ? variant === 'clean'
                    ? 'bg-[#e9efff] text-[#2d64ff]'
                    : 'bg-[#e8f2ff] text-[#1174ff] shadow-[0_3px_10px_rgba(17,116,255,0.08)]'
                  : 'bg-white/70 text-[#526580] hover:bg-[#edf4ff] hover:text-[#172977]'
              }`}
            >
              <Icon className="size-[18px] shrink-0" />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </div>
    </div>
  )

  const sidebarContent = (
    <div
      className={`flex min-h-full w-[240px] flex-col justify-between px-4 pb-6 pt-6 ${
        variant === 'clean'
          ? 'border-r border-[#edf1fb] bg-white'
          : 'border-r border-[#deebff] bg-gradient-to-b from-[#f8fbff] to-[#ebf4ff]'
      }`}
    >
      <div>
        <div className="px-1">
          <BrainwallLogo variant="sidebar" to="/" />
        </div>
        {renderGroup(PORTAL_PRIMARY_NAV, 'MENU BELAJAR')}
        {renderGroup(PORTAL_PROGRESS_NAV, 'PRESTASI')}
        {renderGroup(PORTAL_OTHER_NAV, 'AKUN')}
      </div>

      <div className="mt-8">
        <div className="relative z-0 mx-auto flex h-[130px] w-[170px] items-end justify-center">
          <img
            src={sidebarLightbulbSvg}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute right-[8px] top-[-12px] h-[40px] w-[36px] object-contain"
          />
          <img
            src={boyTabletSvg}
            alt="Ilustrasi siswa Brainwall"
            className="relative z-10 h-[132px] w-auto object-contain"
          />
        </div>
        <div className="relative z-10 -mt-2 rounded-[20px] bg-white/95 p-4 shadow-[0_6px_16px_rgba(36,107,253,0.1)]">
          <p className="font-display text-[15px] font-bold text-[#24225d]">Belajar jadi seru.</p>
          <p className="mt-1 font-display text-[12px] leading-relaxed text-[#696a8b]">
            Satu ide, tujuh cara bermain bersama teman kelas.
          </p>
          <button
            type="button"
            onClick={() => {
              setDrawerOpen(false)
              openMascotDialog({
                id: 'tips',
                title: 'Pusat Bantuan Siswa',
                message:
                  'Pelajari modul materi di Wadah Materi Belajar terlebih dahulu, lalu mainkan 7 mode Game Quiz untuk meraih XP & naik peringkat!',
                primaryLabel: 'Siap Belajar',
                tone: 'amber',
              })
            }}
            className="mt-3 flex h-[38px] w-full items-center justify-center rounded-[12px] bg-[#eef4ff] font-display text-[13px] font-bold text-[#246bfd] transition-colors hover:bg-[#dce8ff]"
          >
            Pusat bantuan
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div
      className="flex min-h-dvh w-full"
      style={
        variant === 'clean'
          ? { backgroundColor: '#f7f7fc' }
          : {
              backgroundImage:
                'radial-gradient(circle at 85% 8%, #dff0ff 0%, #eff7ff 45%, #f7faff 100%)',
            }
      }
    >
      <aside className="sticky top-0 hidden h-dvh shrink-0 overflow-y-auto lg:block">
        {sidebarContent}
      </aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            aria-label="Tutup menu"
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-[#172977]/35"
          />
          <div className="relative z-10 h-full overflow-y-auto">{sidebarContent}</div>
          <button
            type="button"
            aria-label="Tutup"
            onClick={() => setDrawerOpen(false)}
            className="relative z-10 m-3 flex size-10 items-center justify-center rounded-full bg-white text-[#172977] shadow"
          >
            <X className="size-5" />
          </button>
        </div>
      )}

      <div className="relative flex min-w-0 flex-1 flex-col">
        {(profileMenuOpen || notifOpen) && (
          <button
            type="button"
            aria-label="Tutup menu pop-up"
            onClick={() => {
              setProfileMenuOpen(false)
              setNotifOpen(false)
            }}
            className="fixed inset-0 z-30 cursor-default bg-transparent"
          />
        )}

        {/* Header Bar */}
        <header className="relative z-40 flex h-[76px] items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex items-center gap-3 lg:w-[200px]">
            <button
              type="button"
              aria-label="Buka navigasi"
              onClick={() => setDrawerOpen(true)}
              className="flex size-9 items-center justify-center rounded-[8px] bg-white text-[#172977] shadow-xs lg:hidden"
            >
              <Menu className="size-5" />
            </button>
          </div>

          {variant === 'pastel' && (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                const q = topSearch.trim()
                navigate(q ? `/portal/explore?q=${encodeURIComponent(q)}` : '/portal/explore')
              }}
              className="hidden h-[39px] w-full max-w-[412px] items-center gap-2.5 rounded-full border border-white/80 bg-white/75 px-4 shadow-[0_4px_14px_rgba(17,116,255,0.05)] md:flex"
            >
              <Search className="size-3.5 shrink-0 text-[#8a9cb8]" />
              <input
                type="text"
                value={topSearch}
                onChange={(e) => setTopSearch(e.target.value)}
                placeholder="Cari template, topik, atau kata kunci..."
                className="w-full bg-transparent font-display text-[12px] font-medium text-[#15284b] placeholder:text-[#8a9cb8] outline-none"
              />
            </form>
          )}

          {variant === 'clean' ? (
            <div className="ml-auto flex items-center gap-3">
              <Link
                to="/portal/achievements"
                className="hidden items-center gap-1.5 rounded-full border border-[#d6e4ff] bg-white px-3.5 py-1.5 font-display text-[12px] font-extrabold text-[#102678] shadow-xs transition-colors hover:bg-[#eef4ff] sm:inline-flex"
                title={`Level ${levelInfo.level} • ${levelInfo.title} (${levelInfo.remainingToNext} XP lagi untuk Lv.${levelInfo.level + 1})`}
              >
                <Sparkles className="size-3.5 text-[#f59e0b]" />
                <span>
                  Lv.{levelInfo.level} • {studentXp.toLocaleString('id-ID')} XP
                </span>
              </Link>
              <Link
                to="/portal/profile"
                className="flex items-center gap-2.5 rounded-full bg-white py-1.5 pl-1.5 pr-4 shadow-xs transition-opacity hover:opacity-85"
              >
                <span className="flex size-8 items-center justify-center rounded-full bg-[#2563ff] font-display text-[12px] font-bold text-white">
                  {initials}
                </span>
                <span className="hidden font-display text-[13px] font-bold text-[#15284b] sm:inline">
                  {displayName} • Murid
                </span>
              </Link>
            </div>
          ) : (
            <div className="relative flex items-center gap-3.5 sm:gap-4 lg:justify-end">
              <Link
                to="/portal/achievements"
                className="hidden items-center gap-1.5 rounded-full border border-white/90 bg-white/90 px-3.5 py-1.5 font-display text-[12px] font-extrabold text-[#102678] shadow-[0_4px_12px_rgba(37,99,255,0.08)] transition-all hover:-translate-y-0.5 hover:bg-white sm:inline-flex"
                title={`Level ${levelInfo.level} • ${levelInfo.title} (${levelInfo.remainingToNext} XP lagi untuk Lv.${levelInfo.level + 1})`}
              >
                <Sparkles className="size-3.5 text-[#f59e0b]" />
                <span className="whitespace-nowrap">
                  Lv.{levelInfo.level} • {studentXp.toLocaleString('id-ID')} XP
                </span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen(false)
                  setNotifOpen((o) => !o)
                }}
                aria-label="Notifikasi"
                className="relative flex size-9 items-center justify-center rounded-full text-[#172977] transition-colors hover:bg-white/70"
              >
                <Bell className="size-5" />
                {unreadCount > 0 && (
                  <span className="absolute right-0.5 top-0.5 flex size-4 items-center justify-center rounded-full bg-[#ff5a5a] font-display text-[10px] font-extrabold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setNotifOpen(false)
                  setProfileMenuOpen((o) => !o)
                }}
                className="flex items-center gap-3 rounded-[8px] py-1 pl-1 pr-2 text-left transition-colors hover:bg-white/70"
              >
                <span
                  aria-label={initials}
                  className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#2563ff] font-display text-[12px] font-bold text-white shadow-[0_6px_14px_rgba(37,99,255,0.28)]"
                >
                  {initials}
                </span>
                <div className="hidden leading-tight sm:block">
                  <p className="font-display text-[13px] font-bold text-[#15284b]">{displayName}</p>
                  <p className="font-display text-[11px] font-medium text-[#6c7fa3]">Murid</p>
                </div>
                <ChevronDown className="hidden size-3.5 text-[#6c7fa3] sm:block" />
              </button>

              {notifOpen && (
                <HeaderNotificationsDropdown
                  items={notifications}
                  viewAllPath="/portal/analytics"
                  onMarkAllRead={() => {
                    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
                    showToast('Semua notifikasi ditandai sudah dibaca.')
                  }}
                  onClose={() => setNotifOpen(false)}
                />
              )}

              {profileMenuOpen && (
                <div className="absolute right-0 top-[58px] z-50 w-[252px] rounded-[18px] border border-[#dce7ff] bg-white p-2.5 shadow-[0_22px_48px_rgba(16,38,120,0.22)]">
                  <div className="mb-2 border-b border-[#edf2fc] px-3 pb-2.5 pt-1">
                    <p className="truncate font-display text-[13.5px] font-bold text-[#102678]">
                      {displayName}
                    </p>
                    <p className="truncate font-display text-[11px] font-semibold text-[#6c7fa3]">
                      {user?.email || 'nadia.siswa@brainwall.id'} • Murid
                    </p>
                  </div>
                  <Link
                    to="/portal"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-3 rounded-[8px] bg-[#eaf2ff] px-3.5 py-2.5 font-display text-[13.5px] font-bold text-[#246bfd]"
                  >
                    <Home className="size-4" />
                    <span>Beranda Murid</span>
                  </Link>
                  <Link
                    to="/portal/classes"
                    onClick={() => setProfileMenuOpen(false)}
                    className="mt-1 flex items-center gap-3 rounded-[8px] px-3.5 py-2.5 font-display text-[13.5px] font-bold text-[#102678] hover:bg-[#f4f7ff]"
                  >
                    <GraduationCap className="size-4" />
                    <span>Kelas Saya</span>
                  </Link>
                  <Link
                    to="/portal/analytics"
                    onClick={() => setProfileMenuOpen(false)}
                    className="mt-1 flex items-center gap-3 rounded-[8px] px-3.5 py-2.5 font-display text-[13.5px] font-bold text-[#102678] hover:bg-[#f4f7ff]"
                  >
                    <BarChart3 className="size-4" />
                    <span>Riwayat Aktivitas</span>
                  </Link>
                  <Link
                    to="/portal/profile"
                    onClick={() => setProfileMenuOpen(false)}
                    className="mt-1 flex items-center gap-3 rounded-[8px] px-3.5 py-2.5 font-display text-[13.5px] font-bold text-[#102678] hover:bg-[#f4f7ff]"
                  >
                    <Settings className="size-4" />
                    <span>Pengaturan Akun</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false)
                      loginAs('guru', 'Andi Pratama', 'andi.pratama@brainwall.id')
                      showToast('Beralih ke Ruang Guru (Andi Pratama).')
                      navigate('/teacher')
                    }}
                    className="mt-1 flex w-full items-center gap-3 rounded-[8px] px-3.5 py-2.5 text-left font-display text-[13.5px] font-bold text-[#246bfd] hover:bg-[#eef4ff]"
                  >
                    <User className="size-4" />
                    <span>Beralih ke Ruang Guru</span>
                  </button>
                  <hr className="my-2 border-[#edf2fc]" />
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false)
                      openMascotDialog(
                        {
                          id: 'confirm-exit',
                          title: 'Yakin ingin keluar?',
                          message:
                            'Kamu akan keluar dari portal siswa dan kembali ke halaman masuk Brainwall.',
                          primaryLabel: 'Keluar',
                          secondaryLabel: 'Batal',
                          tone: 'blue',
                        },
                        () => {
                          logout()
                          showToast('Berhasil keluar dari akun siswa.')
                          navigate('/login')
                        },
                      )
                    }}
                    className="flex w-full items-center gap-3 rounded-[8px] px-3.5 py-2.5 text-left font-display text-[13.5px] font-bold text-[#ff4d6d] hover:bg-[#fff1f4]"
                  >
                    <LogOut className="size-4" />
                    <span>Keluar</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </header>

        <main className="relative z-10 mx-auto w-full max-w-[1220px] flex-1 px-5 pb-14 sm:px-8">
          {variant === 'pastel' && (
            <div className="mb-5 inline-flex h-[42px] items-center gap-2 rounded-full bg-white/75 px-5 font-display text-[13px] font-bold shadow-[0_4px_14px_rgba(17,116,255,0.06)]">
              <Home className="size-4 text-[#0e1f56]" />
              <span className="text-[#0e1f56]">Beranda</span>
              <ChevronRight className="size-3.5 text-[#7c92b8]" />
              <span className="text-[#0878ff]">{breadcrumb}</span>
            </div>
          )}

          {variant === 'pastel' && heroTitle && (
            <div className="relative mb-6">
              <img
                src={sparkleHeroSvg}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -top-6 left-[348px] z-20 hidden h-12 w-11 md:block"
              />
              <section
                className="relative overflow-hidden rounded-[22px] px-6 py-4 shadow-[0_10px_28px_rgba(17,116,255,0.08)] sm:px-8"
                style={{
                  backgroundImage: 'linear-gradient(95deg, #f9fcff 0%, #eff7ff 55%, #e0f3ff 100%)',
                }}
              >
                <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-5 py-1">
                    {heroLeading}
                    <div className="max-w-[580px]">
                      <h1 className="font-display text-[28px] font-extrabold leading-tight text-[#08245e] sm:text-[34px]">
                        {heroTitle}
                        {heroHighlight ? (
                          <>
                            {' '}
                            <span className="text-[#0878ff]">{heroHighlight}</span>
                          </>
                        ) : null}
                      </h1>
                      {heroSubtitle && (
                        <p className="mt-1.5 font-display text-[14px] font-medium text-[#436496] sm:text-[15px]">
                          {heroSubtitle}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-end gap-3 self-end">
                    <img
                      src={yukSemangatQuoteImg}
                      alt="Yuk, Semangat! Kamu pasti bisa!"
                      className="hidden h-[78px] w-auto self-center object-contain md:block"
                    />
                    <div className="-mb-4 flex items-end -space-x-3">
                      <img
                        src={boyWinkingImg}
                        alt="Maskot siswa laki-laki"
                        className="h-[106px] w-[86px] object-contain drop-shadow"
                      />
                      <img
                        src={girlWinkingImg}
                        alt="Maskot siswa perempuan"
                        className="h-[96px] w-[92px] object-contain drop-shadow"
                      />
                    </div>
                  </div>
                </div>
              </section>
            </div>
          )}

          {children}
        </main>
      </div>
    </div>
  )
}
