import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Icon } from '@iconify/react'
import registerHeroImg from '@/assets/auth/register-image.jpg'
import {
  AuthCheckbox,
  AuthPasswordField,
  AuthSplitLayout,
  AuthSubmitButton,
  AuthTextField,
} from '@/components/auth/AuthSplitLayout'
import { usePreview } from '@/context/PreviewContext'

function getPasswordStrength(pw: string) {
  if (!pw) return { score: 0, label: '', color: 'bg-[#e2eaf6]', textColor: 'text-[#7b8dab]' }
  let score = 0
  if (pw.length >= 8) score += 1
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1
  if (/\d/.test(pw)) score += 1
  if (/[^A-Za-z0-9]/.test(pw)) score += 1

  const levels = [
    { label: 'Terlalu pendek', color: 'bg-[#ff4d6d]', textColor: 'text-[#e03152]' },
    { label: 'Lemah', color: 'bg-[#ff8a3d]', textColor: 'text-[#d9691c]' },
    { label: 'Cukup', color: 'bg-[#f5b935]', textColor: 'text-[#b7810c]' },
    { label: 'Kuat', color: 'bg-[#27beab]', textColor: 'text-[#159383]' },
    { label: 'Sangat kuat', color: 'bg-[#1c64f2]', textColor: 'text-[#1c64f2]' },
  ] as const

  const tier = levels[score] ?? levels[0]
  return { score: Math.max(1, score), ...tier }
}

export function RegisterPage() {
  const navigate = useNavigate()
  const { registerAccount, loginAs, showToast } = usePreview()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [agreed, setAgreed] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [invalidField, setInvalidField] = useState<string | null>(null)
  const [shakeKey, setShakeKey] = useState(0)

  const timerRef = useRef<number | null>(null)
  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  const strength = useMemo(() => getPasswordStrength(password), [password])
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword
  const passwordsMismatch = confirmPassword.length > 0 && password !== confirmPassword

  const triggerError = (field: string, msg: string) => {
    setInvalidField(field)
    setErrorMessage(msg)
    setShakeKey((k) => k + 1)
    showToast(msg)
  }

  const clearError = () => {
    if (errorMessage) setErrorMessage(null)
    if (invalidField) setInvalidField(null)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()

    const trimmedName = fullName.trim()
    const trimmedEmail = email.trim()

    if (!trimmedName) {
      triggerError('name', 'Masukkan nama lengkap kamu terlebih dahulu.')
      return
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      triggerError('email', 'Masukkan alamat email yang valid.')
      return
    }
    if (password.length < 8) {
      triggerError('password', 'Password minimal harus terdiri dari 8 karakter.')
      return
    }
    if (password !== confirmPassword) {
      triggerError('confirm', 'Konfirmasi password tidak cocok.')
      return
    }
    if (!agreed) {
      triggerError('agree', 'Centang persetujuan Syarat & Ketentuan terlebih dahulu.')
      return
    }

    setIsSubmitting(true)
    timerRef.current = window.setTimeout(() => {
      registerAccount('siswa', trimmedName, trimmedEmail)
      loginAs('siswa', trimmedName, trimmedEmail)
      showToast(`Akun siswa ${trimmedName} berhasil dibuat!`)
      navigate('/portal')
    }, 550)
  }

  const handleGoogleRegister = () => {
    setIsSubmitting(true)
    timerRef.current = window.setTimeout(() => {
      registerAccount('siswa', 'Nadia Azzahra', 'nadia.siswa@brainwall.id')
      loginAs('siswa', 'Nadia Azzahra', 'nadia.siswa@brainwall.id')
      showToast('Pendaftaran dengan Google berhasil (mode preview).')
      navigate('/portal')
    }, 450)
  }

  return (
    <AuthSplitLayout
      heroImage={registerHeroImg}
      heroImageAlt="Ilustrasi Brainwall untuk pendaftaran akun siswa"
      heroTitleLine1="Rasa ingin tahu."
      heroTitleLine2="Awal hal-hal hebat."
      heroSubtitle="Kuis seru, pengetahuan baru, dan pencapaian menanti langkah pertamamu."
      title="Daftar akun siswa"
      subtitle="Buat akun dan temukan cara belajar yang lebih seru."
      googleLabel="Daftar dengan Google"
      dividerLabel="atau daftar dengan email"
      onGoogleClick={handleGoogleRegister}
      onSubmit={handleSubmit}
      isSubmitting={isSubmitting}
      shakeKey={shakeKey}
      errorMessage={errorMessage}
      footer={
        <>
          Sudah punya akun?{' '}
          <Link to="/login" className="font-bold text-[#1c64f2] hover:underline">
            Masuk di sini
          </Link>
        </>
      }
    >
      <AuthTextField
        id="register-name"
        label="Nama lengkap"
        value={fullName}
        onChange={(v) => {
          setFullName(v)
          clearError()
        }}
        placeholder="Masukkan nama lengkap"
        autoComplete="name"
        hasError={invalidField === 'name'}
      />

      <AuthTextField
        id="register-email"
        label="Email"
        type="email"
        value={email}
        onChange={(v) => {
          setEmail(v)
          clearError()
        }}
        placeholder="nama@email.com"
        autoComplete="email"
        hasError={invalidField === 'email'}
      />

      <AuthPasswordField
        id="register-password"
        label="Password"
        value={password}
        onChange={(v) => {
          setPassword(v)
          clearError()
        }}
        placeholder="Minimal 8 karakter"
        autoComplete="new-password"
        hasError={invalidField === 'password'}
        hint={
          password.length > 0 && (
            <div className="mt-2 space-y-1">
              <div className="grid grid-cols-4 gap-1.5">
                {[1, 2, 3, 4].map((step) => (
                  <span
                    key={step}
                    className={`h-1 rounded-full transition-all duration-300 ${
                      step <= strength.score ? strength.color : 'bg-[#e6eef8]'
                    }`}
                  />
                ))}
              </div>
              <p className={`font-display text-[11.5px] font-bold ${strength.textColor}`}>
                Kekuatan password: {strength.label}
              </p>
            </div>
          )
        }
      />

      <AuthPasswordField
        id="register-confirm-password"
        label="Konfirmasi password"
        value={confirmPassword}
        onChange={(v) => {
          setConfirmPassword(v)
          clearError()
        }}
        placeholder="Ulangi password"
        autoComplete="new-password"
        hasError={invalidField === 'confirm' || passwordsMismatch}
        hint={
          confirmPassword.length > 0 && (
            <p
              className={`mt-1.5 flex items-center gap-1.5 font-display text-[11.5px] font-bold transition-colors ${
                passwordsMatch ? 'text-[#159383]' : 'text-[#e03152]'
              }`}
            >
              <Icon
                icon={passwordsMatch ? 'lucide:check-circle-2' : 'lucide:x-circle'}
                className="size-3.5 shrink-0"
              />
              <span>{passwordsMatch ? 'Password cocok' : 'Password belum cocok'}</span>
            </p>
          )
        }
      />

      <div className="pt-0.5">
        <AuthCheckbox
          id="register-agree"
          checked={agreed}
          onChange={(v) => {
            setAgreed(v)
            clearError()
          }}
          label="Saya setuju dengan Syarat & Ketentuan dan Kebijakan Privasi."
        />
      </div>

      <AuthSubmitButton
        label="Daftar sebagai siswa"
        loadingLabel="Membuat akun..."
        isSubmitting={isSubmitting}
      />
    </AuthSplitLayout>
  )
}
