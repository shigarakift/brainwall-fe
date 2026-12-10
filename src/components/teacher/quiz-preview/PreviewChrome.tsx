import { Link } from 'react-router-dom'
import { GameTopHeader } from '@/components/gameplay/GameTopHeader'
import { ModeIcon } from '@/components/teacher/quiz-editor/ModeIcon'
import { QUIZ_GAME_MODES, type QuizGameModeId } from '@/data/mockPart4'

interface PreviewTopAuthorBarProps {
  mode: QuizGameModeId
  modeTitle: string
  quizId?: string | null
  onPublish: () => void
}

export function PreviewTopAuthorBar({
  mode,
  modeTitle,
  quizId,
  onPublish,
}: PreviewTopAuthorBarProps) {
  const editorHref = `/teacher/quizzes/${mode}/edit${quizId ? `?quizId=${quizId}` : ''}`
  return (
    <header className="relative z-30 flex min-h-[84px] w-full flex-wrap items-center justify-between gap-4 bg-white px-5 py-3.5 shadow-[0_2px_10px_rgba(9,36,119,0.08)] sm:px-8">
      <div className="flex flex-wrap items-center gap-4 sm:gap-7">
        <Link
          to={editorHref}
          className="inline-flex h-[46px] items-center justify-center rounded-[10px] bg-[#eef2ff] px-5 font-display text-[15px] font-bold text-[#2867ff] transition-colors hover:bg-[#e1e8ff]"
        >
          ‹ Kembali ke editor
        </Link>
        <div>
          <h1 className="font-display text-[22px] font-bold leading-tight text-[#24225d] sm:text-[26px]">
            Pratinjau • {modeTitle}
          </h1>
          <p className="mt-0.5 font-display text-[13px] font-semibold tracking-wide text-[#696a8b]">
            DRAF PRIBADI  •  Belum diterbitkan  •  Skor percobaan tidak disimpan
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3.5">
        <Link
          to={editorHref}
          className="inline-flex h-[46px] items-center justify-center rounded-[10px] bg-[#eef2ff] px-6 font-display text-[15px] font-bold text-[#2867ff] transition-colors hover:bg-[#e1e8ff]"
        >
          Sesuaikan
        </Link>
        <button
          type="button"
          onClick={onPublish}
          className="inline-flex h-[46px] items-center justify-center rounded-[10px] bg-[#2867ff] px-8 font-display text-[15px] font-bold text-white shadow-[0_6px_16px_rgba(40,103,255,0.24)] transition-colors hover:bg-[#1e54db]"
        >
          Publikasikan
        </button>
      </div>
    </header>
  )
}

interface PreviewGameHeaderProps {
  mode: QuizGameModeId
  variant: 'compact' | 'detailed'
  score: number
  bonusLabel?: string
  secondsLeft: number
  paused: boolean
  onTogglePause: () => void
  helperHint: string
  menuOpen: boolean
  onToggleMenu: () => void
  onSelectMode: (mode: QuizGameModeId) => void
  onToggleFullscreen: () => void
}

function formatTimer(sec: number) {
  const safe = Math.max(0, sec)
  const mm = String(Math.floor(safe / 60)).padStart(2, '0')
  const ss = String(safe % 60).padStart(2, '0')
  return `${mm}:${ss}`
}

export function PreviewGameHeader({
  mode,
  score,
  secondsLeft,
  paused,
  onTogglePause,
  helperHint,
  menuOpen,
  onToggleMenu,
  onSelectMode,
  onToggleFullscreen,
}: PreviewGameHeaderProps) {
  return (
    <GameTopHeader
      logoTo="/teacher/quizzes"
      score={score}
      timerLabel="Waktu"
      timerValue={formatTimer(secondsLeft)}
      paused={paused}
      onTogglePause={onTogglePause}
      helperHint={helperHint}
      onToggleMenu={onToggleMenu}
      menuAriaLabel="Pilih mode game"
      onToggleFullscreen={onToggleFullscreen}
      menuContent={
        menuOpen ? (
          <div className="absolute right-0 top-[46px] z-40 w-64 rounded-[16px] border border-[#d6e4ff] bg-white p-2.5 shadow-2xl">
            <p className="px-2.5 py-1.5 font-display text-[11px] font-bold uppercase tracking-wider text-[#52658d]">
              Pindah Mode Game
            </p>
            <div className="mt-1 space-y-1">
              {QUIZ_GAME_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onSelectMode(m.id)}
                  className={`flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2 text-left font-display text-[13px] font-bold transition-colors ${
                    m.id === mode
                      ? 'bg-[#eaf2ff] text-[#246bfd]'
                      : 'text-[#102678] hover:bg-[#f4f7ff]'
                  }`}
                >
                  <ModeIcon mode={m.id} className="size-4 shrink-0" />
                  <span>{m.previewTitle}</span>
                </button>
              ))}
            </div>
          </div>
        ) : null
      }
    />
  )
}
