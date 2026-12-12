import { useState, type ComponentType, type SVGProps, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ChevronDown, GraduationCap, HelpCircle, LayoutGrid, LogOut, Menu, Settings, X } from 'lucide-react'
import boySmilingBust from '@/assets/dashboard/boy-smiling-bust.png'
import boyTabletSvg from '@/assets/dashboard/boy-tablet.svg'
import sidebarLightbulbSvg from '@/assets/dashboard/sidebar-lightbulb.svg'
import { BrainwallLogo } from '@/components/brand/BrainwallLogo'
import { ClassPageBackdrop } from '@/components/teacher/ClassPageBackdrop'
import {
  DEFAULT_NOTIFICATIONS,
  HeaderNotificationsDropdown,
} from '@/components/layout/HeaderNotificationsDropdown'
import {
  IconAnalitik,
  IconBeranda,
  IconClassBell,
  IconHeadset,
  IconKuisKelas,
  IconKuisSaya,
  IconMateriSaya,
  IconPengaturan,
  IconSesiKelas,
} from '@/components/teacher/FigmaIcons'
import { usePreview } from '@/context/PreviewContext'

interface SidebarItem {
  label: string
  to: string
  icon: ComponentType<SVGProps<SVGSVGElement>>
}

const PRIMARY_MENU: SidebarItem[] = [
  { label: 'Beranda', to: '/teacher', icon: IconBeranda },
  { label: 'Kuis Saya', to: '/teacher/quizzes', icon: IconKuisSaya },
  { label: 'Materi Saya', to: '/teacher/materials', icon: IconMateriSaya },
  { label: 'Sesi Kelas', to: '/teacher/sessions', icon: IconSesiKelas },
  { label: 'Hasil & Analitik', to: '/teacher/analytics', icon: IconAnalitik },
  { label: 'Kuis kelas', to: '/teacher/class-quizzes', icon: IconKuisKelas },
]

interface TeacherLayoutProps {
  children: ReactNode
  breadcrumb?: string
  backdrop?: ReactNode
  transparentHeader?: boolean
  showNotificationBell?: boolean
  solidAvatar?: boolean
}

