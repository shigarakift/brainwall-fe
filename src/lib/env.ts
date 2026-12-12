import { z } from 'zod'

const DEFAULT_MOCK_SUPABASE_URL = 'http://127.0.0.1:54321'
const DEFAULT_MOCK_ANON_KEY = 'mock-anon-key'
const DEFAULT_APP_BASE_URL = 'http://localhost:5173'

const useMockSchema = z.preprocess((val) => {
  if (val === undefined || val === '') return false
  if (val === true || val === 'true') return true
  if (val === false || val === 'false') return false
  return val
}, z.boolean({ error: 'VITE_USE_MOCK harus bernilai true atau false' }))

const httpUrlSchema = (fieldName: string) =>
  z
    .string({ error: `${fieldName} wajib diisi` })
    .trim()
    .min(1, `${fieldName} wajib diisi`)
    .refine((val) => !val.includes('TODO_FILL_MANUALLY'), `${fieldName} belum diisi (masih placeholder)`)
    .refine((val) => {
      try {
        const parsed = new URL(val)
        return parsed.protocol === 'http:' || parsed.protocol === 'https:'
      } catch {
        return false
      }
    }, `${fieldName} harus berupa URL http/https yang valid`)

const nonPlaceholderString = (fieldName: string) =>
  z
    .string({ error: `${fieldName} wajib diisi` })
    .trim()
    .min(1, `${fieldName} wajib diisi`)
    .refine((val) => !val.includes('TODO_FILL_MANUALLY'), `${fieldName} belum diisi (masih placeholder)`)

const optionalHttpUrlSchema = (fieldName: string, fallback: string) =>
  z.preprocess(
    (val) => (typeof val === 'string' && val.trim() === '' ? undefined : val),
    httpUrlSchema(fieldName).optional().default(fallback),
  )

const optionalKeySchema = (fieldName: string, fallback: string) =>
  z.preprocess(
    (val) => (typeof val === 'string' && val.trim() === '' ? undefined : val),
    nonPlaceholderString(fieldName).optional().default(fallback),
  )

const realEnvSchema = z.object({
  VITE_USE_MOCK: z.literal(false),
  VITE_SUPABASE_URL: httpUrlSchema('VITE_SUPABASE_URL').refine(
    (val) => !val.endsWith('/rest/v1') && !val.endsWith('/rest/v1/'),
    'VITE_SUPABASE_URL tidak boleh diakhiri /rest/v1',
  ),
  VITE_SUPABASE_ANON_KEY: nonPlaceholderString('VITE_SUPABASE_ANON_KEY'),
  VITE_APP_BASE_URL: httpUrlSchema('VITE_APP_BASE_URL'),
})

const mockEnvSchema = z.object({
  VITE_USE_MOCK: z.literal(true),
  VITE_SUPABASE_URL: optionalHttpUrlSchema('VITE_SUPABASE_URL', DEFAULT_MOCK_SUPABASE_URL),
  VITE_SUPABASE_ANON_KEY: optionalKeySchema('VITE_SUPABASE_ANON_KEY', DEFAULT_MOCK_ANON_KEY),
  VITE_APP_BASE_URL: optionalHttpUrlSchema('VITE_APP_BASE_URL', DEFAULT_APP_BASE_URL),
})

export interface AppEnv {
  VITE_SUPABASE_URL: string
  VITE_SUPABASE_ANON_KEY: string
  VITE_APP_BASE_URL: string
  VITE_USE_MOCK: boolean
}

export function parseEnv(raw: Record<string, unknown>): AppEnv {
  const useMockResult = useMockSchema.safeParse(raw.VITE_USE_MOCK)
  if (!useMockResult.success) {
    const messages = useMockResult.error.issues.map((issue) => issue.message).join('; ')
    throw new Error(`Konfigurasi environment tidak valid: ${messages}`)
  }

  const candidate = {
    VITE_USE_MOCK: useMockResult.data,
    VITE_SUPABASE_URL: raw.VITE_SUPABASE_URL,
    VITE_SUPABASE_ANON_KEY: raw.VITE_SUPABASE_ANON_KEY,
    VITE_APP_BASE_URL: raw.VITE_APP_BASE_URL,
  }

  const result = useMockResult.data
    ? mockEnvSchema.safeParse(candidate)
    : realEnvSchema.safeParse(candidate)

  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ')
    throw new Error(`Konfigurasi environment tidak valid: ${details}`)
  }

  return {
    ...result.data,
    VITE_SUPABASE_URL: result.data.VITE_SUPABASE_URL.replace(/\/+$/, ''),
    VITE_APP_BASE_URL: result.data.VITE_APP_BASE_URL.replace(/\/+$/, ''),
  }
}

function readRuntimeEnv(): AppEnv {
  const raw: Record<string, unknown> = { ...import.meta.env }
  if (import.meta.env.MODE === 'test' && raw.VITE_USE_MOCK === undefined && !raw.VITE_SUPABASE_URL) {
    raw.VITE_USE_MOCK = 'true'
  }
  return parseEnv(raw)
}

export const env: AppEnv = readRuntimeEnv()
