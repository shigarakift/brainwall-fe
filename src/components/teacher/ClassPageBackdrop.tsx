import classBgBottomSvg from '@/assets/teacher/class-bg-bottom.svg'
import classBgTopSvg from '@/assets/teacher/class-bg-top.svg'

/** Latar ilustrasi pastel untuk halaman ruang guru bagian Kuis Kelas. */
export function ClassPageBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <img
        src={classBgTopSvg}
        alt=""
        className="absolute right-0 top-0 h-auto w-full min-w-[920px] select-none object-cover object-right-top opacity-45 sm:opacity-100"
      />
      <img
        src={classBgBottomSvg}
        alt=""
        className="absolute bottom-0 right-0 h-auto w-full min-w-[920px] select-none object-cover object-right-bottom opacity-45 sm:opacity-100"
      />
    </div>
  )
}
