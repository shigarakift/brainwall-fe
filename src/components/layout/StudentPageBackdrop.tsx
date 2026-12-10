import type { ReactNode } from 'react'
import bgLayer1Img from '@/assets/activities/bg-layer-1.svg'
import bgLayer2Img from '@/assets/activities/bg-layer-2.svg'
import largeCapImg from '@/assets/activities/large-cap.svg'
import lowerBookImg from '@/assets/activities/lower-book.svg'
import upperBookImg from '@/assets/activities/upper-book.svg'
import bookRaysImg from '@/assets/activities/book-rays.svg'
import globePedestalImg from '@/assets/activities/globe-pedestal.svg'
import globeSphereImg from '@/assets/activities/globe-sphere.svg'
import globeMeridianImg from '@/assets/activities/globe-meridian.svg'
import sparklesImg from '@/assets/activities/sparkles.svg'

export function StudentPageBackdrop({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex-1 overflow-hidden bg-[#faf9ff]">
      <div className="pointer-events-none absolute inset-0 mx-auto max-w-[1536px]">
        <img src={bgLayer1Img} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <img src={bgLayer2Img} alt="" className="absolute inset-0 h-full w-full object-cover" />

        {/* Top-right graduation cap watermark */}
        <img
          src={largeCapImg}
          alt=""
          className="absolute right-0 top-0 hidden w-[22%] max-w-[338px] sm:block"
        />

        {/* Sparkles */}
        <img
          src={sparklesImg}
          alt=""
          className="absolute left-[49%] top-[8%] w-[35%] max-w-[540px] opacity-90"
        />

        {/* Bottom-left stack of books */}
        <div className="absolute bottom-[5%] left-0 hidden w-[16%] max-w-[242px] md:block">
          <div className="relative aspect-[242/220] w-full">
            <img src={bookRaysImg} alt="" className="absolute left-[19%] top-0 w-[28%]" />
            <img src={upperBookImg} alt="" className="absolute left-0 top-[25%] w-[96%]" />
            <img src={lowerBookImg} alt="" className="absolute bottom-0 left-0 w-full" />
          </div>
        </div>

        {/* Bottom-right globe */}
        <div className="absolute bottom-[5%] right-0 hidden w-[11%] max-w-[172px] opacity-65 md:block">
          <div className="relative aspect-[172/235] w-full">
            <img src={globeSphereImg} alt="" className="absolute left-0 top-[8%] w-[91%]" />
            <img src={globeMeridianImg} alt="" className="absolute left-[17%] top-0 w-[83%]" />
            <img src={globePedestalImg} alt="" className="absolute bottom-0 left-[17%] w-[52%]" />
          </div>
        </div>
      </div>

      <div className="relative z-10">{children}</div>
    </div>
  )
}
