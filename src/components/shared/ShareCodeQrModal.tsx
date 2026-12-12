import { useEffect, useMemo, useState } from 'react'
import {
  Check,
  Copy,
  Download,
  Gamepad2,
  GraduationCap,
  QrCode,
  X,
} from 'lucide-react'
import logoMarkSvg from '@/assets/brand/logo-mark.svg'
import { usePreview } from '@/context/PreviewContext'

export interface ShareCodeTarget {
  kind: 'class' | 'quiz'
  code: string
  title: string
  subtitle?: string
  joinPath?: string
  simulatePath?: string
}

interface ShareCodeQrModalProps {
  target: ShareCodeTarget | null
  onClose: () => void
}

function buildQrMatrix(seedText: string, size = 21): boolean[][] {
  const matrix: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false))

  const placeFinder = (top: number, left: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6
        const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4
        matrix[top + r]![left + c] = isBorder || isCenter
      }
    }
  }

  placeFinder(0, 0)
  placeFinder(0, size - 7)
  placeFinder(size - 7, 0)

  // Timing strips
  for (let i = 8; i < size - 8; i++) {
    matrix[6]![i] = i % 2 === 0
    matrix[i]![6] = i % 2 === 0
  }

  // Deterministic pseudo-random modules from seedText
  let hash = 2166136261
  for (let i = 0; i < seedText.length; i++) {
    hash ^= seedText.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }

  const inReserved = (r: number, c: number) => {
    const topLeft = r < 8 && c < 8
    const topRight = r < 8 && c >= size - 8
    const bottomLeft = r >= size - 8 && c < 8
    const timing = r === 6 || c === 6
    const centerLogo = r >= 8 && r <= 12 && c >= 8 && c <= 12
    return topLeft || topRight || bottomLeft || timing || centerLogo
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (inReserved(r, c)) continue
      hash ^= (r * 31 + c * 17) & 0xff
      hash = Math.imul(hash, 16777619)
      matrix[r]![c] = ((hash >>> 15) & 1) === 1
    }
  }

  return matrix
}

