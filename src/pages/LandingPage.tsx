import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BarChart3, Smartphone, Users } from 'lucide-react'
import personAddIcon from '@/assets/landing/person-add.svg'
import goldenTrophyIcon from '@/assets/landing/golden-trophy.svg'
import lightningIcon from '@/assets/landing/lightning.svg'
import bookOpenContentIcon from '@/assets/landing/book-open-content.svg'
import capBadgeIcon from '@/assets/landing/cap-badge.svg'
import peopleFillIcon from '@/assets/landing/people-fill.svg'
import registrationWindowImg from '@/assets/landing/registration-window.svg'
import confirmationBadgeImg from '@/assets/landing/confirmation-badge.svg'
import quizWindowImg from '@/assets/landing/quiz-window.svg'
import openBookImg from '@/assets/landing/open-book.svg'
import progressIndicatorImg from '@/assets/landing/progress-indicator.svg'
import podiumLowImg from '@/assets/landing/podium-low.svg'
import podiumMiddleImg from '@/assets/landing/podium-middle.svg'
import podiumHighImg from '@/assets/landing/podium-high.svg'
import trophyImg from '@/assets/landing/trophy.svg'
import coinImg from '@/assets/landing/coin.svg'
import { PublicHeader } from '@/components/layout/PublicHeader'
import { PublicFooter } from '@/components/layout/PublicFooter'
import { HeroEnvelopeVisual } from '@/components/landing/HeroEnvelopeVisual'
import { LANDING_FAQS, LANDING_TESTIMONIALS } from '@/data/mockPart1'

