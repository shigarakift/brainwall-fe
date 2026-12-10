import { useEffect, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import gameBg2Img from '@/assets/quiz/background-game-2.jpg'
import {
  PreviewGameHeader,
  PreviewTopAuthorBar,
} from '@/components/teacher/quiz-preview/PreviewChrome'
import {
  CariKataBoard,
  CocokkanPasanganBoard,
  PuzzleGambarBoard,
  SusunKataBoard,
} from '@/components/teacher/quiz-preview/PreviewInteractiveModes'
import {
  BenarSalahBoard,
  IsianSingkatBoard,
  PilihanGandaBoard,
} from '@/components/teacher/quiz-preview/PreviewStandardModes'
import { usePreview } from '@/context/PreviewContext'
import {
  type QuizGameModeId,
  getQuizModeMeta,
  normalizeQuizModeId,
} from '@/data/mockPart4'

const INITIAL_STATS_BY_MODE: Record<
  QuizGameModeId,
  { score: number; seconds: number; variant: 'compact' | 'detailed' }
> = {
  'pilihan-ganda': { score: 0, seconds: 32, variant: 'compact' },
  'benar-salah': { score: 30, seconds: 32, variant: 'detailed' },
  'isian-singkat': { score: 0, seconds: 32, variant: 'compact' },
  'cocokkan-pasangan': { score: 0, seconds: 18, variant: 'detailed' },
  'susun-kata': { score: 0, seconds: 32, variant: 'compact' },
  'cari-kata': { score: 30, seconds: 45, variant: 'detailed' },
  'puzzle-gambar': { score: 30, seconds: 32, variant: 'detailed' },
}

export function TeacherQuizPreviewPage() {
  const { mode: rawMode } = useParams<{ mode?: string }>()
  const [searchParams] = useSearchParams()
  const quizId = searchParams.get('quizId')
  const navigate = useNavigate()
  const { showToast } = usePreview()

  const mode = normalizeQuizModeId(rawMode)
  const modeMeta = getQuizModeMeta(mode)
  const defaults = INITIAL_STATS_BY_MODE[mode]

  const [score, setScore] = useState(defaults.score)
  const [secondsLeft, setSecondsLeft] = useState(defaults.seconds)
  const [paused, setPaused] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const preset = INITIAL_STATS_BY_MODE[mode]
    setScore(preset.score)
    setSecondsLeft(preset.seconds)
    setPaused(false)
    setMenuOpen(false)
  }, [mode])

  useEffect(() => {
    if (paused) return
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [paused])

  const handleAddScore = (delta: number) => {
    setScore((prev) => Math.max(0, prev + delta))
  }

  const handleToggleFullscreen = () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen()
    } else {
      void document.documentElement.requestFullscreen?.()
    }
  }

  const handleSelectMode = (nextMode: QuizGameModeId) => {
    setMenuOpen(false)
    navigate(`/teacher/quizzes/${nextMode}/preview${quizId ? `?quizId=${quizId}` : ''}`)
  }

  return (
    <div className="flex min-h-dvh flex-col bg-[#0532bd]">
      <PreviewTopAuthorBar
        mode={mode}
        modeTitle={modeMeta.previewTitle}
        quizId={quizId}
        onPublish={() =>
          showToast(`Kuis "${modeMeta.previewTitle}" diterbitkan dan siap dibagikan ke kelas.`)
        }
      />

      {/* Full-bleed Game Stage */}
      <main className="relative flex-1 overflow-x-hidden bg-[#0a58f5]">
        <img
          src={gameBg2Img}
          alt=""
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 top-[84px] h-[calc(100%-84px)] w-full object-cover object-center"
        />

        <div className="sticky top-0 z-30">
          <PreviewGameHeader
            mode={mode}
            variant={defaults.variant}
            score={score}
            secondsLeft={secondsLeft}
            paused={paused}
            onTogglePause={() => setPaused((p) => !p)}
            helperHint={modeMeta.helperHint}
            menuOpen={menuOpen}
            onToggleMenu={() => setMenuOpen((o) => !o)}
            onSelectMode={handleSelectMode}
            onToggleFullscreen={handleToggleFullscreen}
          />
        </div>

        <div className="relative z-10 mx-auto max-w-[1592px] px-4 pb-14 pt-6 sm:px-8">

          {mode === 'pilihan-ganda' && (
            <PilihanGandaBoard
              onAddScore={handleAddScore}
              onFeedback={showToast}
              onOpenModeMenu={() => setMenuOpen((o) => !o)}
            />
          )}
          {mode === 'benar-salah' && (
            <BenarSalahBoard
              onAddScore={handleAddScore}
              onFeedback={showToast}
              onOpenModeMenu={() => setMenuOpen((o) => !o)}
            />
          )}
          {mode === 'isian-singkat' && (
            <IsianSingkatBoard
              onAddScore={handleAddScore}
              onFeedback={showToast}
              onOpenModeMenu={() => setMenuOpen((o) => !o)}
            />
          )}
          {mode === 'cocokkan-pasangan' && (
            <CocokkanPasanganBoard
              onAddScore={handleAddScore}
              onFeedback={showToast}
              onOpenModeMenu={() => setMenuOpen((o) => !o)}
            />
          )}
          {mode === 'susun-kata' && (
            <SusunKataBoard
              onAddScore={handleAddScore}
              onFeedback={showToast}
              onOpenModeMenu={() => setMenuOpen((o) => !o)}
            />
          )}
          {mode === 'cari-kata' && (
            <CariKataBoard
              onAddScore={handleAddScore}
              onFeedback={showToast}
              onOpenModeMenu={() => setMenuOpen((o) => !o)}
            />
          )}
          {mode === 'puzzle-gambar' && (
            <PuzzleGambarBoard
              onAddScore={handleAddScore}
              onFeedback={showToast}
              onOpenModeMenu={() => setMenuOpen((o) => !o)}
            />
          )}
        </div>
      </main>
    </div>
  )
}
