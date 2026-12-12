import { z } from 'zod'

export const TimerDetikSchema = z.union([
  z.literal(10),
  z.literal(20),
  z.literal(30),
  z.literal(60),
  z.null(),
])
export type TimerDetik = z.infer<typeof TimerDetikSchema>

const baseSessionSettingsShape = {
  timer_detik: TimerDetikSchema,
  acak_soal: z.boolean(),
  acak_opsi: z.boolean(),
  jumlah_nyawa: z.number().int().min(1).max(5),
  ronde_detik: z.number().int().min(30).max(120),
  mole_ms: z.number().int().min(800).max(3000),
  spawn_ms: z.number().int().min(500).max(2000),
  cek_instan: z.boolean(),
  izinkan_main_ulang: z.boolean(),
  wajib_nama_asli: z.boolean(),
}

export const SessionSettingsSchema = z
  .object({
    timer_detik: baseSessionSettingsShape.timer_detik.default(null),
    acak_soal: baseSessionSettingsShape.acak_soal.default(false),
    acak_opsi: baseSessionSettingsShape.acak_opsi.default(false),
    jumlah_nyawa: baseSessionSettingsShape.jumlah_nyawa.default(3),
    ronde_detik: baseSessionSettingsShape.ronde_detik.default(60),
    mole_ms: baseSessionSettingsShape.mole_ms.default(1500),
    spawn_ms: baseSessionSettingsShape.spawn_ms.default(900),
    cek_instan: baseSessionSettingsShape.cek_instan.default(false),
    izinkan_main_ulang: baseSessionSettingsShape.izinkan_main_ulang.default(false),
    wajib_nama_asli: baseSessionSettingsShape.wajib_nama_asli.default(true),
  })
  .strict()

export type SessionSettings = z.infer<typeof SessionSettingsSchema>

export const SessionSettingsPatchSchema = z.object(baseSessionSettingsShape).partial().strict()
export type SessionSettingsPatch = z.infer<typeof SessionSettingsPatchSchema>

export const DEFAULT_SESSION_SETTINGS: SessionSettings = SessionSettingsSchema.parse({})

function stripUndefined<T extends Record<string, unknown>>(obj: T): Partial<T> {
  const out: Partial<T> = {}
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      ;(out as Record<string, unknown>)[key] = value
    }
  }
  return out
}

export function mergeSettings(
  template: SessionSettingsPatch | Record<string, unknown> = {},
  session: SessionSettingsPatch | Record<string, unknown> = {},
): SessionSettings {
  const parsedTemplate = SessionSettingsPatchSchema.parse(template)
  const parsedSession = SessionSettingsPatchSchema.parse(session)

  return SessionSettingsSchema.parse({
    ...DEFAULT_SESSION_SETTINGS,
    ...stripUndefined(parsedTemplate),
    ...stripUndefined(parsedSession),
  })
}
