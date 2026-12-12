import { describe, expect, it, vi } from 'vitest'
import {
  MAX_IMAGE_BYTES,
  TARGET_IMAGE_BYTES,
  compressImage,
  type ImageCompressionFn,
} from '@/lib/storage/compress'

function makeFile(name: string, type: string, sizeBytes: number): File {
  const bytes = new Uint8Array(sizeBytes)
  return new File([bytes], name, { type })
}

describe('compressImage', () => {
  it('menolak file SVG dan format non-gambar sebelum menjalankan kompresi', async () => {
    const svg = makeFile('diagram.svg', 'image/svg+xml', 1024)
    const stub = vi.fn<ImageCompressionFn>()

    await expect(compressImage(svg, stub)).rejects.toThrow(/Format gambar tidak didukung/)
    expect(stub).not.toHaveBeenCalled()
  })

  it('mengompres gambar JPG 3 MB ke WebP <= 80 KB pada pass pertama dengan opsi yang benar', async () => {
    const raw = makeFile('foto-kelas.jpg', 'image/jpeg', 3 * 1024 * 1024)
    const stub = vi.fn<ImageCompressionFn>(async () =>
      makeFile('foto-kelas.webp', 'image/webp', 64 * 1024),
    )

    const result = await compressImage(raw, stub)

    expect(stub).toHaveBeenCalledTimes(1)
    expect(stub).toHaveBeenCalledWith(raw, {
      maxSizeMB: 0.08,
      maxWidthOrHeight: 900,
      useWebWorker: true,
      fileType: 'image/webp',
      initialQuality: 0.85,
    })
    expect(result.type).toBe('image/webp')
    expect(result.name).toBe('foto-kelas.webp')
    expect(result.size).toBeLessThanOrEqual(TARGET_IMAGE_BYTES)
  })

  it('menurunkan initialQuality bertahap bila hasil > 80 KB hingga memenuhi target', async () => {
    const raw = makeFile('peta.png', 'image/png', 1500 * 1024)
    const stub = vi
      .fn<ImageCompressionFn>()
      .mockResolvedValueOnce(makeFile('peta.webp', 'image/webp', 120 * 1024))
      .mockResolvedValueOnce(makeFile('peta.webp', 'image/webp', 95 * 1024))
      .mockResolvedValueOnce(makeFile('peta.webp', 'image/webp', 72 * 1024))

    const result = await compressImage(raw, stub)

    expect(stub).toHaveBeenCalledTimes(3)
    expect(stub.mock.calls[0]?.[1].initialQuality).toBe(0.85)
    expect(stub.mock.calls[1]?.[1].initialQuality).toBe(0.7)
    expect(stub.mock.calls[2]?.[1].initialQuality).toBe(0.55)
    expect(result.size).toBe(72 * 1024)
  })

  it('menerima hasil antara 80 KB - 200 KB setelah semua fallback dicoba, dan menolak > 200 KB', async () => {
    const raw = makeFile('detail.png', 'image/png', 2 * 1024 * 1024)
    const borderlineStub = vi.fn<ImageCompressionFn>(async () =>
      makeFile('detail.webp', 'image/webp', 150 * 1024),
    )

    const okResult = await compressImage(raw, borderlineStub)
    expect(borderlineStub).toHaveBeenCalledTimes(4)
    expect(okResult.size).toBeLessThanOrEqual(MAX_IMAGE_BYTES)

    const tooBigStub = vi.fn<ImageCompressionFn>(async () =>
      makeFile('detail.webp', 'image/webp', 210 * 1024),
    )
    await expect(compressImage(raw, tooBigStub)).rejects.toThrow(/200 KB/)
  })
})
