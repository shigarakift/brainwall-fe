import type { CapabilityFlag } from '@/lib/rpc/contract'

export interface EnvironmentCapabilities {
  isWhatsAppIab: boolean
  isLimitedWebView: boolean
  supportsFullscreen: boolean
  localStorageAvailable: boolean
  capabilities: CapabilityFlag[]
}

export interface DetectEnvironmentOptions {
  userAgent?: string
  doc?: Pick<Document, 'documentElement'>
  storage?: Pick<Storage, 'setItem' | 'removeItem'>
}

function checkLocalStorage(storage?: Pick<Storage, 'setItem' | 'removeItem'>): boolean {
  try {
    const target = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined)
    if (!target) return false
    const probeKey = '__bw_probe__'
    target.setItem(probeKey, '1')
    target.removeItem(probeKey)
    return true
  } catch {
    return false
  }
}

export function detectEnvironment(
  options: DetectEnvironmentOptions = {},
): EnvironmentCapabilities {
  const ua =
    options.userAgent ??
    (typeof navigator !== 'undefined' ? navigator.userAgent : '')
  const doc = options.doc ?? (typeof document !== 'undefined' ? document : undefined)

  const isWhatsAppIab = /WhatsApp/i.test(ua)
  const isAndroidWebView = /Android/i.test(ua) && /;\s*wv\)/i.test(ua)
  const isIosWebView =
    /(iPhone|iPad|iPod)/i.test(ua) &&
    /AppleWebKit/i.test(ua) &&
    !/Safari\//i.test(ua)

  const isLimitedWebView = isWhatsAppIab || isAndroidWebView || isIosWebView

  const requestFs = doc?.documentElement
    ? (doc.documentElement as unknown as { requestFullscreen?: unknown }).requestFullscreen
    : undefined
  const supportsFullscreen = typeof requestFs === 'function'
  const localStorageAvailable = checkLocalStorage(options.storage)

  const capabilities: CapabilityFlag[] = []
  if (isLimitedWebView) {
    capabilities.push('lingkungan_terbatas')
  }
  if (!supportsFullscreen) {
    capabilities.push('no_fullscreen')
  }

  return {
    isWhatsAppIab,
    isLimitedWebView,
    supportsFullscreen,
    localStorageAvailable,
    capabilities,
  }
}
