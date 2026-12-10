import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, UserRound } from 'lucide-react'
import graduationCapImg from '@/assets/student/graduation-cap.svg'
import titleSparklesImg from '@/assets/student/title-sparkles.svg'
import openClassBadgeImg from '@/assets/student/open-class-badge.svg'
import { PublicHeader } from '@/components/layout/PublicHeader'
import { PublicFooter } from '@/components/layout/PublicFooter'
import { StudentPageBackdrop } from '@/components/layout/StudentPageBackdrop'
import { useAppData } from '@/context/AppDataContext'

export function ClassesPage() {
  const { classes } = useAppData()
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'joined'>('all')

  const filteredClasses = useMemo(() => {
    const q = query.trim().toLowerCase()
    return classes.filter((cls) => {
      if (statusFilter === 'joined' && !cls.joined) return false
      if (!q) return true
      return `${cls.name} ${cls.school} ${cls.teacher} ${cls.subject}`.toLowerCase().includes(q)
    })
  }, [classes, query, statusFilter])

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-[#faf9ff] text-[#292960]">
      <PublicHeader />

      <StudentPageBackdrop>
        <main className="mx-auto max-w-[1536px] px-4 pb-20 pt-10 sm:px-8 lg:px-[56px] lg:pt-16 xl:px-[76px]">
          {/* Header Row */}
          <div data-reveal className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex items-center gap-4 sm:gap-5">
              <div className="flex size-[68px] shrink-0 items-center justify-center rounded-[18px] bg-[#f0ecff] shadow-[0_4px_10px_rgba(53,50,107,0.08)] sm:size-[76px]">
                <img src={graduationCapImg} alt="" className="h-[54px] w-[60px] sm:h-[62px] sm:w-[67px]" />
              </div>

              <div className="relative">
                <div className="flex items-start gap-2">
                  <h1 className="font-display text-[28px] font-bold leading-[1.35] text-[#292960] sm:text-[32px]">
                    Kelas Anda
                  </h1>
                  <img
                    src={titleSparklesImg}
                    alt=""
                    className="-mt-2 hidden h-[35px] w-[38px] sm:block"
                  />
                </div>
                <p className="mt-1 font-display text-[15px] font-medium text-[#3e4279]">
                  Pilih kelas yang ingin kamu ikuti dan mulai belajar bersama!
                </p>
              </div>
            </div>

            <Link
              to="/join"
              className="inline-flex h-[48px] shrink-0 items-center justify-center gap-2.5 whitespace-nowrap rounded-[12px] px-5 font-display text-[15px] font-bold text-white shadow-[0_7px_12px_rgba(53,50,107,0.18)] transition-all hover:-translate-y-0.5 hover:opacity-95 sm:px-6"
              style={{ backgroundImage: 'linear-gradient(90deg, #1555ff 0%, #3273ff 100%)' }}
            >
              <Plus className="size-5 shrink-0" strokeWidth={2.4} />
              <span>Bergabunglah dengan Kelas Baru</span>
            </Link>
          </div>

          {/* Search & Filter Row */}
          <div
            data-reveal
            data-reveal-delay="1"
            className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-[#e6ecfa] bg-white/95 p-3.5 shadow-[0_6px_18px_rgba(53,50,107,0.05)]"
          >
            <div className="flex flex-wrap gap-2 rounded-[14px] bg-[#f4f7ff] p-1">
              {(
                [
                  { id: 'all', label: `Semua Kelas (${classes.length})` },
                  { id: 'joined', label: `Sudah Diikuti (${classes.filter((c) => c.joined).length})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`h-[36px] whitespace-nowrap rounded-[10px] px-4 font-display text-[13px] font-bold transition-colors ${
                    statusFilter === tab.id
                      ? 'bg-brand text-white shadow-xs'
                      : 'text-[#3e4279] hover:bg-white hover:text-brand'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <label className="relative block w-full sm:w-[320px]">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#64738b]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari kelas, sekolah, atau nama guru..."
                className="h-[42px] w-full rounded-[14px] border border-[#dce6fb] bg-[#fafcff] pl-10 pr-4 font-display text-[13.5px] font-medium text-[#292960] placeholder:text-[#7c89a6] focus:border-brand focus:bg-white focus:outline-none"
              />
            </label>
          </div>

          {/* Class Cards Grid */}
          {filteredClasses.length === 0 ? (
            <div data-reveal className="mt-8 rounded-[18px] border border-[#e8e3f6] bg-white p-10 text-center">
              <p className="font-display text-lg font-bold text-[#292960]">
                Tidak ada kelas yang cocok dengan pencarianmu.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  setStatusFilter('all')
                }}
                className="mt-4 inline-flex h-10 items-center justify-center rounded-[12px] bg-brand px-5 font-display text-sm font-bold text-white hover:bg-brand-hover"
              >
                Tampilkan Semua Kelas
              </button>
            </div>
          ) : (
            <div className="mt-7 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredClasses.map((cls) => (
                <Link
                  key={cls.id}
                  to={`/classes/${cls.id}`}
                  data-reveal
                  className="group flex min-h-[144px] items-center gap-4 rounded-[18px] bg-white/[0.95] p-5 shadow-[0_5px_14px_rgba(53,50,107,0.08)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_26px_rgba(36,107,253,0.14)] sm:gap-5"
                >
                  <img
                    src={graduationCapImg}
                    alt=""
                    className="h-[78px] w-[84px] shrink-0 transition-transform duration-300 group-hover:scale-105 sm:h-[90px] sm:w-[98px]"
                  />

                  <div className="h-[90px] w-px shrink-0 bg-[#b6b1d6]" />

                  <div className="min-w-0 flex-1">
                    <h2 className="font-display text-[18px] font-bold leading-snug text-[#292960] group-hover:text-brand xl:text-[19px]">
                      {cls.name}
                    </h2>

                    <div className="mt-0.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-display text-[15px] font-medium text-[#3e4279] sm:text-[16px]">
                          {cls.school}
                        </p>
                        <span className="mt-2.5 inline-flex h-[27px] max-w-full items-center gap-1.5 rounded-[10px] bg-[#f4f2fc] px-2.5 font-display text-[12px] font-medium text-[#292960]">
                          <UserRound className="size-3.5 shrink-0 text-[#303469]" />
                          <span className="truncate">By : {cls.teacher}</span>
                        </span>
                      </div>

                      <img
                        src={openClassBadgeImg}
                        alt="Buka kelas"
                        className="size-[30px] shrink-0 transition-transform group-hover:translate-x-1"
                      />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* Helper Divider Line */}
          <div data-reveal className="mt-16 flex items-center justify-center gap-5 sm:mt-24">
            <span className="hidden h-px w-[84px] bg-[#c8c2fc] sm:block" />
            <p className="text-center font-display text-[15px] font-medium text-[#3e4279] sm:text-[16px]">
              Tugas dari kelas-kelas ini, jika ada, akan terlihat di Halaman Beranda
            </p>
            <span className="hidden h-px w-[84px] bg-[#c8c2fc] sm:block" />
          </div>
        </main>
      </StudentPageBackdrop>

      <PublicFooter />
    </div>
  )
}
