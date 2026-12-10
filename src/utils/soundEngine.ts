import classBgmMp3 from '@/assets/audio/class.mp3'

export type BrainwallSoundKind =
  | 'correct'
  | 'wrong'
  | 'success'
  | 'error'
  | 'game-done'
  | 'achievement'
  | 'tips'
  | 'info'
  | 'confirm-exit'

const SFX_STORAGE_KEY = 'brainwall_sfx_enabled_v1'

let bgmAudio: HTMLAudioElement | null = null
let bgmDesiredPlay = false
let bgmTargetVolume = 0.24
let unlockAttached = false
let activeGameStages = 0
let sharedAudioCtx: AudioContext | null = null

export function getSfxEnabledState(): boolean {
  try {
    const saved = window.localStorage.getItem(SFX_STORAGE_KEY)
    return saved === null ? true : saved === 'true'
  } catch {
    return true
  }
}

export function setSfxEnabledState(next: boolean): void {
  try {
    window.localStorage.setItem(SFX_STORAGE_KEY, String(next))
  } catch {
    // ignore storage errors
  }
}

function getOrCreateBgmAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null
  if (!bgmAudio) {
    bgmAudio = new Audio(classBgmMp3)
    bgmAudio.loop = true
    bgmAudio.preload = 'auto'
    bgmAudio.volume = bgmTargetVolume
  }
  return bgmAudio
}

function attachUnlockHandler() {
  if (unlockAttached || typeof window === 'undefined') return
  unlockAttached = true

  const resumePlayback = () => {
    unlockAttached = false
    window.removeEventListener('pointerdown', resumePlayback)
    window.removeEventListener('keydown', resumePlayback)

    if (sharedAudioCtx && sharedAudioCtx.state === 'suspended') {
      void sharedAudioCtx.resume().catch(() => undefined)
    }

    if (bgmDesiredPlay && bgmAudio) {
      bgmAudio.volume = bgmTargetVolume
      void bgmAudio.play().catch(() => undefined)
    }
  }

  window.addEventListener('pointerdown', resumePlayback, { once: true })
  window.addEventListener('keydown', resumePlayback, { once: true })
}

export function registerGameplayMusicStage(): () => void {
  activeGameStages += 1
  return () => {
    activeGameStages = Math.max(0, activeGameStages - 1)
    if (activeGameStages === 0) {
      stopBackgroundMusic()
    }
  }
}

export function syncBackgroundMusic(musicEnabled: boolean, paused = false): void {
  bgmDesiredPlay = musicEnabled && activeGameStages > 0
  bgmTargetVolume = paused ? 0.08 : 0.24

  const audio = getOrCreateBgmAudio()
  if (!audio) return

  audio.volume = bgmTargetVolume

  if (!bgmDesiredPlay) {
    if (!audio.paused) {
      audio.pause()
    }
    return
  }

  if (audio.paused) {
    void audio.play().catch(() => {
      attachUnlockHandler()
    })
  }
}

export function stopBackgroundMusic(): void {
  bgmDesiredPlay = false
  if (!bgmAudio) return
  bgmAudio.pause()
  bgmAudio.currentTime = 0
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctx) return null
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx()
  }
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume().catch(() => undefined)
  }
  return sharedAudioCtx
}

interface ToneStep {
  freq: number
  start: number
  duration: number
  type?: OscillatorType
  gain?: number
  slideToFreq?: number
  filterHz?: number
}

function playToneSequence(steps: ToneStep[]): void {
  const ctx = getAudioContext()
  if (!ctx) return

  const baseTime = ctx.currentTime + 0.01

  for (const step of steps) {
    const osc = ctx.createOscillator()
    const amp = ctx.createGain()
    const peakGain = step.gain ?? 0.14
    const t0 = baseTime + step.start
    const t1 = t0 + step.duration

    osc.type = step.type ?? 'triangle'
    osc.frequency.setValueAtTime(step.freq, t0)
    if (step.slideToFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, step.slideToFreq), t1)
    }

    amp.gain.setValueAtTime(0.0001, t0)
    amp.gain.linearRampToValueAtTime(peakGain, t0 + Math.min(0.018, step.duration * 0.25))
    amp.gain.exponentialRampToValueAtTime(0.0001, t1)

    if (step.filterHz) {
      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.setValueAtTime(step.filterHz, t0)
      osc.connect(filter)
      filter.connect(amp)
    } else {
      osc.connect(amp)
    }

    amp.connect(ctx.destination)
    osc.start(t0)
    osc.stop(t1 + 0.02)
  }
}

