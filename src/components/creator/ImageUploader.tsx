import { useRef, useState, type DragEvent } from 'react'
import { ImagePlus, Loader2, Trash2 } from 'lucide-react'
import {
  isFeatureImagesEnabled,
  MAX_IMAGES_PER_ACTIVITY,
  uploadActivityImage,
} from './imageUploadService'

export interface ImageUploaderProps {
  userId: string
  activityId: string
  imageUrl: string | null
  altText?: string
  currentAssetCount?: number
  featureEnabled?: boolean
  onChangeUrl: (url: string | null) => void
  onChangeAltText?: (alt: string) => void
  onUploadSuccess?: (info: { storagePath: string; publicUrl: string }) => void
}

export function ImageUploader({
  userId,
  activityId,
  imageUrl,
  altText = '',
  currentAssetCount = 0,
  featureEnabled = isFeatureImagesEnabled(),
  onChangeUrl,
  onChangeAltText,
  onUploadSuccess,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  if (!featureEnabled) {
    return null
  }

  const handleFile = async (file: File | null | undefined) => {
    if (!file || isUploading) return
    setErrorMessage(null)
    setIsUploading(true)

    try {
      const uploaded = await uploadActivityImage({
        userId,
        activityId,
        file,
        currentAssetCount,
      })
      onChangeUrl(uploaded.publicUrl)
      onUploadSuccess?.({
        storagePath: uploaded.storagePath,
        publicUrl: uploaded.publicUrl,
      })
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Gagal mengunggah gambar soal.',
      )
    } finally {
      setIsUploading(false)
      if (inputRef.current) {
        inputRef.current.value = ''
      }
    }
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragging(false)
    const dropped = event.dataTransfer.files?.[0]
    void handleFile(dropped)
  }

  return (
    <div className="space-y-2.5">
      {imageUrl ? (
        <div className="space-y-2 rounded-xl border border-border-subtle bg-surface-panel p-3">
          <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-surface">
            <img
              src={imageUrl}
              alt={altText.trim() || 'Pratinjau gambar soal'}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              type="text"
              aria-label="Teks alternatif gambar"
              placeholder="Deskripsi gambar untuk aksesibilitas (opsional)"
              value={altText}
              onChange={(e) => onChangeAltText?.(e.target.value)}
              className="h-11 flex-1 rounded-xl border border-border-subtle bg-surface px-3 text-sm text-ink"
            />
            <button
              type="button"
              onClick={() => {
                onChangeUrl(null)
                setErrorMessage(null)
              }}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-status-danger/30 bg-status-danger/10 px-3.5 text-sm font-bold text-status-danger hover:bg-status-danger/20"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Hapus Gambar</span>
            </button>
          </div>
        </div>
      ) : (
        <div
          role="region"
          aria-label="Area seret dan lepas gambar soal"
          onDragOver={(e) => {
            e.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-5 text-center transition-colors ${
            isDragging
              ? 'border-brand bg-brand-tint'
              : 'border-border-subtle bg-surface-panel'
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            aria-label="Pilih gambar soal"
            onChange={(e) => void handleFile(e.target.files?.[0])}
            className="sr-only"
          />

          {isUploading ? (
            <div className="flex items-center gap-2 text-sm font-bold text-brand">
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              <span>Mengompres &amp; Mengunggah...</span>
            </div>
          ) : (
            <>
              <ImagePlus className="h-7 w-7 text-brand" aria-hidden="true" />
              <p className="text-xs font-semibold text-ink-secondary">
                Seret gambar JPG/PNG/WebP ke sini atau klik tombol di bawah (maks{' '}
                {MAX_IMAGES_PER_ACTIVITY} gambar/aktivitas).
              </p>
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-brand-border bg-surface px-4 text-sm font-bold text-brand hover:bg-brand-tint"
              >
                Pilih Gambar
              </button>
            </>
          )}
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-status-danger/30 bg-status-danger/10 px-3 py-2 text-xs font-semibold text-status-danger"
        >
          {errorMessage}
        </div>
      )}
    </div>
  )
}
