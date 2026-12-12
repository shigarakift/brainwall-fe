import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GameplayStage } from '@/components/gameplay/GameplayStage'
import { SusunKataBoard } from '@/components/teacher/quiz-preview/PreviewInteractiveModes'
import { IsianSingkatBoard } from '@/components/teacher/quiz-preview/PreviewStandardModes'
import { usePreview } from '@/context/PreviewContext'

interface GameBoardHostPageProps {
  variant: 'word-order' | 'short-answer'
}

export function GameBoardHostPage({ variant }: GameBoardHostPageProps) {
  const navigate = useNavigate()
  const { showToast } = usePreview()
  const initialSeconds = variant === 'word-order' ? 240 : 180
  const [score, setScore] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    setScore(0)
    setSecondsLeft(initialSeconds)
    setPaused(false)
  }, [initialSeconds, variant])

  useEffect(() => {
    if (paused) return
    const t = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0))
    }, 1000)
    return () => window.clearInterval(t)
  }, [paused])

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const ss = String(secondsLeft % 60).padStart(2, '0')
  const helperHint =
    variant === 'word-order' ? 'Susun huruf, temukan kata!' : 'Tulis jawaban, asah ingatan!'

  const handleAddScore = (delta: number) => {
    setScore((prev) => Math.max(0, prev + delta))
  }

  const handleCompleteWordOrder = (stats: {
    correctCount: number
    wrongCount: number
    totalQuestions: number
  }) => {
    const elapsed = Math.max(1, initialSeconds - secondsLeft)
    const em = String(Math.floor(elapsed / 60)).padStart(2, '0')
    const es = String(elapsed % 60).padStart(2, '0')
    const finalScore = Math.max(0, score)
    const attempts = Math.max(1, stats.correctCount + stats.wrongCount)
    navigate('/play/result', {
      state: {
        modeTitle: variant === 'word-order' ? 'Susun Kata • Brainwall' : 'Isian Singkat • Brainwall',
        durationLabel: `${em}:${es}`,
        finalScore,
        correctCount: stats.correctCount,
        wrongCount: stats.wrongCount,
        accuracyPct: Math.round((stats.correctCount / attempts) * 100),
        totalQuestions: stats.totalQuestions,
        encouragementTitle:
          finalScore >= 80
            ? 'Luar biasa, semua jawaban tepat!'
            : 'Usaha yang keren!',
        encouragementSub: 'Terus belajar, pecahkan rekor berikutnya.',
      },
    })
  }

  return (
    <GameplayStage
      score={score}
      timerValue={`${mm}:${ss}`}
      paused={paused}
      onTogglePause={() => setPaused((p) => !p)}
      helperHint={helperHint}
    >
      {variant === 'word-order' ? (
        <SusunKataBoard
          onAddScore={handleAddScore}
          onFeedback={showToast}
          onOpenModeMenu={() => navigate('/play/quiz')}
          onComplete={handleCompleteWordOrder}
        />
      ) : (
        <IsianSingkatBoard
          onAddScore={handleAddScore}
          onFeedback={showToast}
          onOpenModeMenu={() => navigate('/play/quiz')}
          onComplete={handleCompleteWordOrder}
        />
      )}
    </GameplayStage>
  )
}
