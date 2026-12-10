import { useState, type FormEvent } from 'react'
import { BookOpen, CreditCard, Info, ShieldCheck, User, X } from 'lucide-react'
import logoBrainwallSvg from '@/components/brand/logo-brainwall.svg'
import glossySet1Img from '@/assets/portal/glossy-set-1.png'
import glossySet4Img from '@/assets/portal/glossy-set-4.png'
import goldenTrophyImg from '@/assets/portal/golden-trophy.png'
import profileBellSvg from '@/assets/portal/icons/profile-bell.svg'
import profileCameraSvg from '@/assets/portal/icons/profile-camera.svg'
import profileLockSvg from '@/assets/portal/icons/profile-lock.svg'
import profilePhotoSvg from '@/assets/portal/icons/profile-photo.svg'
import profileShieldSvg from '@/assets/portal/icons/profile-shield.svg'
import raisedFlameImg from '@/assets/portal/raised-flame.png'
import { StudentPortalLayout } from '@/components/portal/StudentPortalLayout'
import { useAppData } from '@/context/AppDataContext'
import { usePreview } from '@/context/PreviewContext'

export function PortalProfilePage() {
  const { user, loginAs, showToast } = usePreview()
  const { classes, studentXp, unlockedBadgeIds } = useAppData()
  const [notifEnabled, setNotifEnabled] = useState(true)
  const [profileName, setProfileName] = useState(user?.name || 'Nadia Azzahra')
  const [profileClass, setProfileClass] = useState(classes[0]?.name || 'Kelas X Informatika')
  const [profileBio, setProfileBio] = useState(
    'Belajar konsisten tiap hari lewat Wadah Materi dan Game Quiz Brainwall!',
  )
  const [editProfileOpen, setEditProfileOpen] = useState(false)
  const [passwordOpen, setPasswordOpen] = useState(false)
  const [privacyOpen, setPrivacyOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [newPass, setNewPass] = useState('')
  const [confirmPass, setConfirmPass] = useState('')

  const initials = (profileName || 'NA')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('')

  const accountItems = [
    {
      label: 'Ubah Profil & Foto',
      iconSvg: profilePhotoSvg,
      onClick: () => setEditProfileOpen(true),
    },
    {
      label: 'Ubah Password',
      iconSvg: profileLockSvg,
      onClick: () => setPasswordOpen(true),
    },
    {
      label: notifEnabled ? 'Notifikasi (Aktif)' : 'Notifikasi (Nonaktif)',
      iconSvg: profileBellSvg,
      onClick: () => {
        setNotifEnabled((v) => !v)
        showToast(`Notifikasi ${!notifEnabled ? 'diaktifkan' : 'dinonaktifkan'}`)
      },
    },
    {
      label: 'Privasi & Keamanan',
      iconSvg: profileShieldSvg,
      onClick: () => setPrivacyOpen(true),
    },
  ]

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault()
    loginAs('siswa', profileName.trim() || 'Nadia Azzahra', user?.email || 'nadia.siswa@brainwall.id')
    setEditProfileOpen(false)
    showToast('Profil siswa berhasil diperbarui.')
  }

  const handleSavePassword = (e: FormEvent) => {
    e.preventDefault()
    if (newPass.length < 6) {
      showToast('Kata sandi minimal 6 karakter.')
      return
    }
    if (newPass !== confirmPass) {
      showToast('Konfirmasi kata sandi tidak cocok.')
      return
    }
    setPasswordOpen(false)
    setNewPass('')
    setConfirmPass('')
    showToast('Kata sandi akun berhasil diperbarui.')
  }

  const profileHeroAvatar = (
    <button
      type="button"
      onClick={() => setEditProfileOpen(true)}
      aria-label="Ubah profil siswa"
      className="relative flex size-[84px] shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#729fff] to-[#4184ff] p-[6px] shadow-[0_8px_20px_rgba(36,107,252,0.22)] transition-transform hover:scale-105"
    >
      <span className="flex size-full items-center justify-center rounded-full bg-[#246bfc] font-display text-[22px] font-extrabold text-white">
        {initials}
      </span>
      <span className="absolute bottom-0 right-0 flex size-[26px] items-center justify-center rounded-full border border-[#e3ecff] bg-white shadow-xs">
        <img src={profileCameraSvg} alt="" aria-hidden="true" className="h-3.5 w-4" />
      </span>
    </button>
  )

  return (
    <StudentPortalLayout
      breadcrumb="Profil Saya"
      heroTitle="Profil Saya"
      heroSubtitle="Belajar lebih baik untuk masa depan yang lebih cerah!!."
      heroLeading={profileHeroAvatar}
    >
      <div className="grid items-start gap-5 lg:grid-cols-[534px_minmax(0,1fr)]">
        {/* Left Column */}
        <div className="flex flex-col gap-5">
          <section className="rounded-[20px] bg-white p-6 shadow-[0_8px_22px_rgba(17,24,95,0.05)]">
            <div className="flex items-start justify-between gap-4 border-b border-[#edf0f4] pb-4">
              <div>
                <h2 className="font-display text-[20px] font-extrabold text-[#14233e]">
                  Informasi Profil
                </h2>
                <p className="font-display text-[12px] font-medium text-[#64738b]">
                  Data diri dan informasi akademik
                </p>
              </div>
              <span className="flex size-[44px] items-center justify-center rounded-[10px] bg-[#edf3ff] font-display text-[15px] font-extrabold text-[#246bfc]">
                {initials}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4">
              <div>
                <p className="inline-flex items-center gap-1.5 font-display text-[12px] font-semibold text-[#64738b]">
                  <User className="size-3.5 fill-[#246bfc] text-[#246bfc]" />
                  <span>Nama Lengkap</span>
                </p>
                <p className="mt-1 font-display text-[15px] font-bold text-[#172b4d]">
                  {profileName}
                </p>
              </div>
              <div>
                <p className="inline-flex items-center gap-1.5 font-display text-[12px] font-semibold text-[#64738b]">
                  <CreditCard className="size-3.5 text-[#246bfc]" />
                  <span>NIS</span>
                </p>
                <p className="mt-1 font-display text-[15px] font-bold text-[#172b4d]">20260418</p>
              </div>
              <div>
                <p className="inline-flex items-center gap-1.5 font-display text-[12px] font-semibold text-[#64738b]">
                  <User className="size-3.5 fill-[#1761ff] text-[#1761ff]" />
                  <span>Kelas Utama</span>
                </p>
                <p className="mt-1 font-display text-[15px] font-bold text-[#172b4d]">
                  {profileClass}
                </p>
              </div>
              <div>
                <p className="inline-flex items-center gap-1.5 font-display text-[12px] font-semibold text-[#64738b]">
                  <BookOpen className="size-3.5 text-[#246bfc]" />
                  <span>Fokus Belajar</span>
                </p>
                <p className="mt-1 font-display text-[15px] font-bold text-[#172b4d]">Informatika &amp; IPA</p>
              </div>
            </div>

            <div className="mt-5 rounded-[10px] bg-[#f4f7ff] px-4 py-3">
              <p className="font-display text-[11px] font-bold text-[#47638c]">Bio</p>
              <p className="mt-0.5 font-display text-[13px] font-semibold text-[#334b70]">
                {profileBio}
              </p>
            </div>
          </section>

          <section className="rounded-[20px] bg-white p-6 shadow-[0_8px_22px_rgba(17,24,95,0.05)]">
            <h2 className="font-display text-[20px] font-extrabold text-[#14233e]">
              Pengaturan Akun
            </h2>
            <p className="font-display text-[12px] font-medium text-[#64738b]">
              Kelola akun, notifikasi, dan keamanan Anda.
            </p>

            <div className="mt-4 space-y-2.5">
              {accountItems.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.onClick}
                  className="flex h-[48px] w-full items-center justify-between rounded-[12px] border border-[#edf1f7] bg-white px-2.5 transition-colors hover:border-[#cddcff] hover:bg-[#f7faff]"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex size-9 items-center justify-center rounded-[10px] bg-[#edf3ff]">
                      <img src={item.iconSvg} alt="" aria-hidden="true" className="size-[20px]" />
                    </span>
                    <span className="font-display text-[14px] font-bold text-[#172b4d]">
                      {item.label}
                    </span>
                  </div>
                  <span className="pr-1 font-display text-[20px] text-[#798aa5]">›</span>
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column */}
        <div className="flex flex-col gap-5">
          <section className="rounded-[20px] bg-white p-6 shadow-[0_8px_22px_rgba(17,24,95,0.05)]">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-[12px] bg-[#edf3ff]">
                <span className="flex items-end gap-[3px]" aria-hidden="true">
                  <span className="h-2.5 w-1 rounded-xs bg-[#2163ff]" />
                  <span className="h-4 w-1 rounded-xs bg-[#2163ff]" />
                  <span className="h-5 w-1 rounded-xs bg-[#2163ff]" />
                </span>
              </span>
              <div>
                <h2 className="font-display text-[20px] font-extrabold text-[#14233e]">
                  Statistik Saya
                </h2>
                <p className="font-display text-[12px] font-medium text-[#64738b]">
                  Ringkasan pencapaian dan aktivitas belajar Anda.
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
              <div className="flex h-[104px] items-center gap-4 rounded-[16px] bg-[#edf3ff] px-4">
                <img
                  src={glossySet1Img}
                  alt="Total XP"
                  className="h-[72px] w-[50px] shrink-0 object-contain"
                />
                <div>
                  <p className="font-display text-[26px] font-extrabold leading-none text-[#172b4d]">
                    {studentXp.toLocaleString('id-ID')}
                  </p>
                  <p className="mt-1 font-display text-[13px] font-semibold text-[#526580]">
                    Total XP
                  </p>
                </div>
              </div>

              <div className="flex h-[104px] items-center gap-4 rounded-[16px] bg-[#fffaee] px-4">
                <img
                  src={glossySet4Img}
                  alt="Badge Diperoleh"
                  className="h-[72px] w-[48px] shrink-0 object-contain"
                />
                <div>
                  <p className="font-display text-[26px] font-extrabold leading-none text-[#172b4d]">
                    {unlockedBadgeIds.length}
                  </p>
                  <p className="mt-1 font-display text-[13px] font-semibold text-[#526580]">
                    Badge Diperoleh
                  </p>
                </div>
              </div>

              <div className="flex h-[104px] items-center gap-4 rounded-[16px] bg-[#f7fafc] px-4">
                <img
                  src={goldenTrophyImg}
                  alt="Achievement"
                  className="h-[58px] w-[52px] shrink-0 object-contain"
                />
                <div>
                  <p className="font-display text-[26px] font-extrabold leading-none text-[#172b4d]">
                    12
                  </p>
                  <p className="mt-1 font-display text-[13px] font-semibold text-[#526580]">
                    Achievement
                  </p>
                </div>
              </div>

              <div className="flex h-[104px] items-center gap-4 rounded-[16px] bg-[#fff6f1] px-4">
                <img
                  src={raisedFlameImg}
                  alt="Learning Streak"
                  className="h-[62px] w-[48px] shrink-0 object-contain"
                />
                <div>
                  <p className="font-display text-[26px] font-extrabold leading-none text-[#172b4d]">
                    12 Hari
                  </p>
                  <p className="mt-1 font-display text-[13px] font-semibold text-[#526580]">
                    Learning Streak
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-[20px] bg-white p-6 shadow-[0_8px_22px_rgba(17,24,95,0.05)]">
            <div className="flex items-center gap-2.5">
              <span className="flex size-7 items-center justify-center rounded-full bg-[#1761ff] text-white">
                <Info className="size-4" />
              </span>
              <h2 className="font-display text-[20px] font-extrabold text-[#14233e]">
                Tentang Brainwall
              </h2>
            </div>

            <div className="mt-4 rounded-[12px] bg-[#fafafc] px-6 py-5 text-center">
              <div className="flex items-center justify-center">
                <img
                  src={logoBrainwallSvg}
                  alt="Brainwall — Learn • Play • Grow"
                  className="h-[56px] w-auto shrink-0 object-contain"
                />
              </div>
              <p className="mt-3.5 font-display text-[13px] leading-relaxed text-[#526580]">
                Platform pembelajaran interaktif berbasis gamifikasi untuk pengalaman belajar yang
                lebih seru dan bermakna.
              </p>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <span className="font-display text-[13px] font-medium text-[#64738b]">
                Versi Aplikasi
              </span>
              <span className="rounded-[7px] bg-[#edf3ff] px-3 py-1 font-display text-[12px] font-bold text-[#246bfc]">
                v1.0.0
              </span>
            </div>

            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              className="mt-4 flex h-[44px] w-full items-center justify-center rounded-[10px] bg-[#246bfc] font-display text-[14px] font-bold text-white hover:bg-[#1959df]"
            >
              Bantuan &amp; Dukungan
            </button>
          </section>
        </div>
      </div>

      {/* Modal Edit Profil */}
      {editProfileOpen && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b2157]/55 p-4">
          <form onSubmit={handleSaveProfile} className="w-full max-w-md rounded-[12px] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[18px] font-extrabold text-[#14233e]">Ubah Profil Siswa</h3>
              <button type="button" onClick={() => setEditProfileOpen(false)} className="rounded-[8px] p-1 text-[#64738b] hover:bg-[#f1f5f9]">
                <X className="size-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <div>
                <label
                  htmlFor="portal-profile-name-input"
                  className="font-display text-[12px] font-bold text-[#334155]"
                >
                  Nama Lengkap
                </label>
                <input
                  id="portal-profile-name-input"
                  type="text"
                  required
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="mt-1 h-[40px] w-full rounded-[8px] border border-[#dce8fc] px-3 font-display text-[13.5px] font-semibold text-[#172b4d]"
                />
              </div>
              <div>
                <label
                  htmlFor="portal-profile-class-select"
                  className="font-display text-[12px] font-bold text-[#334155]"
                >
                  Kelas Utama
                </label>
                <select
                  id="portal-profile-class-select"
                  value={profileClass}
                  onChange={(e) => setProfileClass(e.target.value)}
                  className="mt-1 h-[40px] w-full rounded-[8px] border border-[#dce8fc] bg-white px-3 font-display text-[13.5px] font-semibold text-[#172b4d]"
                >
                  {classes.map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="portal-profile-bio-input"
                  className="font-display text-[12px] font-bold text-[#334155]"
                >
                  Bio Singkat
                </label>
                <textarea
                  id="portal-profile-bio-input"
                  rows={2}
                  value={profileBio}
                  onChange={(e) => setProfileBio(e.target.value)}
                  className="mt-1 w-full rounded-[8px] border border-[#dce8fc] p-3 font-display text-[13px] text-[#172b4d]"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setEditProfileOpen(false)} className="h-[38px] rounded-[8px] bg-[#edf3ff] px-4 font-display text-[13px] font-bold text-[#246bfc]">
                Batal
              </button>
              <button type="submit" className="h-[38px] rounded-[8px] bg-[#246bfc] px-4 font-display text-[13px] font-bold text-white">
                Simpan Profil
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Ubah Password */}
      {passwordOpen && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b2157]/55 p-4">
          <form onSubmit={handleSavePassword} className="w-full max-w-md rounded-[12px] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[18px] font-extrabold text-[#14233e]">Ubah Kata Sandi</h3>
              <button type="button" onClick={() => setPasswordOpen(false)} className="rounded-[8px] p-1 text-[#64738b] hover:bg-[#f1f5f9]">
                <X className="size-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <div>
                <label
                  htmlFor="portal-password-new-input"
                  className="font-display text-[12px] font-bold text-[#334155]"
                >
                  Kata Sandi Baru
                </label>
                <input
                  id="portal-password-new-input"
                  type="password"
                  required
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="mt-1 h-[40px] w-full rounded-[8px] border border-[#dce8fc] px-3 font-display text-[13.5px] text-[#172b4d]"
                />
              </div>
              <div>
                <label
                  htmlFor="portal-password-confirm-input"
                  className="font-display text-[12px] font-bold text-[#334155]"
                >
                  Konfirmasi Kata Sandi
                </label>
                <input
                  id="portal-password-confirm-input"
                  type="password"
                  required
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  placeholder="Ulangi kata sandi baru"
                  className="mt-1 h-[40px] w-full rounded-[8px] border border-[#dce8fc] px-3 font-display text-[13.5px] text-[#172b4d]"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setPasswordOpen(false)} className="h-[38px] rounded-[8px] bg-[#edf3ff] px-4 font-display text-[13px] font-bold text-[#246bfc]">
                Batal
              </button>
              <button type="submit" className="h-[38px] rounded-[8px] bg-[#246bfc] px-4 font-display text-[13px] font-bold text-white">
                Simpan Kata Sandi
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Privasi & Bantuan */}
      {(privacyOpen || helpOpen) && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b2157]/55 p-4">
          <div className="w-full max-w-md rounded-[12px] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#14233e]">
                <ShieldCheck className="size-5 text-[#246bfc]" />
                <h3 className="font-display text-[18px] font-extrabold">
                  {privacyOpen ? 'Privasi & Keamanan Akun' : 'Pusat Bantuan Brainwall'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPrivacyOpen(false)
                  setHelpOpen(false)
                }}
                className="rounded-[8px] p-1 text-[#64738b] hover:bg-[#f1f5f9]"
              >
                <X className="size-4" />
              </button>
            </div>
            <p className="mt-3 font-display text-[13.5px] leading-relaxed text-[#475569]">
              {privacyOpen
                ? 'Akun siswa hanya membagikan skor, badge, dan progres kelas kepada guru pembimbing serta teman satu kelas di papan peringkat.'
                : 'Untuk memulai belajar, buka Wadah Materi di Beranda lalu uji pemahamanmu di 7 mode Game Quiz atau masukkan Kode Kelas / PIN Sesi dari gurumu.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setPrivacyOpen(false)
                setHelpOpen(false)
              }}
              className="mt-5 h-[40px] w-full rounded-[8px] bg-[#246bfc] font-display text-[13.5px] font-bold text-white"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </StudentPortalLayout>
  )
}
