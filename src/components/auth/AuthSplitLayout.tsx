import { useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '@iconify/react'
import { ArrowLeft } from 'lucide-react'
import logoGoogleSvg from '@/assets/auth/logo-google.svg'
import showPasswordSvg from '@/assets/auth/Tampilkan password.svg'
import { BrainwallLogo } from '@/components/brand/BrainwallLogo'

interface AuthSplitLayoutProps {
  heroImage: string
  heroImageAlt: string
  heroTitleLine1: string
  heroTitleLine2: string
  heroSubtitle: string
  title: string
  subtitle: string
  googleLabel: string
  dividerLabel: string
  onGoogleClick: () => void
  onSubmit: (e: FormEvent) => void
  isSubmitting?: boolean
  shakeKey?: number
  errorMessage?: string | null
  footer: ReactNode
  children: ReactNode
}

/** Shared split-screen authentication layout with Quicksand typography and entrance animations. */
export function AuthSplitLayout({
  heroImage,
  heroImageAlt,
  heroTitleLine1,
  heroTitleLine2,
  heroSubtitle,
  title,
  subtitle,
  googleLabel,
  dividerLabel,
  onGoogleClick,
  onSubmit,
  isSubmitting = false,
  shakeKey = 0,
  errorMessage,
  footer,
  children,
}: AuthSplitLayoutProps) {
  return (
    <div className="min-h-dvh bg-[#f8fbff] p-4 font-display lg:bg-white lg:p-5">
      <div className="mx-auto grid min-h-[calc(100dvh-2rem)] max-w-[1440px] items-center lg:min-h-[calc(100dvh-2.5rem)] lg:grid-cols-[46.5%_minmax(0,1fr)] lg:items-stretch lg:gap-10">
        {/* Left Visual Card (Desktop only) */}
        <section className="animate-auth-hero group relative hidden flex-col justify-between overflow-hidden rounded-[14px] p-9 lg:flex">
          <img
            src={heroImage}
            alt={heroImageAlt}
            className="pointer-events-none absolute inset-0 size-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.02]"
          />

          <div className="relative z-10">
            <BrainwallLogo variant="header" to="/" />
          </div>

          <div className="relative z-10 max-w-[440px]">
            <h2 className="font-display text-[36px] font-bold leading-[1.22] tracking-[-0.01em] text-[#0c2159]">
              {heroTitleLine1}
              <br />
              {heroTitleLine2}
            </h2>
            <p className="mt-3 font-display text-[14.5px] font-semibold leading-[1.55] text-[#4c6490]">
              {heroSubtitle}
            </p>
          </div>
        </section>

        {/* Right Form Panel */}
        <section className="flex flex-col items-center justify-center py-4 sm:px-4 lg:px-10">
          <div className="mb-5 flex w-full max-w-[450px] items-center justify-between gap-3 lg:mb-6">
            <div className="shrink-0 lg:hidden">
              <BrainwallLogo variant="header" to="/" />
            </div>
            <Link
              to="/"
              className="ml-auto inline-flex h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[10px] border border-[#dce5f3] bg-white px-3 font-display text-[12px] font-bold text-[#1d3a8a] shadow-2xs transition-colors hover:border-[#246bfd] hover:bg-[#f4f8ff] hover:text-[#246bfd] sm:px-3.5 sm:text-[12.5px]"
            >
              <ArrowLeft className="size-3.5 shrink-0" />
              <span className="sm:hidden">Beranda</span>
              <span className="hidden sm:inline">Kembali ke Beranda</span>
            </Link>
          </div>

          <div
            key={shakeKey > 0 ? `shake-${shakeKey}` : 'panel'}
            className={`w-full max-w-[450px] rounded-[8px] border border-[#dce5f3] bg-white p-5 shadow-[0_6px_20px_rgba(12,33,89,0.05)] sm:p-7 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none ${
              shakeKey > 0 ? 'animate-auth-shake' : 'animate-auth-panel'
            }`}
          >
            <div className="text-center">
              <h1 className="font-display text-[24px] font-bold leading-tight tracking-[-0.01em] text-[#0c2159] sm:text-[28px] lg:text-[32px]">
                {title}
              </h1>
              <p className="mt-2 font-display text-[13px] font-semibold leading-[1.55] text-[#6d7f9e] sm:text-[14px]">
                {subtitle}
              </p>
            </div>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={onGoogleClick}
              className="mt-6 flex h-[46px] w-full items-center justify-center gap-2 rounded-[10px] border border-[#dce5f3] bg-white font-display text-[14px] font-bold text-[#14255c] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#b9cde8] hover:bg-[#f8fbff] hover:shadow-sm active:translate-y-0 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-65"
            >
              <img src={logoGoogleSvg} alt="" className="h-[34px] w-auto shrink-0" />
              <span>{googleLabel}</span>
            </button>

            <div className="my-5 flex items-center gap-3">
              <span className="h-px flex-1 bg-[#e5ecf6]" />
              <span className="font-display text-[12px] font-semibold text-[#7b8dab]">
                {dividerLabel}
              </span>
              <span className="h-px flex-1 bg-[#e5ecf6]" />
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="mb-4 flex items-center gap-2.5 rounded-[10px] border border-[#ffd2da] bg-[#fff3f5] px-3.5 py-2.5 font-display text-[12.5px] font-bold text-[#d93052]"
              >
                <Icon icon="lucide:alert-circle" className="size-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={onSubmit} noValidate className="space-y-4">
              {children}
            </form>

            <div className="mt-5 text-center font-display text-[13px] font-semibold text-[#6d7f9e]">
              {footer}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

interface AuthTextFieldProps {
  id: string
  label: string
  type?: 'text' | 'email'
  value: string
  onChange: (value: string) => void
  placeholder: string
  autoComplete?: string
  hasError?: boolean
}

function getAuthInputClass(hasError: boolean, extraPadding = 'px-3.5') {
  return `h-[44px] w-full rounded-[8px] border bg-white ${extraPadding} font-display text-[13.5px] font-semibold text-[#0c2159] placeholder:font-medium placeholder:text-[#98a8c2] transition-all duration-200 focus:outline-none focus-visible:outline-none ${
    hasError
      ? 'border-[#ff4d6d] focus:border-[#ff4d6d] focus:shadow-[0_0_0_2px_rgba(255,77,109,0.14)]'
      : 'border-[#dbe5f2] hover:border-[#c3d4ec] focus:border-[#1c64f2] focus:shadow-[0_0_0_2px_rgba(28,100,242,0.10)]'
  }`
}

/** Standard labeled input field for auth forms with subtle focus shadow. */
export function AuthTextField({
  id,
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  autoComplete,
  hasError = false,
}: AuthTextFieldProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block font-display text-[12.5px] font-bold text-[#14255c]"
      >
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={hasError}
        className={getAuthInputClass(hasError)}
      />
    </div>
  )
}

interface AuthPasswordFieldProps {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  placeholder: string
  autoComplete?: string
  hasError?: boolean
  hint?: ReactNode
}

/** Labeled password input with animated show/hide toggle and optional helper hint. */
export function AuthPasswordField({
  id,
  label,
  value,
  onChange,
  placeholder,
  autoComplete,
  hasError = false,
  hint,
}: AuthPasswordFieldProps) {
  const [visible, setVisible] = useState(false)

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block font-display text-[12.5px] font-bold text-[#14255c]"
      >
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={hasError}
          className={getAuthInputClass(hasError, 'pl-3.5 pr-10')}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? 'Sembunyikan password' : 'Lihat password'}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-[#6994CE] opacity-85 transition-all duration-150 hover:bg-[#eef5ff] hover:opacity-100 active:scale-90"
        >
          {visible ? (
            <Icon icon="lucide:eye-off" className="size-[17px]" />
          ) : (
            <img src={showPasswordSvg} alt="" className="h-[19px] w-auto" />
          )}
        </button>
      </div>
      {hint}
    </div>
  )
}

interface AuthCheckboxProps {
  id: string
  checked: boolean
  onChange: (checked: boolean) => void
  label: ReactNode
}

/** Custom accessible blue checkbox with pop transition. */
export function AuthCheckbox({ id, checked, onChange, label }: AuthCheckboxProps) {
  return (
    <label htmlFor={id} className="inline-flex cursor-pointer items-center gap-2.5 select-none">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className={`inline-flex size-[17px] shrink-0 items-center justify-center rounded-[4px] border transition-all duration-200 active:scale-90 peer-focus-visible:ring-2 peer-focus-visible:ring-[#1c64f2]/40 ${
          checked
            ? 'scale-100 border-[#1c64f2] bg-[#1c64f2] text-white shadow-[0_2px_6px_rgba(28,100,242,0.28)]'
            : 'border-[#cbd8eb] bg-white text-transparent hover:border-[#8eb3ec]'
        }`}
      >
        <Icon
          icon="lucide:check"
          className={`size-3 stroke-[3] transition-transform duration-200 ${
            checked ? 'scale-100' : 'scale-50'
          }`}
        />
      </span>
      <span className="font-display text-[12.5px] font-semibold text-[#6d7f9e]">{label}</span>
    </label>
  )
}

interface AuthSubmitButtonProps {
  label: string
  loadingLabel: string
  isSubmitting: boolean
}

/** Primary auth submit button with lift hover and loading spinner. */
export function AuthSubmitButton({
  label,
  loadingLabel,
  isSubmitting,
}: AuthSubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={isSubmitting}
      className="flex h-[46px] w-full items-center justify-center gap-2 rounded-[10px] bg-[#1c64f2] font-display text-[14.5px] font-bold text-white shadow-[0_6px_16px_rgba(28,100,242,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1554d6] hover:shadow-[0_10px_22px_rgba(28,100,242,0.28)] active:translate-y-0 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-80"
    >
      {isSubmitting ? (
        <>
          <Icon icon="lucide:loader-2" className="size-4 animate-spin" />
          <span>{loadingLabel}</span>
        </>
      ) : (
        <span>{label}</span>
      )}
    </button>
  )
}
