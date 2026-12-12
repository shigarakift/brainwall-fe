import { useEffect, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BarChart2,
  Bell,
  ChevronRight,
  Clock,
  HelpCircle,
  LogOut,
  Music,
  Settings,
  Trophy,
  User,
} from 'lucide-react'
import gameBg2Img from '@/assets/quiz/background-game-2.jpg'
import maskotGamePng from '@/assets/gameplay/maskot-game.png'
import { GameTopHeader } from '@/components/gameplay/GameTopHeader'
import { MascotDialogModal } from '@/components/gameplay/MascotDialogModal'
import { GAMEPLAY_MODES_SWITCHER } from '@/components/gameplay/gameplayLinks'
import { usePreview } from '@/context/PreviewContext'
import { MASCOT_DIALOG_SPECS, type MascotDialogCardSpec } from '@/data/mockPart6'
import { registerGameplayMusicStage, syncBackgroundMusic } from '@/utils/soundEngine'

interface GameplayStageProps {
  children: ReactNode
  score: number
  timerLabel?: string
  timerValue: string
  timerFinished?: boolean
  paused?: boolean
  onTogglePause?: () => void
  helperHint: string
  hideHeader?: boolean
}

export function GameplayStage({
  children,
  score,
  timerLabel = 'WAKTU',
  timerValue,
  timerFinished = false,
  paused = false,
  onTogglePause,
  helperHint,
  hideHeader = false,
}: GameplayStageProps) {
  const navigate = useNavigate()
  const { musicEnabled, toggleMusic, sfxEnabled, toggleSfx } = usePreview()
  const [menuOpen, setMenuOpen] = useState(false)
  const [modesOpen, setModesOpen] = useState(false)
  const [activeDialog, setActiveDialog] = useState<MascotDialogCardSpec | null>(null)

  useEffect(() => {
    if (hideHeader) return
    const unregister = registerGameplayMusicStage()
    return unregister
  }, [hideHeader])

  useEffect(() => {
    if (hideHeader) {
      syncBackgroundMusic(false, false)
      return
    }
    syncBackgroundMusic(musicEnabled, paused)
  }, [hideHeader, musicEnabled, paused])

  const handleFullscreen = () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen()
    } else {
      void document.documentElement.requestFullscreen?.()
    }
  }

  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-hidden bg-[#0a58f5]">
      <img
        src={gameBg2Img}
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 h-full w-full object-cover object-center"
      />

      {!hideHeader && (
        <div className="sticky top-0 z-30">
          <GameTopHeader
            logoTo="/portal/activities"
            score={score}
            timerLabel={timerLabel}
            timerValue={timerValue}
            timerFinished={timerFinished}
            paused={paused}
            onTogglePause={onTogglePause}
            helperHint={helperHint}
            onToggleMenu={() => setMenuOpen((o) => !o)}
            menuAriaLabel="Navigasi permainan"
            onToggleFullscreen={handleFullscreen}
            menuContent={
              menuOpen ? (
                <div className="absolute right-0 top-[46px] z-40 w-[min(320px,calc(100vw-1.5rem))] rounded-[22px] border border-[#d6e4ff] bg-gradient-to-b from-[#edf4ff] to-[#f8fbff] p-4 shadow-[0_24px_56px_rgba(9,36,119,0.28)]">
                {/* Player Header */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex size-12 items-center justify-center rounded-full border-2 border-[#a7c6ff] bg-[#dce9ff] text-[#246bfd]">
                      <User className="size-6" />
                    </span>
                    <div>
                      <p className="font-display text-[17px] font-extrabold leading-tight text-[#102678]">
                        Player
                      </p>
                      <p className="font-display text-[12px] font-semibold text-[#52658d]">
                        Sedang bermain...
                      </p>
                    </div>
                  </div>
                  <img
                    src={maskotGamePng}
                    alt="Maskot Brainwall"
                    className="h-14 w-14 shrink-0 object-contain"
                  />
                </div>

                {/* Skor Saat Ini & Timer Bar */}
                <div className="mt-3.5 grid grid-cols-2 items-center gap-2 rounded-[14px] bg-gradient-to-r from-[#fff3d6] via-[#f2f6ff] to-[#e6efff] px-3.5 py-2.5">
                  <div className="flex items-center gap-2.5 border-r border-[#d5e2ff] pr-2">
                    <span className="flex size-9 items-center justify-center rounded-xl bg-[#ffe7a3] text-[#c97a00]">
                      <Trophy className="size-5" />
                    </span>
                    <div>
                      <p className="font-display text-[10px] font-bold text-[#52658d]">
                        Skor Saat Ini
                      </p>
                      <p className="font-display text-[19px] font-extrabold leading-none text-[#102678]">
                        {score}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pl-1">
                    <div className="flex items-center gap-2">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#246bfd] text-white">
                        <Clock className="size-4" />
                      </span>
                      <div>
                        <p className="font-display text-[10px] font-bold text-[#52658d]">Timer</p>
                        <p className="font-display text-[18px] font-extrabold leading-none tabular-nums text-[#102678]">
                          {timerValue}
                        </p>
                      </div>
                    </div>
                    {onTogglePause && !timerFinished && (
                      <button
                        type="button"
                        onClick={onTogglePause}
                        aria-label={paused ? 'Lanjutkan waktu' : 'Jeda waktu'}
                        className="flex size-8 shrink-0 items-center justify-center rounded-[9px] bg-[#dbe8ff] text-[#102678] hover:bg-white"
                        title={paused ? 'Lanjutkan timer' : 'Jeda timer'}
                      >
                        {paused ? (
                          <svg viewBox="0 0 16 18" className="ml-0.5 size-3.5" fill="currentColor" aria-hidden="true">
                            <path d="M2 1.5L14.5 9L2 16.5V1.5Z" />
                          </svg>
                        ) : (
                          <span className="flex gap-1">
                            <span className="h-3 w-[3px] rounded-full bg-[#102678]" />
                            <span className="h-3 w-[3px] rounded-full bg-[#102678]" />
                          </span>
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {/* Quick Audio Controls */}
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={toggleMusic}
                    className={`flex items-center justify-between rounded-[11px] px-3 py-2 font-display text-[12px] font-bold transition-colors ${
                      musicEnabled
                        ? 'bg-[#246bfd] text-white shadow-xs'
                        : 'bg-white text-[#52658d] hover:bg-[#eef4ff]'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <Music className="size-3.5" />
                      <span>Musik Latar</span>
                    </span>
                    <span className="text-[10px] font-extrabold uppercase">
                      {musicEnabled ? 'ON' : 'OFF'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={toggleSfx}
                    className={`flex items-center justify-between rounded-[11px] px-3 py-2 font-display text-[12px] font-bold transition-colors ${
                      sfxEnabled
                        ? 'bg-[#10b981] text-white shadow-xs'
                        : 'bg-white text-[#52658d] hover:bg-[#eef4ff]'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <Bell className="size-3.5" />
                      <span>Efek Popup</span>
                    </span>
                    <span className="text-[10px] font-extrabold uppercase">
                      {sfxEnabled ? 'ON' : 'OFF'}
                    </span>
                  </button>
                </div>

                {/* Menu Options */}
                <div className="mt-3 space-y-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false)
                      setActiveDialog(MASCOT_DIALOG_SPECS[5]!)
                    }}
                    className="flex h-[44px] w-full items-center justify-between rounded-[12px] bg-white px-3.5 font-display text-[13px] font-bold text-[#102678] shadow-xs hover:bg-[#eaf2ff]"
                  >
                    <span className="flex items-center gap-2.5">
                      <Settings className="size-4 text-[#246bfd]" />
                      <span>Pengaturan Game</span>
                    </span>
                    <ChevronRight className="size-4 text-[#52658d]" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false)
                      setActiveDialog(MASCOT_DIALOG_SPECS[2]!)
                    }}
                    className="flex h-[44px] w-full items-center justify-between rounded-[12px] bg-white px-3.5 font-display text-[13px] font-bold text-[#102678] shadow-xs hover:bg-[#eaf2ff]"
                  >
                    <span className="flex items-center gap-2.5">
                      <BarChart2 className="size-4 text-[#246bfd]" />
                      <span>Informasi Permainan</span>
                    </span>
                    <ChevronRight className="size-4 text-[#52658d]" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false)
                      setActiveDialog(MASCOT_DIALOG_SPECS[3]!)
                    }}
                    className="flex h-[44px] w-full items-center justify-between rounded-[12px] bg-white px-3.5 font-display text-[13px] font-bold text-[#102678] shadow-xs hover:bg-[#eaf2ff]"
                  >
                    <span className="flex items-center gap-2.5">
                      <HelpCircle className="size-4 text-[#246bfd]" />
                      <span>Bantuan &amp; Tips</span>
                    </span>
                    <ChevronRight className="size-4 text-[#52658d]" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false)
                      setActiveDialog(MASCOT_DIALOG_SPECS[0]!)
                    }}
                    className="flex h-[44px] w-full items-center gap-2.5 rounded-[12px] bg-[#fde8ee] px-3.5 font-display text-[13px] font-extrabold text-[#e9355d] hover:bg-[#fcd4df]"
                  >
                    <LogOut className="size-4" />
                    <span>Keluar Permainan</span>
                  </button>
                </div>

                {/* Quick Mode Switcher */}
                <div className="mt-3 border-t border-[#d6e4ff] pt-2.5">
                  <button
                    type="button"
                    onClick={() => setModesOpen((m) => !m)}
                    className="flex w-full items-center justify-between px-1 font-display text-[11px] font-extrabold uppercase tracking-wider text-[#52658d] hover:text-[#246bfd]"
                  >
                    <span>Ganti Mode Permainan</span>
                    <ChevronRight
                      className={`size-3.5 transition-transform ${modesOpen ? 'rotate-90' : ''}`}
                    />
                  </button>
                  {modesOpen && (
                    <div className="mt-1.5 max-h-44 space-y-1 overflow-y-auto">
                      {GAMEPLAY_MODES_SWITCHER.map((item) => (
                        <button
                          key={item.path}
                          type="button"
                          onClick={() => {
                            setMenuOpen(false)
                            navigate(item.path)
                          }}
                          className="flex w-full items-center rounded-[8px] px-2.5 py-1.5 text-left font-display text-[12px] font-bold text-[#102678] hover:bg-[#eaf2ff] hover:text-[#246bfd]"
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : null
          }
          />
        </div>
      )}

      <div
        className={`relative z-10 mx-auto flex w-full max-w-[1592px] flex-1 flex-col px-3 pb-4 sm:px-8 sm:pb-10 ${
          hideHeader ? 'pt-4 sm:pt-8' : 'pt-3 sm:pt-6'
        }`}
      >
        {children}
      </div>

      {activeDialog && (
        <MascotDialogModal dialog={activeDialog} onClose={() => setActiveDialog(null)} />
      )}
    </div>
  )
}