export function LandingPage() {
  const [openFaqId, setOpenFaqId] = useState<string>(LANDING_FAQS[0]?.id ?? 'what-is')

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="min-h-dvh overflow-x-clip bg-surface-landing text-ink">
      <PublicHeader />

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-[1440px] px-4 pb-12 pt-10 sm:px-8 lg:px-[85px] lg:pt-14">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div data-reveal className="min-w-0 lg:col-span-5">
              <h1 className="font-display text-[34px] font-bold leading-[1.2] text-ink sm:text-[38px]">
                Learn,Play,
                <br />
                and Grow <span className="text-brand">Together.</span>
              </h1>
              <p className="mt-5 max-w-[480px] font-display text-[18px] font-semibold leading-[1.4] text-ink-muted sm:text-[20px]">
                Brainwall menyatukan wadah materi pembelajaran terstruktur dan game quiz soal
                interaktif agar belajar di kelas maupun mandiri jauh lebih menyenangkan!
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => scrollToSection('cara-mulai')}
                  className="inline-flex h-[46px] items-center justify-center rounded-sm bg-brand px-6 font-display text-[18px] font-bold text-white transition-colors hover:bg-brand-hover sm:text-[20px]"
                >
                  Explore Now
                </button>
                <Link
                  to="/register"
                  className="inline-flex h-[46px] items-center justify-center gap-2.5 rounded-sm border border-black/20 bg-surface px-5 font-display text-[18px] font-bold text-ink transition-colors hover:border-brand hover:text-brand sm:text-[20px]"
                >
                  <img src={personAddIcon} alt="" className="size-[18px]" />
                  <span>Register Now</span>
                </Link>
              </div>
            </div>

            <div data-reveal data-reveal-delay="1" className="min-w-0 lg:col-span-7">
              <HeroEnvelopeVisual />
            </div>
          </div>
        </section>

        {/* What is Brainwall */}
        <section className="mx-auto max-w-[1440px] px-4 py-14 sm:px-8 lg:px-[85px] lg:py-20">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div data-reveal className="min-w-0 space-y-4 lg:col-span-5">
              <div className="flex items-start gap-4 rounded-lg border border-[#dae5f8] bg-surface p-4 shadow-bw-soft transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                <img src={capBadgeIcon} alt="" className="size-[55px] shrink-0" />
                <div>
                  <h2 className="font-display text-[19px] font-bold text-ink">
                    Belajar lebih seru
                  </h2>
                  <p className="mt-1 font-display text-[13px] font-semibold leading-[18px] text-ink-secondary">
                    Dengan gamifikasi yang menarik jadi nggak ngebosenin!
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 rounded-lg border border-[#dae5f8] bg-surface p-4 shadow-bw-soft transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                <div className="flex size-[55px] shrink-0 items-center justify-center rounded-[14px] bg-brand shadow-sm">
                  <BarChart3 className="size-7 text-white" strokeWidth={2.4} />
                </div>
                <div>
                  <h2 className="font-display text-[19px] font-bold text-ink">
                    Pantau perkembangan
                  </h2>
                  <p className="mt-1 font-display text-[13px] font-semibold leading-[18px] text-ink-secondary">
                    Lacak proses belajarmu dengan mudah dan jelas
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 rounded-lg border border-[#dae5f8] bg-surface p-4 shadow-bw-soft">
                <div className="flex size-[55px] shrink-0 items-center justify-center rounded-[14px] bg-brand shadow-sm">
                  <img src={peopleFillIcon} alt="" className="size-8" />
                </div>
                <div>
                  <h2 className="font-display text-[19px] font-bold text-ink">Untuk Semua</h2>
                  <p className="mt-1 font-display text-[13px] font-semibold leading-[18px] text-ink-secondary">
                    Cocok untuk siswa, guru dan siapa saja yang ingin belajar.
                  </p>
                </div>
              </div>
            </div>

            <div data-reveal data-reveal-delay="1" className="min-w-0 lg:col-span-7 lg:pl-12">
              <p className="font-display text-[36px] font-bold leading-tight text-ink sm:text-[42px]">
                What is
              </p>
              <p className="font-display text-[42px] font-bold leading-tight text-brand sm:text-[48px]">
                Brainwall ??
              </p>
              <p className="mt-5 max-w-[610px] font-display text-[18px] font-semibold leading-[1.55] text-ink-secondary sm:text-[20px]">
                Brainwall adalah platform edukasi modern dengan 2 wadah utama: mengelola modul
                materi belajar dan menghadirkan 7 mode game quiz soal interaktif di kelas.
              </p>
              <button
                type="button"
                onClick={() => scrollToSection('fitur-unggulan')}
                className="mt-8 inline-flex h-[50px] items-center justify-center rounded-[9px] border border-black/20 bg-brand px-7 font-display text-[20px] font-bold text-white transition-colors hover:bg-brand-hover"
              >
                Learn More
              </button>
              <p className="mt-5 font-display text-[17px] font-semibold text-ink-secondary">
                Belajar. Main. Tumbuh bersama.
              </p>
            </div>
          </div>
        </section>

        {/* Cara mulai — 3 Langkah */}
        <section
          id="cara-mulai"
          className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 lg:px-[85px]"
        >
          <div data-reveal className="rounded-xl border border-border-subtle bg-surface px-5 py-10 sm:px-10">
            <div className="text-center">
              <h2 className="font-display text-[32px] font-bold text-ink sm:text-[40px]">
                Mudah banget kan ??
              </h2>
              <p className="mt-2 font-display text-[17px] font-semibold text-ink-muted sm:text-[20px]">
                Mulai belajar mu dengan 3 langkah sederhana berikut
              </p>
            </div>

            <div className="mt-10 grid gap-8 md:grid-cols-3 md:gap-0 md:divide-x md:divide-border-subtle">
              {/* Langkah 1 */}
              <div className="flex flex-col md:px-6">
                <span className="inline-flex h-[38px] w-[112px] items-center justify-center rounded-[9px] border border-brand bg-brand font-display text-[15px] font-bold text-white">
                  Langkah 1
                </span>
                <div className="mt-4 border-t border-border-subtle pt-6">
                  <h3 className="font-display text-[24px] font-bold text-ink">Daftar akun</h3>
                  <p className="mt-2 min-h-[56px] font-display text-[17px] font-semibold leading-[1.55] text-ink-muted">
                    Buat akun secara gratis dalam hitungan menit.
                  </p>
                  <div className="relative mt-6 flex h-[200px] items-center justify-center overflow-hidden rounded-md bg-[#f5f8fe] p-4">
                    <div className="relative h-[170px] w-full max-w-[300px]">
                      <img
                        src={registrationWindowImg}
                        alt="Ilustrasi daftar akun"
                        className="mx-auto h-full w-auto object-contain"
                      />
                      <img
                        src={confirmationBadgeImg}
                        alt=""
                        className="absolute bottom-6 right-12 size-8"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Langkah 2 */}
              <div className="flex flex-col md:px-6">
                <span className="inline-flex h-[38px] w-[112px] items-center justify-center rounded-[9px] border border-[#e0e9f8] bg-[#f2f6fe] font-display text-[15px] font-bold text-ink">
                  Langkah 2
                </span>
                <div className="mt-4 border-t border-border-subtle pt-6">
                  <h3 className="font-display text-[24px] font-bold text-ink">
                    Materi &amp; Game Quiz
                  </h3>
                  <p className="mt-2 min-h-[56px] font-display text-[17px] font-semibold leading-[1.55] text-ink-muted">
                    Pelajari modul materi dulu, lalu uji pemahaman lewat 7 mode game quiz.
                  </p>
                  <div className="relative mt-6 flex h-[200px] items-center justify-center overflow-hidden rounded-md bg-[#f5f8fe] p-4">
                    <div className="relative h-[170px] w-full max-w-[300px]">
                      <img
                        src={openBookImg}
                        alt="Ilustrasi wadah materi"
                        className="absolute bottom-[14%] left-[12%] h-[48%] w-auto"
                      />
                      <img
                        src={quizWindowImg}
                        alt="Ilustrasi wadah game quiz"
                        className="absolute right-[10%] top-[12%] h-[68%] w-auto"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Langkah 3 */}
              <div className="flex flex-col md:px-6">
                <span className="inline-flex h-[38px] w-[112px] items-center justify-center rounded-[9px] border border-[#e0e9f8] bg-[#f2f6fe] font-display text-[15px] font-bold text-ink">
                  Langkah 3
                </span>
                <div className="mt-4 border-t border-border-subtle pt-6">
                  <h3 className="font-display text-[24px] font-bold text-ink">Raih Point</h3>
                  <p className="mt-2 min-h-[56px] font-display text-[17px] font-semibold leading-[1.55] text-ink-muted">
                    Kumpulkan point dan capai level tertinggi!
                  </p>
                  <div className="relative mt-6 flex h-[200px] items-center justify-center overflow-hidden rounded-md bg-[#f5f8fe] p-4">
                    <div className="relative h-[170px] w-full max-w-[300px]">
                      <img
                        src={progressIndicatorImg}
                        alt=""
                        className="absolute left-[18%] top-[24%] h-[28%] w-auto"
                      />
                      <img
                        src={podiumLowImg}
                        alt=""
                        className="absolute bottom-[10%] left-[17%] h-[24%] w-auto"
                      />
                      <img
                        src={podiumMiddleImg}
                        alt=""
                        className="absolute bottom-[13%] left-[34%] h-[31%] w-auto"
                      />
                      <img
                        src={podiumHighImg}
                        alt=""
                        className="absolute bottom-[16%] left-[51%] h-[37%] w-auto"
                      />
                      <img
                        src={trophyImg}
                        alt="Ilustrasi trofi"
                        className="absolute left-[52%] top-[14%] h-[35%] w-auto"
                      />
                      <img
                        src={coinImg}
                        alt=""
                        className="absolute right-[18%] top-[29%] h-[15%] w-auto"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Fitur unggulan */}
        <section
          id="fitur-unggulan"
          className="mx-auto max-w-[1440px] px-4 py-14 sm:px-8 lg:px-[85px] lg:py-20"
        >
          <div className="grid items-center gap-10 xl:grid-cols-12">
            <div data-reveal className="min-w-0 xl:col-span-4">
              <h2 className="font-display text-[34px] font-bold leading-tight text-[#07358c] sm:text-[40px]">
                Fitur unggulan
                <br />
                Brainwall ??
              </h2>
              <p className="mt-4 max-w-[290px] font-display text-[17px] font-medium leading-[1.45] text-ink-muted sm:text-[18px]">
                Berbagai fitur keren untuk pengalaman belajar yang lebih maksimal
              </p>
            </div>

            <div data-reveal data-reveal-delay="1" className="grid min-w-0 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:col-span-8">
              <FeatureTile
                title="Gamifikasi Seru"
                description="Belajar jadi lebih menyenangkan dengan sistem poin & level."
                iconBg="bg-[#fef3c7]"
                icon={<img src={goldenTrophyIcon} alt="" className="size-8 object-contain" />}
              />
              <FeatureTile
                title="Quiz Interaktif"
                description="Uji pemahaman mu dengan berbagai jenis soal."
                iconBg="bg-[#ede9fe]"
                icon={<img src={lightningIcon} alt="" className="size-8 object-contain" />}
              />
              <FeatureTile
                title="Dashboard"
                description="Pantau progres belajar secara real time."
                iconBg="bg-[#e0f6f5]"
                icon={<BarChart3 className="size-8 text-[#14b8a6]" strokeWidth={2.3} />}
              />
              <FeatureTile
                title="Leaderboards"
                description="Tantang temanmu dan buktikan kemampuanmu."
                iconBg="bg-[#eaf3ff]"
                icon={<Users className="size-7 text-[#246bfd]" strokeWidth={2.3} />}
              />
              <FeatureTile
                title="Akses Fleksibel"
                description="Belajar kapan saja dimana saja."
                iconBg="bg-[#eaf3ff]"
                icon={<Smartphone className="size-8 text-[#246bfd]" strokeWidth={2.2} />}
              />
              <FeatureTile
                title="Konten"
                description="Berbagai konten yang mendukung materi belajar."
                iconBg="bg-[#eaf3ff]"
                icon={<img src={bookOpenContentIcon} alt="" className="size-[32px]" />}
              />
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="mx-auto max-w-[1440px] px-4 py-14 sm:px-8 lg:px-[85px]">
          <div className="grid gap-10 xl:grid-cols-[430px_minmax(0,1fr)] xl:gap-20">
            <div data-reveal className="flex min-w-0 flex-col xl:pt-6">
              <div>
                <h2 className="font-display text-[34px] font-bold leading-[1.25] text-ink sm:text-[40px]">
                  Belajar makin seru,
                  <br />
                  <span className="text-brand">ini cerita mereka.</span>
                </h2>
                <p className="mt-5 font-display text-[18px] font-semibold leading-[1.5] text-ink-secondary sm:text-[20px]">
                  Dari latihan kuis sampai pantau progres, setiap langkah kecil bikin belajar lebih
                  bermakna bersama Brainwall.
                </p>
                <p className="mt-4 font-display text-[14px] font-medium text-ink-muted">
                  Contoh cerita pengguna untuk ilustrasi.
                </p>
              </div>

              {/* <div className="mt-8 rounded-lg bg-brand-tint p-6 xl:mt-[142px]">
                <h3 className="font-display text-[22px] font-bold text-ink">
                  Lebih dari sekadar kuis.
                </h3>
                <p className="mt-2 font-display text-[16px] font-semibold leading-[1.55] text-ink-secondary sm:text-[17px]">
                  Belajar lewat tantangan seru, lalu lihat perkembanganmu selangkah demi selangkah.
                </p>
              </div> */}
              <div className="mt-8 rounded-[10px] bg-[#246BFD] p-6 text-white xl:mt-[142px]">
                <h3 className="font-display text-[22px] font-bold text-white">
                  Lebih dari sekadar kuis.
                </h3>
                <p className="mt-2 font-display text-[16px] font-semibold leading-[1.55] text-white/90 sm:text-[17px]">
                  Belajar lewat tantangan seru, lalu lihat perkembanganmu selangkah demi selangkah.
                </p>
              </div>
            </div>

            <div
              data-reveal
              data-reveal-delay="1"
              className="testimonial-marquee-group relative h-[480px] overflow-hidden"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 z-10 h-14 bg-gradient-to-b from-surface-landing to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-14 bg-gradient-to-t from-surface-landing to-transparent"
              />

              <div className="grid h-full grid-cols-1 gap-5 md:grid-cols-2">
                {/* Column 1: Scrolls smoothly upward, pauses on hover */}
                <div className="overflow-hidden">
                  <div className="testimonial-marquee-track animate-marquee-up flex flex-col gap-5">
                    {[
                      ...LANDING_TESTIMONIALS.filter((_, idx) => idx % 2 === 0),
                      ...LANDING_TESTIMONIALS.filter((_, idx) => idx % 2 === 0),
                    ].map((item, i) => (
                      <article
                        key={`col-a-${item.id}-${i}`}
                        className="flex flex-col justify-between rounded-lg border border-border-subtle bg-surface p-5 shadow-2xs transition-colors duration-200 hover:border-[#b7cdfc]"
                      >
                        <div>
                          <div className="flex items-center gap-3">
                            <span
                              className={`inline-flex size-10 shrink-0 items-center justify-center rounded-full font-display text-[15px] font-bold text-brand ${item.avatarBg}`}
                            >
                              {item.initials}
                            </span>
                            <div>
                              <h3 className="font-display text-[16px] font-bold text-ink">
                                {item.name}
                              </h3>
                              <p className="font-display text-[13px] font-semibold text-ink-muted">
                                {item.role}
                              </p>
                            </div>
                          </div>
                          <p className="mt-4 font-display text-[16px] font-semibold leading-[1.55] text-ink-secondary sm:text-[17px]">
                            {item.quote}
                          </p>
                        </div>
                        <p className="mt-4 font-display text-[13px] font-bold text-brand">
                          {item.tag}
                        </p>
                      </article>
                    ))}
                  </div>
                </div>

                {/* Column 2: Scrolls smoothly downward, pauses on hover */}
                <div className="hidden overflow-hidden md:block">
                  <div className="testimonial-marquee-track animate-marquee-down flex flex-col gap-5">
                    {[
                      ...LANDING_TESTIMONIALS.filter((_, idx) => idx % 2 === 1),
                      ...LANDING_TESTIMONIALS.filter((_, idx) => idx % 2 === 1),
                    ].map((item, i) => (
                      <article
                        key={`col-b-${item.id}-${i}`}
                        className="flex flex-col justify-between rounded-lg border border-border-subtle bg-surface p-5 shadow-2xs transition-colors duration-200 hover:border-[#b7cdfc]"
                      >
                        <div>
                          <div className="flex items-center gap-3">
                            <span
                              className={`inline-flex size-10 shrink-0 items-center justify-center rounded-full font-display text-[15px] font-bold text-brand ${item.avatarBg}`}
                            >
                              {item.initials}
                            </span>
                            <div>
                              <h3 className="font-display text-[16px] font-bold text-ink">
                                {item.name}
                              </h3>
                              <p className="font-display text-[13px] font-semibold text-ink-muted">
                                {item.role}
                              </p>
                            </div>
                          </div>
                          <p className="mt-4 font-display text-[16px] font-semibold leading-[1.55] text-ink-secondary sm:text-[17px]">
                            {item.quote}
                          </p>
                        </div>
                        <p className="mt-4 font-display text-[13px] font-bold text-brand">
                          {item.tag}
                        </p>
                      </article>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="mx-auto max-w-[1440px] px-4 pb-20 pt-14 sm:px-8 lg:px-[85px]">
          <div data-reveal className="text-center">
            <h2 className="font-display text-[32px] font-bold text-ink sm:text-[40px]">
              Masih penasaran tentang Brainwall?
            </h2>
            <p className="mt-3 font-display text-[17px] font-semibold text-ink-secondary sm:text-[20px]">
              Yuk, kenali cara belajar yang lebih seru sebelum mulai petualanganmu.
            </p>
          </div>

          <div className="mx-auto mt-10 max-w-[1100px] space-y-3.5">
            {LANDING_FAQS.map((faq, idx) => {
              const isOpen = openFaqId === faq.id
              return (
                <div
                  key={faq.id}
                  data-reveal
                  data-reveal-delay={String(Math.min(4, idx + 1))}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                    className={`flex min-h-[78px] w-full items-center justify-between gap-4 rounded-[18px] border bg-surface px-6 py-4 text-left transition-all duration-200 ${
                      isOpen
                        ? 'border-[#c9daff] shadow-[0_8px_22px_rgba(36,107,253,0.08)]'
                        : 'border-border-subtle hover:border-brand-border hover:shadow-xs'
                    }`}
                  >
                    <span className="font-display text-[18px] font-bold text-ink sm:text-[22px]">
                      {faq.question}
                    </span>
                    <span
                      className={`relative inline-flex size-10 shrink-0 items-center justify-center rounded-full transition-colors duration-300 ${
                        isOpen ? 'bg-brand text-white' : 'bg-[#f0f5ff] text-brand'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="absolute h-[2.2px] w-4 rounded-full bg-current transition-transform duration-300"
                      />
                      <span
                        aria-hidden="true"
                        className={`absolute h-4 w-[2.2px] rounded-full bg-current transition-all duration-300 ${
                          isOpen ? 'rotate-90 scale-0 opacity-0' : 'rotate-0 scale-100 opacity-100'
                        }`}
                      />
                    </span>
                  </button>

                  <div
                    aria-hidden={!isOpen}
                    className={`grid transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isOpen
                        ? 'mt-2 grid-rows-[1fr] opacity-100'
                        : 'pointer-events-none mt-0 grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div
                        className={`rounded-[18px] bg-brand-tint px-7 py-5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isOpen ? 'translate-y-0' : '-translate-y-2'
                        }`}
                      >
                        <p className="font-display text-[16px] font-semibold leading-[1.55] text-ink-secondary sm:text-[18px]">
                          {faq.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  )
}

function FeatureTile({
  title,
  description,
  icon,
  iconBg,
}: {
  title: string
  description: string
  icon: React.ReactNode
  iconBg?: string
}) {
  return (
    <div className="flex h-full items-start gap-3.5 rounded-[10px] border border-[#eef2fa] bg-surface p-4 shadow-bw-card transition-all duration-300 hover:-translate-y-0.5 hover:border-[#cdddfc] hover:shadow-md">
      {iconBg ? (
        <div
          className={`flex size-[55px] shrink-0 items-center justify-center rounded-[12px] ${iconBg}`}
        >
          {icon}
        </div>
      ) : (
        <div className="shrink-0">{icon}</div>
      )}
      <div className="min-w-0">
        <h3 className="font-display text-[17px] font-bold leading-snug text-[#07358c] sm:text-[18px]">
          {title}
        </h3>
        <p className="mt-1 font-display text-[12px] font-medium leading-[17px] text-ink-muted">
          {description}
        </p>
      </div>
    </div>
  )
}
