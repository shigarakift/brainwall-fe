import { useEffect, useRef, useState } from 'react'

interface AnimatedNumberProps {
  value: number
  durationMs?: number
  startFromZero?: boolean
  suffix?: string
  className?: string
}

export function AnimatedNumber({
  value,
  durationMs = 750,
  startFromZero = true,
  suffix = '',
  className = '',
}: AnimatedNumberProps) {
  const [display, setDisplay] = useState(startFromZero ? 0 : value)
  const prevValueRef = useRef(startFromZero ? 0 : value)

  useEffect(() => {
    const startVal = startFromZero && prevValueRef.current === 0 ? 0 : prevValueRef.current
    if (startVal === value) {
      setDisplay(value)
      return
    }

    let rafId = 0
    const startTime = performance.now()

    const tick = (now: number) => {
      const elapsed = Math.min(1, (now - startTime) / durationMs)
      const eased = 1 - Math.pow(1 - elapsed, 3)
      const current = Math.round(startVal + (value - startVal) * eased)
      setDisplay(current)
      if (elapsed < 1) {
        rafId = window.requestAnimationFrame(tick)
      } else {
        prevValueRef.current = value
      }
    }

    rafId = window.requestAnimationFrame(tick)
    return () => {
      window.cancelAnimationFrame(rafId)
      prevValueRef.current = value
    }
  }, [value, durationMs, startFromZero])

  return (
    <span className={`tabular-nums ${className}`}>
      {display.toLocaleString('id-ID')}
      {suffix}
    </span>
  )
}