export function playSoundEffect(kind: BrainwallSoundKind, forceEnabled?: boolean): void {
  const enabled = forceEnabled ?? getSfxEnabledState()
  if (!enabled) return

  switch (kind) {
    case 'correct':
      // Bright cheerful ascending chime (C5 -> E5 -> G5 -> C6)
      playToneSequence([
        { freq: 523.25, start: 0.0, duration: 0.11, type: 'triangle', gain: 0.15 },
        { freq: 659.25, start: 0.075, duration: 0.12, type: 'triangle', gain: 0.16 },
        { freq: 783.99, start: 0.15, duration: 0.14, type: 'triangle', gain: 0.17 },
        { freq: 1046.5, start: 0.22, duration: 0.28, type: 'sine', gain: 0.18 },
      ])
      break

    case 'wrong':
      // Gentle playful descending "tet-tot" buzzer (E4 -> C4)
      playToneSequence([
        { freq: 329.63, start: 0.0, duration: 0.14, type: 'sawtooth', gain: 0.08, filterHz: 950 },
        { freq: 246.94, start: 0.13, duration: 0.26, type: 'sawtooth', gain: 0.09, slideToFreq: 196, filterHz: 750 },
        { freq: 164.81, start: 0.13, duration: 0.24, type: 'triangle', gain: 0.11, slideToFreq: 130.81 },
      ])
      break

    case 'success':
      // Celebratory major fanfare (G4 -> B4 -> D5 -> G5 chord)
      playToneSequence([
        { freq: 392.0, start: 0.0, duration: 0.1, type: 'triangle', gain: 0.13 },
        { freq: 493.88, start: 0.08, duration: 0.1, type: 'triangle', gain: 0.14 },
        { freq: 587.33, start: 0.16, duration: 0.12, type: 'triangle', gain: 0.15 },
        { freq: 783.99, start: 0.24, duration: 0.34, type: 'sine', gain: 0.17 },
        { freq: 987.77, start: 0.26, duration: 0.32, type: 'sine', gain: 0.11 },
      ])
      break

    case 'error':
      // Distinct error/failure descending minor cue (G4 -> Eb4 -> C4)
      playToneSequence([
        { freq: 392.0, start: 0.0, duration: 0.13, type: 'triangle', gain: 0.13 },
        { freq: 311.13, start: 0.12, duration: 0.14, type: 'triangle', gain: 0.13 },
        { freq: 261.63, start: 0.24, duration: 0.32, type: 'sawtooth', gain: 0.08, slideToFreq: 220, filterHz: 850 },
      ])
      break

    case 'game-done':
      // Joyful end-of-game victory fanfare
      playToneSequence([
        { freq: 523.25, start: 0.0, duration: 0.11, type: 'triangle', gain: 0.14 },
        { freq: 659.25, start: 0.1, duration: 0.11, type: 'triangle', gain: 0.14 },
        { freq: 783.99, start: 0.2, duration: 0.11, type: 'triangle', gain: 0.15 },
        { freq: 1046.5, start: 0.31, duration: 0.16, type: 'triangle', gain: 0.17 },
        { freq: 783.99, start: 0.48, duration: 0.11, type: 'triangle', gain: 0.14 },
        { freq: 1046.5, start: 0.6, duration: 0.45, type: 'sine', gain: 0.18 },
        { freq: 1318.5, start: 0.62, duration: 0.42, type: 'sine', gain: 0.1 },
      ])
      break

    case 'achievement':
      // Sparkling badge unlock jingle (F5 -> A5 -> C6 -> F6)
      playToneSequence([
        { freq: 698.46, start: 0.0, duration: 0.1, type: 'sine', gain: 0.13 },
        { freq: 880.0, start: 0.08, duration: 0.1, type: 'sine', gain: 0.14 },
        { freq: 1046.5, start: 0.16, duration: 0.12, type: 'sine', gain: 0.15 },
        { freq: 1396.91, start: 0.25, duration: 0.35, type: 'sine', gain: 0.15 },
      ])
      break

    case 'tips':
      // Lightbulb magical "ting!" sparkle
      playToneSequence([
        { freq: 987.77, start: 0.0, duration: 0.11, type: 'sine', gain: 0.12 },
        { freq: 1479.98, start: 0.09, duration: 0.26, type: 'sine', gain: 0.13 },
      ])
      break

    case 'info':
      // Clean friendly info chime
      playToneSequence([
        { freq: 659.25, start: 0.0, duration: 0.1, type: 'sine', gain: 0.11 },
        { freq: 880.0, start: 0.09, duration: 0.2, type: 'sine', gain: 0.12 },
      ])
      break

    case 'confirm-exit':
      // Soft cautious double-tap warning
      playToneSequence([
        { freq: 440.0, start: 0.0, duration: 0.1, type: 'triangle', gain: 0.11 },
        { freq: 369.99, start: 0.12, duration: 0.18, type: 'triangle', gain: 0.11 },
      ])
      break
  }
}

