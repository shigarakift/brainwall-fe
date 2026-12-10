import { Link } from 'react-router-dom'
import { BrainwallLogo } from '@/components/brand/BrainwallLogo'
import { FOOTER_COLUMNS } from '@/data/mockPart1'
import { usePreview } from '@/context/PreviewContext'

export function PublicFooter() {
  const { showToast } = usePreview()

  return (
    <footer className="border-t border-[#dce6f7] bg-surface-footer">
      <div className="mx-auto max-w-[1440px] px-4 pb-10 pt-12 sm:px-8 lg:px-[85px]">
        <div className="grid gap-10 lg:grid-cols-[340px_1fr]">
          <div>
            <BrainwallLogo variant="footer" to="/" />
            <p className="mt-5 font-display text-[19px] font-bold leading-[1.5] text-ink">
              Tempat belajar, bermain, dan tumbuh bersama.
            </p>
            <p className="mt-2 font-display text-[15px] font-medium leading-[1.5] text-ink-secondary">
              Jelajahi wadah materi pembelajaran dan game quiz soal, kumpulkan poin, dan rayakan setiap progres belajarmu.
            </p>
            <Link
              to="/login"
              className="mt-7 inline-flex h-[46px] w-[169px] items-center justify-center rounded-md border border-brand bg-brand font-display text-[16px] font-bold text-white transition-colors hover:bg-brand-hover"
            >
              Mulai belajar
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title}>
                <h3 className="font-display text-[17px] font-bold text-ink">{col.title}</h3>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((label) => (
                    <li key={label}>
                      <button
                        type="button"
                        onClick={() =>
                          showToast(`Topik "${label}" tersedia di katalog Part berikutnya.`)
                        }
                        className="text-left font-display text-[14px] font-medium text-ink-secondary transition-colors hover:text-brand"
                      >
                        {label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#cfdcf3] pt-6 font-display text-[14px] font-medium text-ink-secondary sm:flex-row sm:items-center">
          <p>© 2026 Brainwall Indonesia. All rights reserved.</p>
          <div className="flex flex-wrap gap-8">
            <button
              type="button"
              onClick={() => showToast('Kebijakan Privasi sesuai standar UU PDP No. 27/2022.')}
              className="transition-colors hover:text-brand"
            >
              Kebijakan privasi
            </button>
            <button
              type="button"
              onClick={() => showToast('Syarat & ketentuan penggunaan Brainwall.')}
              className="transition-colors hover:text-brand"
            >
              Syarat &amp; ketentuan
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}
