import { compressImage } from '@/lib/storage/compress'
import { supabase } from '@/lib/supabase/client'

export const ACTIVITY_IMAGES_BUCKET = 'activity-images'
export const MAX_IMAGES_PER_ACTIVITY = 20
export const ASSET_CACHE_CONTROL = '31536000'

export function isFeatureImagesEnabled(): boolean {
  return import.meta.env.VITE_FF_IMAGES === 'true'
}

function generateAssetUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16)
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

export interface UploadActivityImageParams {
  userId: string
  activityId: string
  file: File
  currentAssetCount?: number
  compress?: typeof compressImage
}

export interface UploadedActivityImage {
  storagePath: string
  publicUrl: string
  ukuranBytes: number
  mimeType: 'image/webp' | 'image/jpeg' | 'image/png'
}

/**
 * Mengompresi gambar ke WebP, mengunggah ke `activity-images/<uid>/<activity_id>/<uuid>.webp`,
 * lalu mendaftarkan baris ke tabel `public.assets` dengan batas 20 gambar per aktivitas.
 */
export async function uploadActivityImage({
  userId,
  activityId,
  file,
  currentAssetCount = 0,
  compress = compressImage,
}: UploadActivityImageParams): Promise<UploadedActivityImage> {
  if (currentAssetCount >= MAX_IMAGES_PER_ACTIVITY) {
    throw new Error(
      `Batas maksimal ${MAX_IMAGES_PER_ACTIVITY} gambar per aktivitas telah tercapai.`,
    )
  }

  const compressedFile = await compress(file)
  const storagePath = `${userId}/${activityId}/${generateAssetUuid()}.webp`

  const uploadRes = await supabase.storage
    .from(ACTIVITY_IMAGES_BUCKET)
    .upload(storagePath, compressedFile, {
      cacheControl: ASSET_CACHE_CONTROL,
      contentType: 'image/webp',
      upsert: false,
    })

  if (uploadRes.error) {
    throw new Error(
      uploadRes.error.message || 'Gagal mengunggah gambar ke penyimpanan.',
    )
  }

  const insertRes = await supabase.from('assets').insert({
    activity_id: activityId,
    storage_path: storagePath,
    ukuran_bytes: compressedFile.size,
    mime_type: 'image/webp',
  })

  if (insertRes.error) {
    throw new Error(
      insertRes.error.message || 'Gagal mendaftarkan metadata gambar aktivitas.',
    )
  }

  const { data: urlData } = supabase.storage
    .from(ACTIVITY_IMAGES_BUCKET)
    .getPublicUrl(storagePath)

  return {
    storagePath,
    publicUrl: urlData.publicUrl,
    ukuranBytes: compressedFile.size,
    mimeType: 'image/webp',
  }
}
