import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from 'react'
import type {
  IntegrityEvent,
  IntegrityLevel,
  NormalizedIntegrityEvent,
} from '@/lib/rpc/contract'
import { IntegrityBuffer } from '@/lib/integrity/buffer'
import { startDetector } from '@/lib/integrity/detector'

export interface IntegrityContextValue {
  level: IntegrityLevel
  emit: (event: IntegrityEvent) => void
  drain: (max?: number) => NormalizedIntegrityEvent[]
}

const defaultValue: IntegrityContextValue = {
  level: 'off',
  emit: () => {},
  drain: () => [],
}

export const IntegrityContext = createContext<IntegrityContextValue>(defaultValue)

interface IntegrityProviderProps {
  attemptId: string
  level: IntegrityLevel
  skipFullscreenCheck?: boolean
  isSubmittingFinished?: () => boolean
  children: ReactNode
}

export function IntegrityProvider({
  attemptId,
  level,
  skipFullscreenCheck = false,
  isSubmittingFinished,
  children,
}: IntegrityProviderProps) {
  const buffer = useMemo(() => new IntegrityBuffer(attemptId, level), [attemptId, level])

  const emit = useCallback(
    (event: IntegrityEvent) => {
      buffer.push(event)
    },
    [buffer],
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

  const value = useMemo<IntegrityContextValue>(
    () => ({ level, emit, drain }),
    [drain, emit, level],
  )

  return <IntegrityContext.Provider value={value}>{children}</IntegrityContext.Provider>
}

export function useIntegrity(): IntegrityContextValue {
  return useContext(IntegrityContext)
}
