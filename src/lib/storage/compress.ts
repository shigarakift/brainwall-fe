import imageCompression from 'browser-image-compression'

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const

export const TARGET_IMAGE_BYTES = 80 * 1024
export const MAX_IMAGE_BYTES = 200 * 1024
export const MAX_IMAGE_DIMENSION = 900

const QUALITY_FALLBACKS = [0.85, 0.7, 0.55, 0.4] as const

export type ImageCompressionFn = (
  ...args: Parameters<typeof imageCompression>
) => ReturnType<typeof imageCompression>

function replaceExtensionWithWebp(name: string): string {
  const dot = name.lastIndexOf('.')
  const base = dot > 0 ? name.slice(0, dot) : name || 'image'
  return `${base}.webp`
}

function normalizeWebpFile(blob: Blob, originalName: string): File {
  const fileName = replaceExtensionWithWebp(originalName)
  if (blob instanceof File && blob.type === 'image/webp' && blob.name === fileName) {
    return blob
  }
  return new File([blob], fileName, { type: 'image/webp' })
}

export function isSupportedImageMime(mimeType: string): boolean {
  return (ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(mimeType.toLowerCase())
}

export async function compressImage(
  file: File,
  compressor: ImageCompressionFn = imageCompression,
): Promise<File> {
  if (!isSupportedImageMime(file.type)) {
    throw new Error(
      'Format gambar tidak didukung. Gunakan file JPG, PNG, atau WebP (SVG tidak diizinkan).',
    )
  }

  let latestResult: File | null = null

  for (const quality of QUALITY_FALLBACKS) {
    const compressed = await compressor(file, {
      maxSizeMB: 0.08,
      maxWidthOrHeight: MAX_IMAGE_DIMENSION,
      useWebWorker: true,
      fileType: 'image/webp',
      initialQuality: quality,
    })

    const normalized = normalizeWebpFile(compressed, file.name)
    latestResult = normalized

    if (normalized.size <= TARGET_IMAGE_BYTES) {
      return normalized
    }
  }

  if (latestResult && latestResult.size <= MAX_IMAGE_BYTES) {
    return latestResult
  }

  throw new Error(
    'Ukuran gambar masih melebihi batas 200 KB setelah kompresi. Pilih gambar yang lebih ringan.',
  )
}
