import { useState, type FormEvent } from 'react'
import { Loader2, Shield, X } from 'lucide-react'
import { getErrorMessage } from '@/lib/microcopy/errors'
import {
  CreateSessionDataSchema,
  type CreateSessionArgs,
  type CreateSessionData,
  type GameType,
  type IntegrityLevel,
} from '@/lib/rpc/contract'
import { rpc } from '@/lib/rpc'
import {
  mergeSettings,
  type SessionSettings,
  type TimerDetik,
} from '@/lib/schemas/settings'
import { completeTeacherFlow } from '@/lib/telemetry/teacherFlow'
import {
  buildSettingsOverrides,
  getDefaultGameForActivity,
  getGameOptionsForActivity,
  wibLocalInputToUtcIso,
  type ActivitySummaryForSession,
} from './sessionConfig'

export interface CreateSessionModalProps {
  open: boolean
  activity: ActivitySummaryForSession
  viaImport?: boolean
  onClose: () => void
  onCreated?: (data: CreateSessionData) => void
}

const INTEGRITY_OPTIONS: Array<{
  value: IntegrityLevel
  label: string
  hint: string
}> = [
  {
    value: 'off',
    label: 'Off',
    hint: 'Tanpa pemantauan perpindahan tab (cocok untuk latihan santai).',
  },
  {
    value: 'standar',
    label: 'Standar',
    hint: 'Mencatat perpindahan tab untuk laporan guru tanpa menghentikan siswa.',
  },
  {
    value: 'ketat',
    label: 'Ketat',
    hint: 'Memberi peringatan saat pindah tab dan auto-submit bila melewati batas.',
  },
]

const TIMER_OPTIONS: Array<{ value: TimerDetik; label: string }> = [
  { value: null, label: 'Tanpa timer' },
  { value: 10, label: '10 detik' },
  { value: 20, label: '20 detik' },
  { value: 30, label: '30 detik' },
  { value: 60, label: '60 detik' },
]

