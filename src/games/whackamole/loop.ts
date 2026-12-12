import type { FrameSample, WhackItem, WhackOption } from '@/lib/rpc/contract'
import {
  computeFrameSampleFromDeltas,
  FrameSampler,
} from '@/games/whackamole/frameSampler'

export interface ActiveMoleSlot {
  holeIndex: number
  itemId: string
  option: WhackOption
  spawnT: number
  expiresAt: number
}

export interface MoleElementBinding {
  button: HTMLButtonElement | null
  label: HTMLSpanElement | null
}

export interface WhackLoopConfig {
  holeCount: number
  spawnMs: number
  moleMs: number
  rondeDetik: number
  getCurrentItem?: () => WhackItem | undefined
  onTimeUp: () => void
  onTickSecond?: (secondsLeft: number) => void
  now?: () => number
  scheduleRaf?: (cb: (ts: number) => void) => number
  cancelRaf?: (id: number) => void
}

export const MOLE_MAX_CHARS = 80

export function truncateMoleText(text: string): string {
  const trimmed = text.trim()
  if (trimmed.length <= MOLE_MAX_CHARS) return trimmed
  return `${trimmed.slice(0, MOLE_MAX_CHARS - 1)}…`
}

export function computeFrameSample(deltas: readonly number[]): FrameSample {
  return computeFrameSampleFromDeltas(deltas)
}

export function applyMoleTransform(el: HTMLElement | null, visible: boolean): void {
  if (!el) return
  el.style.willChange = 'transform'
  el.style.transform = visible ? 'translate3d(0, 0, 0)' : 'translate3d(0, 105%, 0)'
  el.style.pointerEvents = visible ? 'auto' : 'none'
}

export class WhackLoopController {
  private readonly config: WhackLoopConfig
  private readonly bindings: Array<MoleElementBinding | null>
  private readonly activeSlots: Array<ActiveMoleSlot | null>
  private readonly frameSampler = new FrameSampler()

  private rafId: number | null = null
  private startedAt = 0
  private lastSpawnRelMs = -Infinity
  private lastReportedSecond = -1
  private spawnCounter = 0
  private stopped = false
  private currentItem: WhackItem | undefined

  constructor(config: WhackLoopConfig) {
    this.config = config
    this.bindings = Array.from({ length: config.holeCount }, () => null)
    this.activeSlots = Array.from({ length: config.holeCount }, () => null)
  }

  setCurrentItem(item: WhackItem | undefined): void {
    this.currentItem = item
  }

  bindHole(holeIndex: number, binding: MoleElementBinding | null): void {
    if (holeIndex < 0 || holeIndex >= this.config.holeCount) return
    this.bindings[holeIndex] = binding
    if (binding?.button) {
      const visible = this.activeSlots[holeIndex] !== null
      binding.button.disabled = !visible
      applyMoleTransform(binding.button, visible)
    }
  }

  getActiveSlot(holeIndex: number): ActiveMoleSlot | null {
    return this.activeSlots[holeIndex] ?? null
  }

  consumeSlot(holeIndex: number): ActiveMoleSlot | null {
    const slot = this.activeSlots[holeIndex] ?? null
    if (!slot) return null
    this.activeSlots[holeIndex] = null
    const binding = this.bindings[holeIndex]
    if (binding?.button) {
      applyMoleTransform(binding.button, false)
      binding.button.disabled = true
    }
    return slot
  }

  getElapsedMs(): number {
    if (this.startedAt === 0) return 0
    const nowFn = this.config.now ?? (() => performance.now())
    return Math.max(0, nowFn() - this.startedAt)
  }

  getFrameSample(): FrameSample {
    return this.frameSampler.getSample()
  }

  start(): void {
    const nowFn = this.config.now ?? (() => performance.now())
    const schedule = this.config.scheduleRaf ?? ((cb) => window.requestAnimationFrame(cb))

    this.stopped = false
    this.startedAt = nowFn()
    this.frameSampler.reset()
    this.frameSampler.recordTimestamp(this.startedAt)
    this.lastSpawnRelMs = -this.config.spawnMs

    const tick = (frameTs: number) => {
      if (this.stopped) return
      const currentTs = frameTs || nowFn()
      this.step(currentTs)
      if (!this.stopped) {
        this.rafId = schedule(tick)
      }
    }

    this.rafId = schedule(tick)
  }

  step(nowTs: number): void {
    if (this.stopped) return

    this.frameSampler.recordTimestamp(nowTs)

    const relMs = Math.max(0, nowTs - this.startedAt)
    const rondeMs = this.config.rondeDetik * 1000
    const remainingSec = Math.max(0, Math.ceil((rondeMs - relMs) / 1000))

    if (remainingSec !== this.lastReportedSecond) {
      this.lastReportedSecond = remainingSec
      this.config.onTickSecond?.(remainingSec)
    }

    if (relMs >= rondeMs) {
      this.stop()
      this.config.onTimeUp()
      return
    }

    // Tutup mole yang melewati mole_ms
    for (let i = 0; i < this.activeSlots.length; i++) {
      const slot = this.activeSlots[i]
      if (slot && relMs >= slot.expiresAt) {
        this.activeSlots[i] = null
        const binding = this.bindings[i]
        if (binding?.button) {
          applyMoleTransform(binding.button, false)
          binding.button.disabled = true
        }
      }
    }

    // Munculkan mole baru setiap spawn_ms
    if (relMs - this.lastSpawnRelMs >= this.config.spawnMs) {
      this.lastSpawnRelMs = relMs
      this.spawnOne(relMs)
    }
  }

  private spawnOne(relMs: number): void {
    const item = this.config.getCurrentItem?.() ?? this.currentItem
    if (!item || item.opsi.length === 0) return

    const freeHoles: number[] = []
    for (let i = 0; i < this.activeSlots.length; i++) {
      if (this.activeSlots[i] === null) freeHoles.push(i)
    }
    if (freeHoles.length === 0) return

    const holeIndex = freeHoles[(this.spawnCounter * 5 + Math.floor(relMs)) % freeHoles.length]!

    // Pastikan jawaban benar ikut muncul bergantian agar tidak buntu
    const correctOpt = item.opsi.find((o) => o.is_correct) ?? item.opsi[0]!
    const hasActiveCorrect = this.activeSlots.some(
      (s) => s !== null && s.itemId === item.item_id && s.option.is_correct,
    )
    const option =
      !hasActiveCorrect && this.spawnCounter % 2 === 0
        ? correctOpt
        : item.opsi[this.spawnCounter % item.opsi.length]!

    this.spawnCounter += 1

    const slot: ActiveMoleSlot = {
      holeIndex,
      itemId: item.item_id,
      option,
      spawnT: Math.round(relMs),
      expiresAt: relMs + this.config.moleMs,
    }
    this.activeSlots[holeIndex] = slot

    const binding = this.bindings[holeIndex]
    if (binding?.label) {
      binding.label.textContent = truncateMoleText(option.teks)
    }
    if (binding?.button) {
      binding.button.disabled = false
      binding.button.setAttribute('aria-label', option.teks)
      applyMoleTransform(binding.button, true)
    }
  }

  stop(): void {
    this.stopped = true
    if (this.rafId !== null) {
      const cancel = this.config.cancelRaf ?? ((id) => window.cancelAnimationFrame(id))
      cancel(this.rafId)
      this.rafId = null
    }
  }
}
