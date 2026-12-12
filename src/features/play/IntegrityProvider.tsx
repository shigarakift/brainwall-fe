import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type {
  CapabilityFlag,
  IntegrityEvent,
  IntegrityLevel,
} from '@/lib/rpc/contract'
import { IntegrityBuffer } from '@/lib/integrity/buffer'
import { IntegrityContext } from '@/lib/integrity/IntegrityContext'
import { startDetector } from '@/lib/integrity/detector'
import {
  IntegrityBanner,
  IntegrityWarningModal,
} from '@/features/play/IntegrityWarnings'

export const STRICT_AUTO_SUBMIT_THRESHOLD = 5

const LOCAL_EVENT_WEIGHT: Record<IntegrityEvent['jenis'], number> = {
  tab_tersembunyi: 1,
  keluar_fullscreen: 1,
  multi_tab: 2,
  fokus_hilang_singkat: 0,
  koneksi_terputus: 0,
  no_fullscreen: 0,
  lingkungan_terbatas: 0,
  grace_warning_shown: 0,
}

export function computeEffectiveEventWeight(
  jenis: IntegrityEvent['jenis'],
  capabilities: readonly CapabilityFlag[],
): number {
  const isIab = capabilities.includes('lingkungan_terbatas')
  const noFullscreen = capabilities.includes('no_fullscreen')

  if (isIab && (jenis === 'tab_tersembunyi' || jenis === 'keluar_fullscreen')) {
    return 0
  }
  if (noFullscreen && jenis === 'keluar_fullscreen') {
    return 0
  }
  return LOCAL_EVENT_WEIGHT[jenis] ?? 0
}

export interface ModeIntegrityProviderProps {
  attemptId: string
  level: IntegrityLevel
  capabilities?: readonly CapabilityFlag[]
  isSubmittingFinished?: () => boolean
  onAutoIntegritySubmit?: (reason: 'auto_integrity') => void
  children: ReactNode
}

export function ModeIntegrityProvider({
  attemptId,
  level,
  capabilities = [],
  isSubmittingFinished,
  onAutoIntegritySubmit,
  children,
}: ModeIntegrityProviderProps) {
  const buffer = useMemo(() => new IntegrityBuffer(attemptId, level), [attemptId, level])

  const [hardWeight, setHardWeight] = useState(0)
  const [bannerMessage, setBannerMessage] = useState<string | null>(null)
  const [warningModalOpen, setWarningModalOpen] = useState(false)
  const [autoSubmittedReason, setAutoSubmittedReason] = useState<string | null>(null)

  const hardWeightRef = useRef(0)
  const graceShownRef = useRef(false)
  const autoTriggeredRef = useRef(false)

  const iosLimitedBadge =
    level === 'ketat' && capabilities.includes('no_fullscreen')
  const skipFullscreenCheck =
    capabilities.includes('no_fullscreen') || capabilities.includes('lingkungan_terbatas')

  const emit = useCallback(
    (event: IntegrityEvent) => {
      if (level === 'off') return

      buffer.push(event)

      const weight = computeEffectiveEventWeight(event.jenis, capabilities)
      if (weight <= 0) return

      const nextWeight = hardWeightRef.current + weight
      hardWeightRef.current = nextWeight
      setHardWeight(nextWeight)

      if (level === 'standar') {
        setBannerMessage(
          'Perpindahan tab tercatat untuk guru. Tetap fokus di halaman aktivitas, ya.',
        )
        return
      }

      // Mode Ketat: tampilkan grace warning satu kali + kirim event bukti grace_warning_shown
      if (!graceShownRef.current) {
        graceShownRef.current = true
        buffer.push({
          jenis: 'grace_warning_shown',
          metadata: { hard_weight: nextWeight },
        })
        setWarningModalOpen(true)
        return
      }

      if (
        nextWeight >= STRICT_AUTO_SUBMIT_THRESHOLD &&
        graceShownRef.current &&
        !autoTriggeredRef.current
      ) {
        autoTriggeredRef.current = true
        setWarningModalOpen(false)
        setAutoSubmittedReason(
          'Aktivitas dihentikan dan dikirim otomatis karena batas peringatan mode ketat tercapai.',
        )
        onAutoIntegritySubmit?.('auto_integrity')
      }
    },
    [buffer, capabilities, level, onAutoIntegritySubmit],
  )

  const drain = useCallback(
    (max?: number) => {
      return buffer.drain(max)
    },
    [buffer],
  )

  useEffect(() => {
    if (level === 'off') return
    return startDetector(emit, {
      skipFullscreenCheck,
      isSubmittingFinished,
    })
  }, [emit, isSubmittingFinished, level, skipFullscreenCheck])

  const contextValue = useMemo(
    () => ({ level, emit, drain }),
    [drain, emit, level],
  )

  return (
    <IntegrityContext.Provider value={contextValue}>
      <IntegrityBanner
        message={autoSubmittedReason ?? bannerMessage}
        iosLimitedBadge={iosLimitedBadge}
      />
      {children}
      <IntegrityWarningModal
        open={warningModalOpen}
        hardWeight={hardWeight}
        onAcknowledge={() => setWarningModalOpen(false)}
      />
    </IntegrityContext.Provider>
  )
}