export function CreateSessionModal({
  open,
  activity,
  viaImport = false,
  onClose,
  onCreated,
}: CreateSessionModalProps) {
  const gameOptions = getGameOptionsForActivity(activity.tipe)
  const [gameType, setGameType] = useState<GameType>(() =>
    getDefaultGameForActivity(activity.tipe),
  )
  const [integrityLevel, setIntegrityLevel] = useState<IntegrityLevel>('standar')
  const [settings, setSettings] = useState<SessionSettings>(() =>
    mergeSettings(activity.templateSettings),
  )
  const [expiresAtWib, setExpiresAtWib] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  if (!open) return null

  const updateSetting = <K extends keyof SessionSettings>(
    key: K,
    value: SessionSettings[K],
  ) => {
    setSettings((prev) => ({ ...prev, [key]: value }))
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (isSubmitting) return

    setErrorMessage(null)

    let expiresUtc: string | null = null
    try {
      expiresUtc = wibLocalInputToUtcIso(expiresAtWib)
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Format waktu kedaluwarsa tidak valid.',
      )
      return
    }

    const overrides = buildSettingsOverrides(activity.templateSettings, settings)

    const args: CreateSessionArgs = {
      p_activity_id: activity.id,
      p_game_type: gameType,
      p_pengaturan: overrides,
      p_integrity_level: integrityLevel,
      p_expires_at: expiresUtc,
    }

    setIsSubmitting(true)
    try {
      const result = await rpc('create_session', args, CreateSessionDataSchema)
      if (!result.ok) {
        const mapped =
          result.error.error_code === 'ACTIVITY_NOT_READY'
            ? getErrorMessage('ACTIVITY_NOT_READY', 'guru')
            : result.error.message_id || getErrorMessage(result.error.error_code, 'guru')
        setErrorMessage(mapped)
        return
      }

      void completeTeacherFlow({
        flowKey: activity.id,
        viaImport,
        itemCount: activity.itemCount ?? 0,
      })
      onCreated?.(result.data)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-session-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-2xl border border-border-subtle bg-surface p-5 shadow-bw-card sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="create-session-title"
              className="font-display text-lg font-bold text-ink"
            >
              Buka Sesi Bermain
            </h2>
            <p className="mt-0.5 text-xs font-semibold text-ink-secondary">
              Aktivitas: <span className="text-ink">{activity.judul}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal buka sesi"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border-subtle text-ink-secondary hover:bg-surface-panel"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-5">
          {/* Pilihan Game Kompatibel */}
          <fieldset>
            <legend className="text-sm font-bold text-ink">Pilih Jenis Game</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {gameOptions.map((opt) => {
                const selected = gameType === opt.gameType
                return (
                  <label
                    key={opt.gameType}
                    htmlFor={`game-type-${opt.gameType}`}
                    className={`flex cursor-pointer flex-col gap-1 rounded-xl border p-3 text-left transition-colors ${
                      !opt.compatible
                        ? 'cursor-not-allowed border-border-subtle bg-surface-panel opacity-60'
                        : selected
                          ? 'border-brand bg-brand-tint'
                          : 'border-border-subtle bg-surface hover:border-brand-border'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <input
                        id={`game-type-${opt.gameType}`}
                        type="radio"
                        name="gameType"
                        value={opt.gameType}
                        checked={selected}
                        disabled={!opt.compatible}
                        onChange={() => setGameType(opt.gameType)}
                        className="accent-brand"
                      />
                      <span className="font-display text-sm font-bold text-ink">
                        {opt.label}
                      </span>
                    </div>
                    <p className="text-xs text-ink-secondary">
                      {opt.disabledReason ?? opt.description}
                    </p>
                  </label>
                )
              })}
            </div>
          </fieldset>

          {/* Mode Integritas (default Standar) */}
          <fieldset>
            <legend className="flex items-center gap-1.5 text-sm font-bold text-ink">
              <Shield className="h-4 w-4 text-brand" aria-hidden="true" />
              <span>Mode Integritas</span>
            </legend>
            <div className="mt-2 grid gap-2">
              {INTEGRITY_OPTIONS.map((opt) => {
                const selected = integrityLevel === opt.value
                return (
                  <div
                    key={opt.value}
                    className={`flex items-start gap-2.5 rounded-xl border p-3 transition-colors ${
                      selected
                        ? 'border-brand bg-brand-tint'
                        : 'border-border-subtle bg-surface hover:border-brand-border'
                    }`}
                  >
                    <input
                      id={`integrity-level-${opt.value}`}
                      type="radio"
                      name="integrityLevel"
                      value={opt.value}
                      checked={selected}
                      onChange={() => setIntegrityLevel(opt.value)}
                      className="mt-0.5 accent-brand"
                    />
                    <div className="flex-1">
                      <label
                        htmlFor={`integrity-level-${opt.value}`}
                        className="block cursor-pointer text-sm font-bold text-ink"
                      >
                        {opt.label}
                      </label>
                      <p className="text-xs text-ink-secondary">{opt.hint}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </fieldset>

          {/* Pengaturan Sesi */}
          <div className="space-y-3 rounded-xl border border-border-subtle bg-surface-panel p-3.5">
            <h3 className="text-sm font-bold text-ink">Pengaturan Sesi</h3>

            <div className="flex items-center justify-between gap-3">
              <div>
                <span id="label-nama-asli" className="text-sm font-semibold text-ink">
                  Wajib Nama Asli
                </span>
                <p className="text-xs text-ink-secondary">
                  Meminta siswa mengisi nama asli untuk daftar nilai.
                </p>
              </div>
              <button
                id="switch-nama-asli"
                type="button"
                role="switch"
                aria-labelledby="label-nama-asli"
                aria-checked={settings.wajib_nama_asli}
                onClick={() => updateSetting('wajib_nama_asli', !settings.wajib_nama_asli)}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                  settings.wajib_nama_asli ? 'bg-brand' : 'bg-border-subtle'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                    settings.wajib_nama_asli ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div>
                <span id="label-main-ulang" className="text-sm font-semibold text-ink">
                  Izinkan Main Ulang
                </span>
                <p className="text-xs text-ink-secondary">
                  Siswa dapat mencoba ulang pada sesi yang sama.
                </p>
              </div>
              <button
                id="switch-main-ulang"
                type="button"
                role="switch"
                aria-labelledby="label-main-ulang"
                aria-checked={settings.izinkan_main_ulang}
                onClick={() => updateSetting('izinkan_main_ulang', !settings.izinkan_main_ulang)}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                  settings.izinkan_main_ulang ? 'bg-brand' : 'bg-border-subtle'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                    settings.izinkan_main_ulang ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="select-timer" className="block text-xs font-bold text-ink">
                  Timer per Soal
                </label>
                <select
                  id="select-timer"
                  value={settings.timer_detik === null ? '' : String(settings.timer_detik)}
                  onChange={(e) => {
                    const val = e.target.value
                    updateSetting('timer_detik', val === '' ? null : (Number(val) as TimerDetik))
                  }}
                  className="mt-1 h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm font-semibold text-ink"
                >
                  {TIMER_OPTIONS.map((item) => (
                    <option key={String(item.value)} value={item.value ?? ''}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="input-expires-wib" className="block text-xs font-bold text-ink">
                  Kedaluwarsa Sesi (WIB, opsional)
                </label>
                <input
                  id="input-expires-wib"
                  type="datetime-local"
                  value={expiresAtWib}
                  onChange={(e) => setExpiresAtWib(e.target.value)}
                  className="mt-1 h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm text-ink"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-4 pt-1">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-ink">
                <input
                  type="checkbox"
                  checked={settings.acak_soal}
                  onChange={(e) => updateSetting('acak_soal', e.target.checked)}
                  className="accent-brand"
                />
                Acak urutan soal
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-ink">
                <input
                  type="checkbox"
                  checked={settings.acak_opsi}
                  onChange={(e) => updateSetting('acak_opsi', e.target.checked)}
                  className="accent-brand"
                />
                Acak opsi jawaban
              </label>
            </div>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="rounded-xl border border-status-danger/30 bg-status-danger/10 px-3.5 py-2.5 text-sm font-semibold text-status-danger"
            >
              {errorMessage}
            </div>
          )}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-xl border border-border-subtle bg-surface px-4 text-sm font-bold text-ink-secondary hover:bg-surface-panel"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-brand px-5 text-sm font-bold text-white hover:bg-brand-hover disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Membuka Sesi...</span>
                </>
              ) : (
                <span>Buka Sesi</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