export function ShareCodeQrModal({ target, onClose }: ShareCodeQrModalProps) {
  const { showToast } = usePreview()
  const [tab, setTab] = useState<'code' | 'qr'>('code')
  const [copiedType, setCopiedType] = useState<'code' | 'link' | null>(null)

  useEffect(() => {
    setTab('code')
    setCopiedType(null)
  }, [target?.code])

  useEffect(() => {
    if (!target) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [target, onClose])

  const matrix = useMemo(
    () => (target ? buildQrMatrix(`${target.kind}:${target.code}:${target.title}`) : []),
    [target],
  )

  if (!target) return null

  const isClass = target.kind === 'class'
  const joinUrl = `${window.location.origin}${target.joinPath ?? `/join/${target.code}`}`

  const handleCopy = async (text: string, type: 'code' | 'link') => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // ignore clipboard fallback
    }
    setCopiedType(type)
    showToast(type === 'code' ? `Kode ${text} disalin!` : 'Tautan undangan disalin!')
    window.setTimeout(() => setCopiedType((cur) => (cur === type ? null : cur)), 2000)
  }

  const handleDownloadQr = () => {
    const cell = 10
    const pad = 20
    const dim = matrix.length * cell + pad * 2
    const rects = matrix
      .flatMap((row, r) =>
        row.map((on, c) =>
          on
            ? `<rect x="${pad + c * cell}" y="${pad + r * cell}" width="${cell}" height="${cell}" rx="2" fill="#102678"/>`
            : '',
        ),
      )
      .filter(Boolean)
      .join('')
    const centerBoxSize = cell * 4.4
    const centerBoxOffset = (dim - centerBoxSize) / 2
    const brainScale = (cell * 3.1) / 43.7
    const brainTx = dim / 2 - (43.7 * brainScale) / 2
    const brainTy = dim / 2 - (35.65 * brainScale) / 2
    const centerBrain = `<rect x="${centerBoxOffset}" y="${centerBoxOffset}" width="${centerBoxSize}" height="${centerBoxSize}" rx="10" fill="#ffffff" stroke="#e3ecff" stroke-width="2"/><g transform="translate(${brainTx.toFixed(2)} ${brainTy.toFixed(2)}) scale(${brainScale.toFixed(3)})"><path d="M30.57 19.81C33.5 18.8 38.75 17.05 40.5 14.21C41.07 13.28 40.14 12.44 40.14 11.91C40.7 11.09 42.91 11.99 43.27 13.01C44.37 16.15 40.31 17.95 38.52 19.86C38.65 20.08 38.79 20.32 38.94 20.53C40.33 22.39 40.49 24.72 39.56 26.83C39.45 27.07 39.34 27.32 39.23 27.57C38.85 28.12 38.58 28.57 38.12 29.07C37.96 29.22 37.79 29.37 37.61 29.52C36.12 30.74 34.72 31.29 32.79 31.08C32.27 32.16 32.4 32.72 31.38 33.89C30.59 34.81 29.47 35.36 28.28 35.43C26.97 35.51 25.08 34.78 24.75 33.35C24.5 32.29 24.64 30.87 24.61 29.76C24.54 27.8 24.64 25.76 24.56 23.81C24.02 23.93 22.66 23.95 22.64 24.57C22.7 26.62 22.5 28.98 22.64 31C23.03 36.57 16.71 36.56 14.96 32.05C13.65 32.93 12.14 32.98 10.74 32.25C8.98 31.35 7.21 28.94 7.97 26.86C8.23 26.14 9.74 26.24 10.37 26.13C11.85 25.92 13.62 25.88 15.05 25.44C16.25 26.22 15.95 27.54 17.51 26.71C17.88 25.96 17.84 25.6 17.47 24.88C16.36 24.49 14.81 24.96 13.59 25.07C9.88 25.36 5.01 26.44 1.69 24.25C0.11 23.21 -0.34 21.02 0.85 19.53C1.39 18.85 3.13 17.07 4.12 17.23C4.36 17.27 4.37 18.55 4.38 18.79C4.04 19.39 3.47 19.81 3.2 20.46C3.05 20.82 3.05 21.19 3.2 21.55C3.51 22.28 4.37 22.76 5.06 23.04C9.38 24.76 18.85 22.84 23.46 21.83C24.83 21.53 26.85 21.16 28.07 20.61C28.92 20.38 29.74 20.09 30.57 19.81Z" fill="#246BFD"/><path d="M18.1 0.74C18.33 0.72 18.55 0.71 18.78 0.71C19.83 0.7 20.84 1.13 21.59 1.89C22.71 3.03 22.53 4.07 22.58 5.54C22.62 6.59 22.6 7.64 22.61 8.7L22.62 20.81C18.15 21.71 14.15 22.28 9.54 22.35C8.67 22.34 7.54 22.26 6.76 21.75C5.13 20.71 5.14 18.07 6.12 16.57C6.39 16.16 6.83 15.79 7.14 15.33C5.84 13.07 6.63 10.32 8.32 8.49C9.59 7.1 11.24 6.45 13.1 6.41C13.2 3.63 15.35 1.08 18.1 0.74Z" fill="#246BFD"/><path d="M24.67 20.14C24.59 18.87 24.61 17.5 24.59 16.22C24.57 14 24.56 11.79 24.57 9.57C24.58 7.51 24.51 5.18 24.7 3.13C24.75 2.54 25.03 2 25.42 1.55C26.08 0.78 27.01 0.31 28.01 0.24C30.6 0.08 32.91 2.46 33.03 5.07C33.04 5.34 33.04 5.55 33.13 5.8C33.08 5.78 34.4 5.98 34.5 5.99C37.54 6.46 39.92 10.56 38.52 13.43C37.57 15.38 34.74 16.36 32.89 17.17C32.32 17.42 31.35 17.87 30.81 18.05C30.71 18.08 30.61 18.11 30.5 18.14C30.03 17.98 29.96 17.94 29.59 17.63C29.55 17.5 29.41 17.3 29.39 17.18C29.2 15.95 28.87 13.33 29.69 12.4C30.01 12.15 30.21 12.07 30.57 11.93C31.4 12.11 32.41 12.05 32.05 10.73C31.95 10.39 31.39 9.9 31.04 9.8C29.61 9.35 27.83 10.51 27.37 11.92C27 13.23 27.16 15.84 27.18 17.29C27.21 20.14 27.05 19.21 24.67 20.14Z" fill="#246BFD"/></g>`
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${dim}" height="${dim}" viewBox="0 0 ${dim} ${dim}"><rect width="${dim}" height="${dim}" rx="16" fill="#ffffff"/>${rects}${centerBrain}</svg>`
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `brainwall-qr-${target.code.toLowerCase()}.svg`
    a.click()
    URL.revokeObjectURL(url)
    showToast(`QR Code ${target.code} diunduh (.svg)`)
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-code-qr-title"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#091846]/60 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative my-auto w-full max-w-[490px] overflow-hidden rounded-[24px] border border-[#dce7ff] bg-white p-6 shadow-[0_24px_56px_rgba(9,36,119,0.28)] sm:p-7"
      >
        {/* Header */}
        {/* Header: Blue Icon Box + Clean Title (No decorative eyebrow pill) */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3.5">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-[#246bfd] text-white shadow-xs">
              {isClass ? <GraduationCap className="size-6" /> : <Gamepad2 className="size-6" />}
            </span>
            <div className="min-w-0">
              <h2
                id="share-code-qr-title"
                className="truncate font-display text-[20px] font-extrabold leading-tight text-[#102678]"
              >
                {target.title}
              </h2>
              {target.subtitle && (
                <p className="mt-0.5 truncate font-display text-[13px] font-medium text-[#586383]">
                  {target.subtitle}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal bagikan kode"
            className="flex size-9 shrink-0 items-center justify-center rounded-[12px] bg-[#eef3ff] text-[#102678] transition-colors hover:bg-[#dce7ff]"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Filter Switcher: Kode vs QR Code */}
        <div className="mt-5 grid grid-cols-2 gap-1.5 rounded-[14px] bg-[#f1f5ff] p-1.5">
          <button
            type="button"
            onClick={() => setTab('code')}
            className={`inline-flex h-[40px] items-center justify-center gap-2 rounded-[10px] font-display text-[13.5px] font-bold transition-all ${
              tab === 'code'
                ? 'bg-[#246bfd] text-white shadow-xs'
                : 'text-[#475569] hover:text-[#102678]'
            }`}
          >
            <Copy className="size-4" />
            <span>Bagikan Kode</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('qr')}
            className={`inline-flex h-[40px] items-center justify-center gap-2 rounded-[10px] font-display text-[13.5px] font-bold transition-all ${
              tab === 'qr'
                ? 'bg-[#246bfd] text-white shadow-xs'
                : 'text-[#475569] hover:text-[#102678]'
            }`}
          >
            <QrCode className="size-4" />
            <span>QR Code</span>
          </button>
        </div>

        {/* Content Body */}
        {tab === 'code' ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-[18px] border-2 border-dashed border-[#bdd2ff] bg-gradient-to-br from-[#f6f9ff] to-[#ebf2ff] p-5 text-center">
              <p className="font-display text-[11.5px] font-extrabold uppercase tracking-[0.12em] text-[#52658d]">
                {isClass ? 'Bagikan Kode Kelas Ini ke Murid' : 'Bagikan Kode Game Ini ke Murid'}
              </p>
              <p className="tabular mt-2 font-display text-[40px] font-extrabold leading-none tracking-[0.16em] text-[#102678]">
                {target.code}
              </p>
              <button
                type="button"
                onClick={() => void handleCopy(target.code, 'code')}
                className="mt-4 inline-flex h-[40px] items-center gap-2 rounded-[12px] bg-[#246bfd] px-5 font-display text-[13.5px] font-bold text-white shadow-xs transition-colors hover:bg-[#1959df]"
              >
                {copiedType === 'code' ? (
                  <>
                    <Check className="size-4" />
                    <span>Kode Tersalin!</span>
                  </>
                ) : (
                  <>
                    <Copy className="size-4" />
                    <span>Salin Kode ({target.code})</span>
                  </>
                )}
              </button>
            </div>

            <div>
              <p className="font-display text-[12px] font-bold text-[#52658d]">
                Atau bagikan tautan langsung:
              </p>
              <div className="mt-1.5 flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={joinUrl}
                  className="h-[42px] flex-1 rounded-[12px] border border-[#dce6fb] bg-[#f8fbff] px-3 font-display text-[12.5px] font-semibold text-[#102678] outline-none"
                />
                <button
                  type="button"
                  onClick={() => void handleCopy(joinUrl, 'link')}
                  className="inline-flex h-[42px] shrink-0 items-center gap-1.5 rounded-[12px] bg-[#eef3ff] px-4 font-display text-[12.5px] font-bold text-[#246bfd] hover:bg-[#dfe8ff]"
                >
                  {copiedType === 'link' ? <Check className="size-4" /> : <Copy className="size-4" />}
                  <span>{copiedType === 'link' ? 'Tersalin' : 'Salin'}</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-5 flex flex-col items-center rounded-[18px] border border-[#dce6fb] bg-[#f8fbff] p-5 text-center">
            <div className="relative rounded-[18px] border border-[#e3ecff] bg-white p-3.5 shadow-[0_8px_22px_rgba(16,38,120,0.08)]">
              <svg
                viewBox={`0 0 ${matrix.length} ${matrix.length}`}
                className="size-[176px]"
                aria-label={`QR Code untuk ${target.code}`}
              >
                {matrix.map((row, r) =>
                  row.map((on, c) =>
                    on ? (
                      <rect
                        key={`${r}-${c}`}
                        x={c}
                        y={r}
                        width={0.92}
                        height={0.92}
                        rx={0.18}
                        fill="#102678"
                      />
                    ) : null,
                  ),
                )}
              </svg>
              <span className="absolute left-1/2 top-1/2 flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[11px] border-2 border-[#e3ecff] bg-white p-1.5 shadow-sm">
                <img src={logoMarkSvg} alt="Brainwall" className="h-full w-full object-contain" />
              </span>
            </div>

            <p className="mt-3.5 font-display text-[13.5px] font-bold text-[#102678]">
              Scan QR atau masukkan kode <span className="text-[#246bfd]">{target.code}</span>
            </p>

            <div className="mt-4 flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={handleDownloadQr}
                className="inline-flex h-[38px] items-center gap-1.5 rounded-[12px] bg-[#246bfd] px-4 font-display text-[12.5px] font-bold text-white hover:bg-[#1959df]"
              >
                <Download className="size-4" />
                <span>Unduh QR (.svg)</span>
              </button>
              <button
                type="button"
                onClick={() => void handleCopy(joinUrl, 'link')}
                className="inline-flex h-[38px] items-center gap-1.5 rounded-[12px] bg-white px-4 font-display text-[12.5px] font-bold text-[#246bfd] ring-1 ring-[#dce6fb] hover:bg-[#eef4ff]"
              >
                <Copy className="size-4" />
                <span>Salin Tautan</span>
              </button>
            </div>
          </div>
        )}

        {/* Footer: Selesai only */}
        <div className="mt-5 border-t border-[#eef2fa] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-[44px] w-full items-center justify-center rounded-[12px] bg-[#246bfd] px-5 font-display text-[14px] font-bold text-white shadow-xs transition-colors hover:bg-[#1959df]"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  )
}

