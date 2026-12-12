import type { FrameSample } from '@/lib/rpc/contract'

const MAX_VALID_DELTA_MS = 500

export function percentile(sortedValues: readonly number[], p: number): number {
  if (sortedValues.length === 0) return 0
  const clampedP = Math.min(1, Math.max(0, p))
  const idx = Math.min(
    sortedValues.length - 1,
    Math.floor(clampedP * (sortedValues.length - 1)),
  )
  return Number((sortedValues[idx] ?? 0).toFixed(2))
}

export function computeFrameSampleFromDeltas(deltas: readonly number[]): FrameSample {
  if (deltas.length === 0) {
    return { p95_ms: 0, frames: 0 }
  }
  const sorted = [...deltas].sort((a, b) => a - b)
  return {
    p95_ms: percentile(sorted, 0.95),
    frames: sorted.length,
  }
}

/**
 * Mengumpulkan interval delta antar-frame rAF dan menghitung persentil ke-95 (P95).
 */
export class FrameSampler {
  private deltas: number[] = []
  private lastTs: number | null = null

  recordTimestamp(ts: number): void {
    if (this.lastTs !== null) {
      const delta = Math.max(0, ts - this.lastTs)
      this.recordDelta(delta)
    }
    this.lastTs = ts
  }

  recordDelta(deltaMs: number): void {
    if (deltaMs > 0 && deltaMs < MAX_VALID_DELTA_MS) {
      this.deltas.push(deltaMs)
    }
  }

  getSample(): FrameSample {
    return computeFrameSampleFromDeltas(this.deltas)
  }

  reset(): void {
    this.deltas = []
    this.lastTs = null
  }
}
