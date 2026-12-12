import { useEffect, useState } from 'react'
import orbit1Img from '@/assets/landing/orbit-1.svg'
import orbit2Img from '@/assets/landing/orbit-2.svg'
import orbit3Img from '@/assets/landing/orbit-3.svg'
import envelopeOpenBackImg from '@/assets/landing/envelope-open-back.svg'
import envelopeInteriorImg from '@/assets/landing/envelope-interior.svg'
import dashedPathMulaiImg from '@/assets/landing/dashed-path-mulai.svg'
import dashedPathBerkembangImg from '@/assets/landing/dashed-path-berkembang.svg'
import envelopeLeftImg from '@/assets/landing/envelope-left.svg'
import envelopeRightImg from '@/assets/landing/envelope-right.svg'
import envelopeFrontImg from '@/assets/landing/envelope-front.svg'
import statusMulaiImg from '@/assets/landing/status-mulai.svg'
import statusBerkembangImg from '@/assets/landing/status-berkembang.svg'

export function HeroEnvelopeVisual() {
  const [points, setPoints] = useState(0)

  useEffect(() => {
    let rafId = 0
    const duration = 1400
    const start = performance.now()
    const target = 1000

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      setPoints(Math.round(target * eased))
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [])

  const formattedPoints =
    points >= 1000 ? '1.000+' : points.toLocaleString('id-ID')
  const barWidthPct = Math.min(86, Math.max(10, Math.round((points / 1000) * 86)))

  return (
    <div className="relative mx-auto w-full max-w-[700px] overflow-hidden">
      <div className="relative mx-auto aspect-[700/354] w-full origin-top">
        {/* Animated Orbits */}
        <img
          src={orbit1Img}
          alt=""
          className="animate-hero-orbit pointer-events-none absolute left-[26.76%] top-[31.28%] w-[46.48%]"
        />
        <img
          src={orbit2Img}
          alt=""
          className="animate-hero-orbit pointer-events-none absolute left-[19.73%] top-[17.38%] w-[60.55%]"
          style={{ animationDelay: '0.6s' }}
        />
        <img
          src={orbit3Img}
          alt=""
          className="animate-hero-orbit pointer-events-none absolute left-[12.89%] top-[3.86%] w-[74.22%]"
          style={{ animationDelay: '1.2s' }}
        />

        {/* Envelope back & interior */}
        <img
          src={envelopeOpenBackImg}
          alt=""
          className="pointer-events-none absolute left-[19.14%] top-[13.52%] w-[61.72%]"
        />
        <img
          src={envelopeInteriorImg}
          alt=""
          className="pointer-events-none absolute left-[19.14%] top-[55.61%] w-[61.72%]"
        />
        <div className="pointer-events-none absolute left-[19.14%] top-[55.61%] h-[48.66%] w-[61.72%] rounded-[4px] bg-gradient-to-b from-white to-[#f9fafd] shadow-[0_6.8px_23px_rgba(10,33,89,0.06)]" />

        {/* Dashed connectors */}
        <img
          src={dashedPathMulaiImg}
          alt=""
          className="animate-hero-float pointer-events-none absolute left-[32.81%] top-[29.73%] w-[5.86%]"
        />
        <img
          src={dashedPathBerkembangImg}
          alt=""
          className="animate-hero-float-delayed pointer-events-none absolute left-[60.55%] top-[33.6%] w-[6.45%]"
        />

        {/* Floating tilted card right: PROGRES BELAJAR animated 0 -> 1.000+ poin */}
        <div className="animate-hero-float-delayed absolute left-[49%] top-[36%] w-[28.5%]">
          <div className="-rotate-[14deg] rounded-[16px] border border-[#d8e2f5] bg-gradient-to-b from-white to-[#edf3ff] p-[8.5%] shadow-[0_10px_22px_rgba(10,33,89,0.14)] transition-transform duration-300 hover:scale-[1.03]">
            <p className="font-display text-[clamp(7px,0.95vw,10px)] font-bold tracking-wide text-ink-muted">
              PROGRES BELAJAR
            </p>
            <div className="mt-[6%] h-[5px] w-[55%] rounded-full bg-[#e5ebf7]" />
            <div className="mt-[8%] flex flex-col items-center rounded-[10px] border border-[#d5e2fd] bg-brand-tint py-[6%]">
              <span className="tabular font-display text-[clamp(15px,2.2vw,26px)] font-bold leading-none text-ink">
                {formattedPoints}
              </span>
              <span className="mt-1 font-display text-[clamp(7px,0.9vw,10px)] font-medium text-brand">
                poin
              </span>
            </div>
            <div className="mt-[8%] h-[6px] w-full overflow-hidden rounded-full bg-[#e3ecff]">
              <div
                className="h-full rounded-full bg-[#246bfd] transition-all duration-300"
                style={{ width: `${barWidthPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Floating tilted card left: Pelajar baru 0 poin */}
        <div className="animate-hero-float absolute left-[22.5%] top-[39.5%] w-[27.5%]">
          <div className="rotate-[4deg] rounded-[16px] border border-[#d9e0ed] bg-gradient-to-b from-white to-[#f0f4fc] p-[8.2%] shadow-[0_8px_18px_rgba(10,33,89,0.12)] transition-transform duration-300 hover:scale-[1.03]">
            <div className="flex items-center gap-2">
              <span className="inline-flex size-[22px] shrink-0 items-center justify-center rounded-full bg-brand-tint font-display text-[11px] font-bold text-ink-muted">
                B
              </span>
              <div>
                <p className="font-display text-[clamp(7px,1vw,11px)] font-bold text-ink-muted">
                  Pelajar baru
                </p>
                <div className="mt-1 h-[4px] w-12 rounded-full bg-[#e8ecf4]" />
              </div>
            </div>
            <div className="mx-auto mt-[8%] flex w-[42%] flex-col items-center rounded-[11px] border border-[#e3e8f2] bg-surface py-[5%]">
              <span className="font-display text-[clamp(16px,2.5vw,28px)] font-bold leading-none text-ink">
                0
              </span>
              <span className="font-display text-[clamp(7px,0.9vw,10px)] font-medium text-ink-muted">
                poin
              </span>
            </div>
            <div className="mt-[8%] h-[6px] w-[82%] rounded-full bg-[#e0e7f4]" />
            <div className="mt-[5%] h-[5px] w-[60%] rounded-full bg-[#e8ecf5]" />
          </div>
        </div>

        {/* Envelope front flaps */}
        <img
          src={envelopeLeftImg}
          alt=""
          className="pointer-events-none absolute left-[19.14%] top-[55.61%] w-[31.25%]"
        />
        <img
          src={envelopeRightImg}
          alt=""
          className="pointer-events-none absolute left-[49.41%] top-[55.61%] w-[31.45%]"
        />
        <img
          src={envelopeFrontImg}
          alt=""
          className="pointer-events-none absolute left-[19.14%] top-[83.04%] w-[61.72%]"
        />

        {/* Status badge left */}
        <div className="animate-hero-float absolute left-[18.57%] top-[9.32%] flex w-[28.43%] items-center gap-[8%] rounded-[11px] border border-[#e6eaf2] bg-surface p-[1.2%] shadow-bw-float transition-transform duration-300 hover:scale-[1.03]">
          <img src={statusMulaiImg} alt="" className="size-[24%] shrink-0" />
          <div className="min-w-0">
            <p className="truncate font-display text-[clamp(9px,1.35vw,16px)] font-bold text-[#43536e]">
              Mulai belajar
            </p>
            <p className="truncate font-display text-[clamp(7px,0.95vw,11px)] font-medium text-ink-muted">
              Awali dari langkah kecil
            </p>
          </div>
        </div>

        {/* Status badge right */}
        <div className="animate-hero-float-delayed absolute left-[54.71%] top-[14.41%] flex w-[32.43%] items-center gap-[7%] rounded-[11px] border border-[#e6eaf2] bg-surface p-[1.2%] shadow-bw-float transition-transform duration-300 hover:scale-[1.03]">
          <img src={statusBerkembangImg} alt="" className="size-[21%] shrink-0" />
          <div className="min-w-0">
            <p className="truncate font-display text-[clamp(9px,1.35vw,16px)] font-bold text-ink">
              Makin berkembang
            </p>
            <p className="truncate font-display text-[clamp(7px,0.95vw,11px)] font-medium text-ink-muted">
              Belajar seru setiap hari
            </p>
          </div>
        </div>

        {/* Soft fade into page background */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[12%] bg-gradient-to-b from-transparent to-surface-landing" />
      </div>
    </div>
  )
}
