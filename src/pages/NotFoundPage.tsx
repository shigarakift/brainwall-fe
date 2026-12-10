import { Link, useLocation } from 'react-router-dom'
import mysteryIslandImg from '@/assets/notfound/mystery-island-404.png'
import homeIcon from '@/assets/notfound/home-icon.svg'

export function NotFoundPage() {
  const location = useLocation()
  const isFromTeacher = location.pathname.startsWith('/teacher')

  return (
    <main className="relative flex min-h-dvh flex-col items-center overflow-hidden bg-surface-404 px-4 pt-10 text-center sm:pt-12">
      <img
        src={mysteryIslandImg}
        alt=""
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom"
      />

      <div className="relative z-10 flex max-w-[760px] flex-col items-center">
        <h1 className="font-display text-[88px] font-bold leading-none text-ink-404 sm:text-[124px] lg:text-[144px]">
          404
        </h1>
        <h2 className="mt-4 font-display text-[24px] font-bold leading-tight text-ink-404 sm:text-[32px] lg:text-[36px]">
          Oops! Halaman tidak ditemukan
        </h2>
        <p className="mt-3 font-display text-[16px] font-medium leading-relaxed text-[#657994] sm:text-[20px] lg:text-[23px]">
          Sepertinya halaman yang kamu cari
          <br />
          sudah tidak ada atau telah dipindahkan.
        </p>

        <Link
          to="/"
          className="mt-7 inline-flex h-[58px] items-center justify-center gap-3.5 rounded-[29px] bg-brand-bright px-8 font-display text-[18px] font-bold text-white shadow-md transition-colors hover:bg-brand-hover sm:text-[19px]"
        >
          <img src={homeIcon} alt="" className="size-6 shrink-0" />
          <span>Kembali ke Beranda</span>
        </Link>

        {isFromTeacher && (
          <Link
            to="/teacher"
            className="mt-3 rounded-full bg-surface/85 px-4 py-1.5 font-display text-sm font-bold text-brand backdrop-blur transition-colors hover:bg-surface"
          >
            Atau kembali ke Dasbor Guru (Sesi Aktif)
          </Link>
        )}
      </div>
    </main>
  )
}
