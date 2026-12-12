import type { IntegrityEvent } from '@/lib/rpc/contract'

/**
 * Catatan batas jujur (FR-INT-05):
 * Web browser tidak dapat mengunci perangkat siswa sepenuhnya.
 * Flag integritas merupakan bukti pendukung untuk ditinjau guru, bukan vonis otomatis.
 */

export const HIDDEN_THRESHOLD_MS = 3000
export const OFFLINE_SOFT_MAX_MS = 120_000

export interface DetectorOptions {
  skipFullscreenCheck?: boolean
  isSubmittingFinished?: () => boolean
}

export function startDetector(
  emit: (event: IntegrityEvent) => void,
  options: DetectorOptions = {},
): () => void {
  const startedAt = performance.now()
  const relMs = () => Math.max(0, Math.round(performance.now() - startedAt))

  let hiddenStartedAt: number | null = null
  let hiddenTimer: ReturnType<typeof setTimeout> | null = null
  let hiddenCountedAsHard = false

  let blurStartedAt: number | null = null
  let offlineStartedAt: number | null = null

  const clearHiddenTimer = () => {
    if (hiddenTimer !== null) {
      clearTimeout(hiddenTimer)
      hiddenTimer = null
    }
  }

  const onVisibilityChange = () => {
    if (document.visibilityState === 'hidden') {
      hiddenStartedAt = performance.now()
      hiddenCountedAsHard = false
      clearHiddenTimer()
      hiddenTimer = setTimeout(() => {
        if (document.visibilityState === 'hidden' && hiddenStartedAt !== null) {
          hiddenCountedAsHard = true
          emit({
            jenis: 'tab_tersembunyi',
            metadata: {
              t_rel_ms: relMs(),
              durasi_ms: Math.round(performance.now() - hiddenStartedAt),
            },
          })
        }
      }, HIDDEN_THRESHOLD_MS + 1)
    } else if (hiddenStartedAt !== null) {
      const durasiMs = Math.max(0, Math.round(performance.now() - hiddenStartedAt))
      clearHiddenTimer()
      if (!hiddenCountedAsHard && durasiMs < HIDDEN_THRESHOLD_MS) {
        emit({
          jenis: 'fokus_hilang_singkat',
          metadata: {
            t_rel_ms: relMs(),
            durasi_ms: durasiMs,
          },
        })
      }
      hiddenStartedAt = null
      hiddenCountedAsHard = false
    }
  }

  const onBlur = () => {
    if (document.visibilityState !== 'hidden' && blurStartedAt === null) {
      blurStartedAt = performance.now()
    }
  }

  const onFocus = () => {
    if (blurStartedAt !== null) {
      const durasiMs = Math.max(0, Math.round(performance.now() - blurStartedAt))
      blurStartedAt = null
      if (durasiMs < HIDDEN_THRESHOLD_MS && hiddenStartedAt === null) {
        emit({
          jenis: 'fokus_hilang_singkat',
          metadata: {
            t_rel_ms: relMs(),
            durasi_ms: durasiMs,
          },
        })
      }
    }
  }

  const onFullscreenChange = () => {
    if (options.skipFullscreenCheck || options.isSubmittingFinished?.()) {
      return
    }
    if (!document.fullscreenElement) {
      emit({
        jenis: 'keluar_fullscreen',
        metadata: { t_rel_ms: relMs() },
      })
    }
  }

  const onOffline = () => {
    if (offlineStartedAt === null) {
      offlineStartedAt = performance.now()
    }
  }

  const onOnline = () => {
    if (offlineStartedAt !== null) {
      const durasiMs = Math.max(0, Math.round(performance.now() - offlineStartedAt))
      offlineStartedAt = null
      if (durasiMs < OFFLINE_SOFT_MAX_MS) {
        emit({
          jenis: 'koneksi_terputus',
          metadata: {
            t_rel_ms: relMs(),
            durasi_ms: durasiMs,
          },
        })
      }
    }
  }

  document.addEventListener('visibilitychange', onVisibilityChange)
  document.addEventListener('fullscreenchange', onFullscreenChange)
  window.addEventListener('blur', onBlur)
  window.addEventListener('focus', onFocus)
  window.addEventListener('offline', onOffline)
  window.addEventListener('online', onOnline)

  return () => {
    clearHiddenTimer()
    document.removeEventListener('visibilitychange', onVisibilityChange)
    document.removeEventListener('fullscreenchange', onFullscreenChange)
    window.removeEventListener('blur', onBlur)
    window.removeEventListener('focus', onFocus)
    window.removeEventListener('offline', onOffline)
    window.removeEventListener('online', onOnline)
  }
}
