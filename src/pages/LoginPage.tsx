import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import loginHeroImg from '@/assets/auth/login-image.jpg'
import {
  AuthCheckbox,
  AuthPasswordField,
  AuthSplitLayout,
  AuthSubmitButton,
  AuthTextField,
} from '@/components/auth/AuthSplitLayout'
import { usePreview } from '@/context/PreviewContext'

export function LoginPage() {
  const navigate = useNavigate()
  const { registeredAccount, loginAs, showToast } = usePreview()

  const [identity, setIdentity] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(true)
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

    const trimmedIdentity = identity.trim()
    if (!trimmedIdentity) {
      triggerError('identity', 'Masukkan email atau nomor HP terlebih dahulu.')
      return
    }
    if (!password) {
      triggerError('password', 'Masukkan password kamu terlebih dahulu.')
      return
    }

    setIsSubmitting(true)
    timerRef.current = window.setTimeout(() => {
      const matchesRegisteredStudent =
        registeredAccount &&
        registeredAccount.email.toLowerCase() === trimmedIdentity.toLowerCase()

      if (matchesRegisteredStudent) {
        loginAs(registeredAccount.role, registeredAccount.name, registeredAccount.email)
        showToast(`Selamat datang kembali, ${registeredAccount.name}!`)
        navigate(registeredAccount.role === 'guru' ? '/teacher' : '/portal')
        return
      }

      const isStudentHint = trimmedIdentity.toLowerCase().includes('siswa')
      if (isStudentHint) {
        loginAs('siswa', 'Nadia Azzahra', trimmedIdentity)
        showToast('Berhasil masuk sebagai Nadia Azzahra (Siswa).')
        navigate('/portal')
        return
      }

      loginAs('guru', 'Andi Pratama', trimmedIdentity)
      showToast('Berhasil masuk sebagai Andi Pratama (Guru).')
      navigate('/teacher')
    }, 550)
  }

  const handleGoogleLogin = () => {
    setIsSubmitting(true)
    timerRef.current = window.setTimeout(() => {
      loginAs('guru', 'Andi Pratama', 'andi.pratama@brainwall.id')
      showToast('Login preview dengan Google berhasil.')
      navigate('/teacher')
    }, 450)
  }

  return (
    <AuthSplitLayout
      heroImage={loginHeroImg}
      heroImageAlt="Ilustrasi Brainwall untuk halaman masuk"
      heroTitleLine1="Belajar sedikit."
      heroTitleLine2="Bertumbuh setiap hari."
      heroSubtitle="Jelajahi kuis seru dan ubah rasa ingin tahu menjadi pencapaian bersama Brainwall."
      title="Selamat datang kembali!"
      subtitle="Masuk untuk melanjutkan perjalanan belajarmu dan raih lebih banyak pencapaian."
      googleLabel="Masuk dengan Google"
      dividerLabel="atau masuk dengan email"
      onGoogleClick={handleGoogleLogin}
      onSubmit={handleSubmit}
      isSubmitting={isSubmitting}
      shakeKey={shakeKey}
      errorMessage={errorMessage}
      footer={
        <>
          Belum punya akun?{' '}
          <Link to="/register" className="font-bold text-[#1c64f2] hover:underline">
            Daftar sekarang
          </Link>
        </>
      }
    >
      <AuthTextField
        id="login-identity"
        label="Email atau nomor HP"
        value={identity}
        onChange={(v) => {
          setIdentity(v)
          clearError()
        }}
        placeholder="Masukkan email atau nomor HP"
        autoComplete="username"
        hasError={invalidField === 'identity'}
      />

      <AuthPasswordField
        id="login-password"
        label="Password"
        value={password}
        onChange={(v) => {
          setPassword(v)
          clearError()
        }}
        placeholder="Masukkan password"
        autoComplete="current-password"
        hasError={invalidField === 'password'}
      />

      <div className="flex items-center justify-between pt-0.5">
        <AuthCheckbox
          id="login-remember"
          checked={rememberMe}
          onChange={setRememberMe}
          label="Ingat saya"
        />

        <button
          type="button"
          onClick={() =>
            showToast('Reset password akan mengirim tautan pemulihan di versi penuh.')
          }
          className="font-display text-[12.5px] font-bold text-[#1c64f2] hover:underline"
        >
          Lupa password?
        </button>
      </div>

      <AuthSubmitButton
        label="Masuk"
        loadingLabel="Sedang masuk..."
        isSubmitting={isSubmitting}
      />
    </AuthSplitLayout>
  )
}
