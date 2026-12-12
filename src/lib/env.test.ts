import { describe, expect, it } from 'vitest'
import { parseEnv } from '@/lib/env'

describe('parseEnv', () => {
  it('memvalidasi konfigurasi lengkap dengan VITE_USE_MOCK=false', () => {
    const parsed = parseEnv({
      VITE_SUPABASE_URL: 'https://example.supabase.co/',
      VITE_SUPABASE_ANON_KEY: 'sb_publishable_dummy_key',
      VITE_APP_BASE_URL: 'http://localhost:5173/',
      VITE_USE_MOCK: 'false',
    })

    expect(parsed).toEqual({
      VITE_SUPABASE_URL: 'https://example.supabase.co',
      VITE_SUPABASE_ANON_KEY: 'sb_publishable_dummy_key',
      VITE_APP_BASE_URL: 'http://localhost:5173',
      VITE_USE_MOCK: false,
    })
  })

  it('gagal dengan pesan jelas saat variabel wajib hilang di mode non-mock', () => {
    expect(() =>
      parseEnv({
        VITE_USE_MOCK: 'false',
      }),
    ).toThrow(/VITE_SUPABASE_URL.*VITE_SUPABASE_ANON_KEY.*VITE_APP_BASE_URL/)
  })

  it('menolak nilai placeholder TODO_FILL_MANUALLY dan akhiran /rest/v1', () => {
    expect(() =>
      parseEnv({
        VITE_SUPABASE_URL: 'https://example.supabase.co/rest/v1',
        VITE_SUPABASE_ANON_KEY: 'TODO_FILL_MANUALLY',
        VITE_APP_BASE_URL: 'http://localhost:5173',
        VITE_USE_MOCK: 'false',
      }),
    ).toThrow(/\/rest\/v1/)
  })

  it('mengizinkan mode mock tanpa URL maupun anon key', () => {
    const parsed = parseEnv({
      VITE_USE_MOCK: 'true',
    })

    expect(parsed.VITE_USE_MOCK).toBe(true)
    expect(parsed.VITE_SUPABASE_URL).toBe('http://127.0.0.1:54321')
    expect(parsed.VITE_SUPABASE_ANON_KEY).toBe('mock-anon-key')
    expect(parsed.VITE_APP_BASE_URL).toBe('http://localhost:5173')
  })

  it('menolak nilai VITE_USE_MOCK selain boolean', () => {
    expect(() =>
      parseEnv({
        VITE_USE_MOCK: 'iya',
      }),
    ).toThrow(/VITE_USE_MOCK/)
  })
})
