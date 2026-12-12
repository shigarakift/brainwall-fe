import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import * as compressMod from '@/lib/storage/compress'
import { supabase } from '@/lib/supabase/client'
import {
  ACTIVITY_IMAGES_BUCKET,
  ASSET_CACHE_CONTROL,
  uploadActivityImage,
} from './imageUploadService'
import { ImageUploader } from './ImageUploader'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('ImageUploader & uploadActivityImage (TASK-110)', () => {
  it('menolak gambar ke-21 dan menolak SVG lewat compressImage', async () => {
    const pngFile = new File(['abc'], 'soal.png', { type: 'image/png' })
    await expect(
      uploadActivityImage({
        userId: 'uid-1',
        activityId: 'act-1',
        file: pngFile,
        currentAssetCount: 20,
      }),
    ).rejects.toThrow(/20 gambar/)

    const svgFile = new File(['<svg></svg>'], 'bad.svg', { type: 'image/svg+xml' })
    await expect(
      uploadActivityImage({
        userId: 'uid-1',
        activityId: 'act-1',
        file: svgFile,
        currentAssetCount: 0,
      }),
    ).rejects.toThrow(/SVG tidak diizinkan/)
  })

  it('mengunggah ke activity-images/<uid>/<activity_id>/<uuid>.webp dengan cacheControl 31536000 dan mendaftarkan assets', async () => {
    const webpOut = new File(['webp-data'], 'soal.webp', { type: 'image/webp' })
    const compressSpy = vi.spyOn(compressMod, 'compressImage').mockResolvedValue(webpOut)

    const uploadFn = vi.fn().mockResolvedValue({ data: { path: 'x' }, error: null })
    const getPublicUrlFn = vi.fn((path: string) => ({
      data: { publicUrl: `https://cdn.test/${path}` },
    }))
    const insertFn = vi.fn().mockResolvedValue({ error: null })

    vi.spyOn(supabase.storage, 'from').mockReturnValue({
      upload: uploadFn,
      getPublicUrl: getPublicUrlFn,
    } as never)
    vi.spyOn(supabase, 'from').mockReturnValue({
      insert: insertFn,
    } as never)

    const onChangeUrl = vi.fn()
    render(
      <ImageUploader
        userId="guru-1"
        activityId="act-9"
        imageUrl={null}
        currentAssetCount={3}
        featureEnabled
        onChangeUrl={onChangeUrl}
      />,
    )

    const fileInput = screen.getByLabelText('Pilih gambar soal')
    const rawFile = new File(['raw'], 'foto.jpg', { type: 'image/jpeg' })
    fireEvent.change(fileInput, { target: { files: [rawFile] } })

    await waitFor(() => {
      expect(onChangeUrl).toHaveBeenCalledWith(
        expect.stringMatching(/^https:\/\/cdn\.test\/guru-1\/act-9\/.+\.webp$/),
      )
    })

    expect(compressSpy).toHaveBeenCalledTimes(1)
    expect(supabase.storage.from).toHaveBeenCalledWith(ACTIVITY_IMAGES_BUCKET)
    expect(uploadFn).toHaveBeenCalledWith(
      expect.stringMatching(/^guru-1\/act-9\/.+\.webp$/),
      webpOut,
      expect.objectContaining({
        cacheControl: ASSET_CACHE_CONTROL,
        contentType: 'image/webp',
      }),
    )
    expect(supabase.from).toHaveBeenCalledWith('assets')
    expect(insertFn).toHaveBeenCalledWith(
      expect.objectContaining({
        activity_id: 'act-9',
        mime_type: 'image/webp',
        ukuran_bytes: webpOut.size,
      }),
    )
  })

  it('merender pratinjau loading=lazy, input alt text, tombol hapus gambar, dan menyembunyikan uploader jika featureEnabled=false', () => {
    const onChangeUrl = vi.fn()
    const onChangeAlt = vi.fn()

    const { rerender, container } = render(
      <ImageUploader
        userId="guru-1"
        activityId="act-9"
        imageUrl="https://cdn.test/img.webp"
        altText="Diagram sel"
        featureEnabled={false}
        onChangeUrl={onChangeUrl}
      />,
    )
    expect(container.firstChild).toBeNull()

    rerender(
      <ImageUploader
        userId="guru-1"
        activityId="act-9"
        imageUrl="https://cdn.test/img.webp"
        altText="Diagram sel"
        featureEnabled
        onChangeUrl={onChangeUrl}
        onChangeAltText={onChangeAlt}
      />,
    )

    const img = screen.getByRole('img', { name: 'Diagram sel' })
    expect(img).toHaveAttribute('loading', 'lazy')

    fireEvent.change(screen.getByLabelText('Teks alternatif gambar'), {
      target: { value: 'Mitokondria' },
    })
    expect(onChangeAlt).toHaveBeenCalledWith('Mitokondria')

    fireEvent.click(screen.getByRole('button', { name: 'Hapus Gambar' }))
    expect(onChangeUrl).toHaveBeenCalledWith(null)
  })
})