export function TeacherLayout({
  children,
  breadcrumb,
  backdrop = <ClassPageBackdrop />,
  transparentHeader = true,
  showNotificationBell = true,
  solidAvatar = false,
}: TeacherLayoutProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, loginAs, logout, showToast, openMascotDialog } = usePreview()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [notifications, setNotifications] = useState(DEFAULT_NOTIFICATIONS)
  const unreadCount = notifications.filter((n) => n.unread).length

  const displayName = user?.name || 'Andi Pratama'
  const initials = user?.initials || 'AP'

  const sidebarContent = (
    <div className="flex min-h-full w-[224px] flex-col justify-between bg-surface px-4 pb-6 pt-7">
      <div>
        <div className="px-1">
          <BrainwallLogo variant="sidebar" to="/" />
        </div>

        <nav aria-label="Menu utama guru" className="mt-8 space-y-1">
          {PRIMARY_MENU.map((item) => {
            const Icon = item.icon
            const active =
              item.to === '/teacher'
                ? location.pathname === '/teacher'
                : item.to === '/teacher/sessions'
                  ? location.pathname.startsWith('/teacher/sessions')
                  : location.pathname.startsWith(item.to)
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setDrawerOpen(false)}
                className={`relative flex h-[44px] items-center gap-3 rounded-[12px] pl-4 pr-3 font-display text-[14px] font-semibold transition-colors ${
                  active
                    ? 'bg-[#eef3ff] text-[#2866ff] shadow-[0_3px_10px_rgba(40,102,255,0.08)]'
                    : 'text-[#394162] hover:bg-[#f2f5ff] hover:text-ink-dash'
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-1.5 top-1/2 h-[22px] w-[3px] -translate-y-1/2 rounded-full bg-[#2866ff]"
                  />
                )}
                <Icon className={`size-[19px] shrink-0 ${active ? 'text-[#2866ff]' : 'text-[#4c567a]'}`} />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>

        <div className="mt-6">
          <p className="px-3 font-display text-[10px] font-bold uppercase tracking-wider text-[#697693]">
            LAINNYA
          </p>
          <Link
            to="/teacher/settings"
            onClick={() => setDrawerOpen(false)}
            className={`relative mt-2 flex h-[44px] items-center gap-3 rounded-[12px] pl-4 pr-3 font-display text-[14px] font-semibold transition-colors ${
              location.pathname.startsWith('/teacher/settings')
                ? 'bg-[#eef3ff] text-[#2866ff] shadow-[0_3px_10px_rgba(40,102,255,0.08)]'
                : 'text-[#394162] hover:bg-[#f2f5ff] hover:text-ink-dash'
            }`}
          >
            {location.pathname.startsWith('/teacher/settings') && (
              <span
                aria-hidden="true"
                className="absolute left-1.5 top-1/2 h-[22px] w-[3px] -translate-y-1/2 rounded-full bg-[#2866ff]"
              />
            )}
            <IconPengaturan
              className={`size-[19px] shrink-0 ${
                location.pathname.startsWith('/teacher/settings') ? 'text-[#2866ff]' : 'text-[#4c567a]'
              }`}
            />
            <span>Pengaturan</span>
          </Link>
        </div>
      </div>

      <div className="mt-12">
        <div className="relative z-0 mx-auto flex h-[171px] w-[190px] items-end justify-center">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-[24px] top-[-18px] h-[94px] w-[44px] rotate-[36deg] rounded-full bg-[#e3ebfd]"
          />
          <img
            src={sidebarLightbulbSvg}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute right-[4px] top-[-44px] h-[52px] w-[48px] object-contain"
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="pointer-events-none absolute right-[2px] top-[34px] size-[24px] text-[#ffcf64]"
            fill="currentColor"
          >
            <path d="M12 2L14.6 9.4L22 12L14.6 14.6L12 22L9.4 14.6L2 12L9.4 9.4L12 2Z" />
          </svg>
          <img
            src={boyTabletSvg}
            alt="Ilustrasi siswa Brainwall"
            className="relative z-10 h-[171px] w-[166px] object-contain"
          />
        </div>
        <div
          className="relative z-10 -mt-[9px] rounded-[20px] px-[16px] pb-[16px] pt-[21px] shadow-[0_3px_14px_rgba(70,90,161,0.08)]"
          style={{ backgroundImage: 'linear-gradient(160deg, #fbfcff 0%, #eef2ff 100%)' }}
        >
          <div className="px-[10px] text-left">
            <p className="whitespace-nowrap font-display text-[15.5px] font-bold leading-[1.3] text-[#101b51]">
              Belajar jadi seru.
            </p>
            <p className="mt-2 max-w-[132px] font-display text-[13px] font-medium leading-[1.45] text-[#646d98]">
              Satu ide, tujuh cara bermain bersama siswa.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              openMascotDialog({
                id: 'tips',
                title: 'Pusat Bantuan Brainwall',
                message:
                  'Salin Kode Sesi 6 karakter untuk dibagikan ke siswa, lalu pantau progres dan analitik kelas secara langsung di Ruang Guru.',
                primaryLabel: 'Mengerti',
                tone: 'amber',
              })
            }
            className="mt-4 flex h-[44px] w-full items-center justify-center gap-2 rounded-[14px] bg-gradient-to-r from-[#2866ff] to-[#1b54f5] font-display text-[13.5px] font-bold text-white shadow-[0_6px_14px_rgba(40,102,255,0.28)] transition-opacity hover:opacity-95"
          >
            <IconHeadset className="size-[18px] shrink-0 text-white" />
            <span>Pusat bantuan</span>
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-dvh bg-surface-dash">
      {/* Desktop Sidebar */}
      <aside className="hidden shrink-0 border-r border-border-dash/60 bg-surface lg:block">
        <div className="sticky top-0 h-dvh overflow-y-auto">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-ink-dash/30 backdrop-blur-[1px]"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative z-10 h-full overflow-y-auto bg-surface shadow-xl">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Tutup menu samping"
              className="absolute right-3 top-3 rounded-lg p-1.5 text-ink-muted hover:bg-brand-tint"
            >
              <X className="size-5" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="relative flex min-w-0 flex-1 flex-col overflow-x-clip">
        {backdrop}

        {(userMenuOpen || notifOpen) && (
          <button
            type="button"
            aria-label="Tutup menu pop-up"
            onClick={() => {
              setUserMenuOpen(false)
              setNotifOpen(false)
            }}
            className="fixed inset-0 z-30 cursor-default bg-transparent"
          />
        )}

        <header
          className={`relative z-40 flex h-[72px] items-center justify-between gap-4 px-4 sm:px-8 lg:px-10 ${
            transparentHeader
              ? 'border-b border-transparent bg-transparent'
              : 'border-b border-border-dash/50 bg-surface/80 backdrop-blur-sm'
          }`}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka menu navigasi guru"
              className="inline-flex size-10 items-center justify-center rounded-md border border-border-dash bg-surface text-ink-dash lg:hidden"
            >
              <Menu className="size-5" />
            </button>
            {breadcrumb && (
              <p className="hidden font-display text-[14px] font-semibold text-[#3457aa] sm:block lg:text-[15px]">
                {breadcrumb}
              </p>
            )}
          </div>

          <div className="relative ml-auto flex items-center gap-3">
            {showNotificationBell && (
              <button
                type="button"
                onClick={() => {
                  setUserMenuOpen(false)
                  setNotifOpen((prev) => !prev)
                }}
                aria-label="Notifikasi kelas"
                className="relative inline-flex size-[42px] items-center justify-center rounded-full bg-[#f5f7ff] text-[#122879] shadow-[0_2px_8px_rgba(18,40,121,0.06)] transition-colors hover:bg-[#eaf0ff] sm:size-[46px]"
              >
                <IconClassBell className="size-[21px]" />
                {unreadCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-[#ff576b] font-display text-[10px] font-extrabold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setNotifOpen(false)
                setUserMenuOpen((prev) => !prev)
              }}
              className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-2 transition-colors hover:bg-surface/70"
            >
              <img
                src={boySmilingBust}
                alt={initials}
                className={`rounded-full bg-[#dfeaff] object-cover ${
                  solidAvatar ? 'size-[42px] sm:size-[46px]' : 'size-[36px]'
                }`}
              />
              <div className="hidden text-left leading-tight sm:block">
                <p className="font-display text-[14px] font-bold text-[#24225d]">{displayName}</p>
                <p className="font-display text-[11px] font-medium text-[#6c7fa3]">Guru</p>
              </div>
              <ChevronDown className="hidden size-3.5 text-[#6c7fa3] sm:block" />
            </button>

            {notifOpen && (
              <HeaderNotificationsDropdown
                items={notifications}
                viewAllPath="/teacher/analytics"
                onMarkAllRead={() => {
                  setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
                  showToast('Semua notifikasi kelas ditandai sudah dibaca.')
                }}
                onClose={() => setNotifOpen(false)}
              />
            )}

            {userMenuOpen && (
              <div className="absolute right-0 top-[58px] z-50 w-[252px] rounded-[14px] border border-[#dce7ff] bg-white p-2.5 shadow-[0_22px_48px_rgba(16,38,120,0.22)]">
                <div className="mb-2 border-b border-[#edf2fc] px-3 pb-2.5 pt-1">
                  <p className="truncate font-display text-[13.5px] font-bold text-[#102678]">
                    {displayName}
                  </p>
                  <p className="truncate font-display text-[11px] font-semibold text-[#6c7fa3]">
                    {user?.email || 'andi.pratama@brainwall.id'} • Guru
                  </p>
                </div>
                <Link
                  to="/teacher"
                  onClick={() => setUserMenuOpen(false)}
                  className="flex items-center gap-3 rounded-[10px] bg-[#eaf2ff] px-3.5 py-2.5 font-display text-[13.5px] font-bold text-[#246bfd]"
                >
                  <LayoutGrid className="size-4" />
                  <span>Dashboard Guru</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen(false)
                    loginAs('siswa', 'Nadia Azzahra', 'nadia.siswa@brainwall.id')
                    showToast('Beralih ke Mode Murid (Nadia Azzahra).')
                    navigate('/portal')
                  }}
                  className="mt-1 flex w-full items-center gap-3 rounded-[10px] px-3.5 py-2.5 text-left font-display text-[13.5px] font-bold text-[#102678] hover:bg-[#f4f7ff]"
                >
                  <GraduationCap className="size-4 text-[#246bfd]" />
                  <span>Beralih ke Mode Murid</span>
                </button>
                <Link
                  to="/teacher/settings"
                  onClick={() => setUserMenuOpen(false)}
                  className="mt-1 flex items-center gap-3 rounded-[10px] px-3.5 py-2.5 font-display text-[13.5px] font-bold text-[#102678] hover:bg-[#f4f7ff]"
                >
                  <Settings className="size-4" />
                  <span>Pengaturan Akun</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen(false)
                    openMascotDialog({
                      id: 'tips',
                      title: 'Bantuan & Panduan Guru',
                      message:
                        'Kelola Wadah Materi Belajar, buat 7 mode Game Quiz, dan buka Sesi Kelas untuk melihat jawaban siswa secara langsung.',
                      primaryLabel: 'Siap, Mengerti',
                      tone: 'amber',
                    })
                  }}
                  className="mt-1 flex w-full items-center gap-3 rounded-[12px] px-3.5 py-2.5 text-left font-display text-[14px] font-bold text-[#102678] hover:bg-[#f4f7ff]"
                >
                  <HelpCircle className="size-4" />
                  <span>Bantuan &amp; Panduan</span>
                </button>
                <hr className="my-2 border-[#edf2fc]" />
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen(false)
                    openMascotDialog(
                      {
                        id: 'confirm-exit',
                        title: 'Yakin ingin keluar?',
                        message:
                          'Sesi ruang guru akan diakhiri. Pastikan seluruh perubahan materi atau kuis sudah tersimpan.',
                        primaryLabel: 'Keluar',
                        secondaryLabel: 'Batal',
                        tone: 'blue',
                      },
                      () => {
                        logout()
                        showToast('Keluar dari akun demo guru.')
                        navigate('/login')
                      },
                    )
                  }}
                  className="flex w-full items-center gap-3 rounded-[12px] px-3.5 py-2.5 text-left font-display text-[14px] font-bold text-[#ff4d6d] hover:bg-[#fff1f4]"
                >
                  <LogOut className="size-4" />
                  <span>Keluar</span>
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="relative z-10 flex-1 px-4 pb-10 sm:px-8 lg:px-10">{children}</main>
      </div>
    </div>
  )
}
