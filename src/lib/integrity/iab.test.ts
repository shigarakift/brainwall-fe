import { describe, expect, it } from 'vitest'
import { detectEnvironment } from '@/lib/integrity/iab'

const UA_WHATSAPP_ANDROID =
  'Mozilla/5.0 (Linux; Android 13; RMX3511 Build/TP1A.220624.014; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.6099.144 Mobile Safari/537.36 [FB_IAB/FB4A;WhatsApp/2.24.1.78]'

const UA_ANDROID_WEBVIEW =
  'Mozilla/5.0 (Linux; Android 12; Redmi Note 10 Build/SKQ1.210908.001; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/119.0.0.0 Mobile Safari/537.36'

const UA_CHROME_ANDROID =
  'Mozilla/5.0 (Linux; Android 12; Redmi Note 10) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36'

const UA_SAFARI_IOS =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1'

const UA_IOS_WEBVIEW =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148'

describe('detectEnvironment (WhatsApp IAB & capabilities)', () => {
  it('mendeteksi WhatsApp In-App Browser dan memberi flag lingkungan_terbatas', () => {
    const res = detectEnvironment({
      userAgent: UA_WHATSAPP_ANDROID,
      doc: { documentElement: { requestFullscreen: () => Promise.resolve() } as unknown as HTMLElement },
    })

    expect(res.isWhatsAppIab).toBe(true)
    expect(res.isLimitedWebView).toBe(true)
    expect(res.capabilities).toContain('lingkungan_terbatas')
  })

  it('mendeteksi Android WebView (; wv)) dan iOS WebView tanpa Safari/', () => {
    const androidWv = detectEnvironment({
      userAgent: UA_ANDROID_WEBVIEW,
      doc: { documentElement: { requestFullscreen: () => Promise.resolve() } as unknown as HTMLElement },
    })
    expect(androidWv.isLimitedWebView).toBe(true)
    expect(androidWv.capabilities).toEqual(['lingkungan_terbatas'])

    const iosWv = detectEnvironment({
      userAgent: UA_IOS_WEBVIEW,
      doc: { documentElement: {} as HTMLElement },
    })
    expect(iosWv.isLimitedWebView).toBe(true)
    expect(iosWv.capabilities).toEqual(['lingkungan_terbatas', 'no_fullscreen'])
  })

  it('tidak memberi flag lingkungan_terbatas pada Chrome Android dan Safari iOS biasa', () => {
    const chromeAndroid = detectEnvironment({
      userAgent: UA_CHROME_ANDROID,
      doc: { documentElement: { requestFullscreen: () => Promise.resolve() } as unknown as HTMLElement },
    })
    expect(chromeAndroid.isLimitedWebView).toBe(false)
    expect(chromeAndroid.supportsFullscreen).toBe(true)
    expect(chromeAndroid.capabilities).toEqual([])

    const safariIos = detectEnvironment({
      userAgent: UA_SAFARI_IOS,
      doc: { documentElement: {} as HTMLElement },
    })
    expect(safariIos.isLimitedWebView).toBe(false)
    expect(safariIos.supportsFullscreen).toBe(false)
    expect(safariIos.capabilities).toEqual(['no_fullscreen'])
  })

  it('menangani localStorage yang terblokir tanpa melempar exception', () => {
    const blockedStorage = {
      setItem: () => {
        throw new Error('QuotaExceededError')
      },
      removeItem: () => {
        throw new Error('SecurityError')
      },
    }

    const res = detectEnvironment({
      userAgent: UA_CHROME_ANDROID,
      storage: blockedStorage,
    })

    expect(res.localStorageAvailable).toBe(false)
  })
})
