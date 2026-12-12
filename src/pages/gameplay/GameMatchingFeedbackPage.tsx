import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, ChevronLeft, Link2, RotateCcw, Sparkles, X } from 'lucide-react'
import lightGameSvg from '@/assets/gameplay/light-game.svg'
import {
  GameNextButton,
  GameQuestionBanner,
  GameSurrenderButton,
} from '@/components/gameplay/GameQuestionBanner'
import { GameplayStage } from '@/components/gameplay/GameplayStage'
import { usePreview } from '@/context/PreviewContext'
import { MATCHING_ROUNDS } from '@/data/mockPart4'

const LETTERS = ['A', 'B', 'C'] as const
const TOTAL_SECONDS = 90

interface Point {
  x: number
  y: number
}

interface WireCoord {
  key: string
  from: Point
  to: Point
  isCorrect: boolean
}

export function GameMatchingFeedbackPage() {
  const navigate = useNavigate()
  const { showToast, triggerAnswerFeedback } = usePreview()

  const [roundIdx, setRoundIdx] = useState(0)
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null)
  const [connections, setConnections] = useState<Record<string, string>>({})
  const [scoredCorrectIds, setScoredCorrectIds] = useState<Record<string, boolean>>({})
  const [score, setScore] = useState(0)
  const [totalCorrectAnswers, setTotalCorrectAnswers] = useState(0)
  const [totalWrongAnswers, setTotalWrongAnswers] = useState(0)
  const [lastOutcome, setLastOutcome] = useState<'idle' | 'correct' | 'wrong'>('idle')
  const [borderTone, setBorderTone] = useState<'default' | 'correct' | 'wrong'>('default')
  const [secondsLeft, setSecondsLeft] = useState(TOTAL_SECONDS)
  const [paused, setPaused] = useState(false)

  // Real drag-to-connect state
  const [draggingLeftId, setDraggingLeftId] = useState<string | null>(null)
  const [dragEndPoint, setDragEndPoint] = useState<Point | null>(null)
  const [hoverRightId, setHoverRightId] = useState<string | null>(null)

  const boardRef = useRef<HTMLDivElement | null>(null)
  const leftDotRefs = useRef<Record<string, HTMLSpanElement | null>>({})
  const rightDotRefs = useRef<Record<string, HTMLSpanElement | null>>({})
  const rightCardRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const borderTimerRef = useRef<number | null>(null)

  const [wires, setWires] = useState<WireCoord[]>([])
  const [dragStartPoint, setDragStartPoint] = useState<Point | null>(null)

  const round = MATCHING_ROUNDS[roundIdx] ?? MATCHING_ROUNDS[0]!
  const rightPairs = round.rightOrderIds.map(
    (id) => round.pairs.find((p) => p.id === id)!,
  )

  const roundCorrectCount = Object.entries(connections).filter(([l, r]) => l === r).length
  const totalPairs = round.pairs.length
  const isRoundComplete = roundCorrectCount === totalPairs

  useEffect(() => {
    if (paused) return
    const t = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0))
    }, 1000)
    return () => window.clearInterval(t)
  }, [paused])

  useEffect(() => {
    return () => {
      if (borderTimerRef.current !== null) window.clearTimeout(borderTimerRef.current)
    }
  }, [])

  const measureWires = useCallback(() => {
    const board = boardRef.current
    if (!board) return
    const boardRect = board.getBoundingClientRect()

    const nextWires: WireCoord[] = []
    for (const [leftId, rightId] of Object.entries(connections)) {
      const lDot = leftDotRefs.current[leftId]
      const rDot = rightDotRefs.current[rightId]
      if (!lDot || !rDot) continue
      const lRect = lDot.getBoundingClientRect()
      const rRect = rDot.getBoundingClientRect()
      nextWires.push({
        key: `${leftId}-${rightId}`,
        from: {
          x: lRect.left - boardRect.left + lRect.width / 2,
          y: lRect.top - boardRect.top + lRect.height / 2,
        },
        to: {
          x: rRect.left - boardRect.left + rRect.width / 2,
          y: rRect.top - boardRect.top + rRect.height / 2,
        },
        isCorrect: leftId === rightId,
      })
    }
    setWires(nextWires)

    if (draggingLeftId) {
      const lDot = leftDotRefs.current[draggingLeftId]
      if (lDot) {
        const lRect = lDot.getBoundingClientRect()
        setDragStartPoint({
          x: lRect.left - boardRect.left + lRect.width / 2,
          y: lRect.top - boardRect.top + lRect.height / 2,
        })
      }
    } else {
      setDragStartPoint(null)
    }
  }, [connections, draggingLeftId])

  useLayoutEffect(() => {
    measureWires()
  }, [measureWires, roundIdx])

  useEffect(() => {
    window.addEventListener('resize', measureWires)
    return () => window.removeEventListener('resize', measureWires)
  }, [measureWires])

  const flashBorder = (tone: 'correct' | 'wrong') => {
    setBorderTone(tone)
    if (borderTimerRef.current !== null) window.clearTimeout(borderTimerRef.current)
    borderTimerRef.current = window.setTimeout(() => {
      setBorderTone('default')
      borderTimerRef.current = null
    }, 1100)
  }

  const connectPair = useCallback(
    (leftId: string, rightId: string) => {
      // Remove any existing wrong connection pointing to the same right card so lines stay clean
      const cleaned: Record<string, string> = {}
      for (const [k, v] of Object.entries(connections)) {
        if (k !== leftId && !(v === rightId && k !== v)) {
          cleaned[k] = v
        }
      }
      cleaned[leftId] = rightId
      setConnections(cleaned)

      const isCorrect = leftId === rightId
      setLastOutcome(isCorrect ? 'correct' : 'wrong')
      flashBorder(isCorrect ? 'correct' : 'wrong')
      triggerAnswerFeedback(isCorrect)

      const pairKey = `${round.id}:${leftId}`
      if (isCorrect) {
        if (!scoredCorrectIds[pairKey]) {
          setScoredCorrectIds((prev) => ({ ...prev, [pairKey]: true }))
          setScore((prev) => prev + 10)
          setTotalCorrectAnswers((c) => c + 1)
        }
      } else {
        setScore((prev) => Math.max(0, prev - 5))
        setTotalWrongAnswers((w) => w + 1)
      }
      setSelectedLeft(null)
    },
    [connections, round.id, scoredCorrectIds, triggerAnswerFeedback],
  )

  useEffect(() => {
    if (!draggingLeftId) return

    const onPointerMove = (e: PointerEvent) => {
      const board = boardRef.current
      if (!board) return
      const rect = board.getBoundingClientRect()
      setDragEndPoint({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      })

      let foundRight: string | null = null
      for (const item of rightPairs) {
        const card = rightCardRefs.current[item.id]
        if (!card) continue
        const cRect = card.getBoundingClientRect()
        if (
          e.clientX >= cRect.left &&
          e.clientX <= cRect.right &&
          e.clientY >= cRect.top &&
          e.clientY <= cRect.bottom
        ) {
          foundRight = item.id
          break
        }
      }
      setHoverRightId(foundRight)
    }

    const onPointerUp = (e: PointerEvent) => {
      let droppedRightId: string | null = null
      for (const item of rightPairs) {
        const card = rightCardRefs.current[item.id]
        if (!card) continue
        const cRect = card.getBoundingClientRect()
        if (
          e.clientX >= cRect.left &&
          e.clientX <= cRect.right &&
          e.clientY >= cRect.top &&
          e.clientY <= cRect.bottom
        ) {
          droppedRightId = item.id
          break
        }
      }

      if (droppedRightId) {
        connectPair(draggingLeftId, droppedRightId)
      }
      setDraggingLeftId(null)
      setDragEndPoint(null)
      setHoverRightId(null)
    }

    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
    }
  }, [connectPair, draggingLeftId, rightPairs])

  const handleLeftPointerDown = (leftId: string, e: ReactPointerEvent<HTMLButtonElement>) => {
    // Allow immediate click selection or pointer drag-to-connect
    if (connections[leftId] === leftId) return
    const board = boardRef.current
    if (board) {
      const rect = board.getBoundingClientRect()
      setDragEndPoint({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      })
    }
    setDraggingLeftId(leftId)
    setSelectedLeft((cur) => (cur === leftId ? null : leftId))
  }

  const handleRightClick = (rightId: string) => {
    if (!selectedLeft) {
      showToast('Pilih atau tarik salah satu kartu di kiri terlebih dahulu.')
      return
    }
    connectPair(selectedLeft, rightId)
  }

  const handleResetRound = () => {
    // Preserve earned points for already locked correct answers? Or reset current round lines cleanly
    setConnections((prev) => {
      const keptCorrect: Record<string, string> = {}
      for (const [k, v] of Object.entries(prev)) {
        if (k === v) keptCorrect[k] = v
      }
      // If everything was correct and user explicitly hits reset, clear all lines in round
      return Object.keys(keptCorrect).length === Object.keys(prev).length ? {} : keptCorrect
    })
    setSelectedLeft(null)
    setLastOutcome('idle')
    setBorderTone('default')
  }

  const handleNextOrFinish = () => {
    if (roundIdx < MATCHING_ROUNDS.length - 1) {
      setRoundIdx((i) => i + 1)
      setConnections({})
      setSelectedLeft(null)
      setLastOutcome('idle')
      setBorderTone('default')
      return
    }

    const elapsed = Math.max(1, TOTAL_SECONDS - secondsLeft)
    const em = String(Math.floor(elapsed / 60)).padStart(2, '0')
    const es = String(elapsed % 60).padStart(2, '0')
    const totalAttempts = Math.max(1, totalCorrectAnswers + totalWrongAnswers)
    navigate('/play/result', {
      state: {
        modeTitle: 'Cocokkan Pasangan • Brainwall',
        durationLabel: `${em}:${es}`,
        finalScore: score,
        correctCount: totalCorrectAnswers,
        wrongCount: totalWrongAnswers,
        accuracyPct: Math.round((totalCorrectAnswers / totalAttempts) * 100),
        totalQuestions: MATCHING_ROUNDS.length * totalPairs,
        encouragementTitle:
          score >= 70
            ? 'Koneksi logikamu tajam!'
            : score >= 40
              ? 'Usaha yang keren!'
              : 'Terus berlatih, kamu pasti bisa!',
        encouragementSub: 'Terus belajar, pecahkan rekor berikutnya.',
      },
    })
  }

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const ss = String(secondsLeft % 60).padStart(2, '0')

  return (
    <GameplayStage
      score={score}
      timerValue={`${mm}:${ss}`}
      paused={paused}
      onTogglePause={() => setPaused((p) => !p)}
      helperHint="Hubungkan istilah dan maknanya"
    >
      <div className="mx-auto flex w-full max-w-[1452px] flex-1 flex-col justify-between gap-2.5 lg:block">
        {/* Top Row: Back & Dynamic Round Indicator */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 sm:gap-4">
          <button
            type="button"
            onClick={() => navigate('/play/quiz')}
            className="inline-flex h-[38px] items-center gap-1.5 rounded-[10px] bg-[#e1eaff] px-3.5 font-display text-[13px] font-extrabold text-[#1647ad] transition-colors hover:bg-white sm:h-[50px] sm:gap-2 sm:rounded-[12px] sm:px-5 sm:text-[16px]"
          >
            <ChevronLeft className="size-4 sm:size-5" />
            <span>Kembali ke mode</span>
          </button>

          <div className="inline-flex items-center gap-1.5 rounded-[10px] bg-white/15 px-3 py-1.5 font-display text-[12.5px] font-extrabold text-white backdrop-blur-xs sm:gap-2 sm:rounded-[12px] sm:px-4 sm:py-2 sm:text-[16px]">
            <Sparkles className="size-3.5 text-[#ffd34d] sm:size-4" />
            <span>
              Ronde {roundIdx + 1} dari {MATCHING_ROUNDS.length} • {round.topic}
            </span>
          </div>
        </div>

        <p className="mt-1 shrink-0 font-display text-[14.5px] font-extrabold text-white sm:mt-4 sm:text-[25px]">
          Pasangkan istilah di kiri dengan penjelasan yang tepat.
        </p>

        {/* Main Board + Clean Progres Sidebar (items-start prevents tall empty right box!) */}
        <div className="my-auto grid items-start gap-3 py-1 sm:my-0 sm:mt-4 sm:gap-5 sm:py-0 lg:grid-cols-[minmax(0,1fr)_316px]">
          <GameQuestionBanner
            badgeLabel="Cocokkan Pasangan"
            illustration="book"
            borderTone={borderTone}
            cardClassName="px-2.5 pb-4 pt-8 sm:px-7 sm:pb-7 sm:pt-15"
          >
            <div ref={boardRef} className="relative select-none">
              {/* Dynamic Responsive SVG Wires (visible on BOTH mobile and desktop!) */}
              <svg
                className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-visible"
                aria-hidden="true"
              >
                {wires.map((w) => {
                  const midX = (w.from.x + w.to.x) / 2
                  return (
                    <path
                      key={w.key}
                      d={`M ${w.from.x} ${w.from.y} C ${midX} ${w.from.y}, ${midX} ${w.to.y}, ${w.to.x} ${w.to.y}`}
                      stroke={w.isCorrect ? '#17c47d' : '#ff476c'}
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      fill="none"
                    />
                  )
                })}
                {draggingLeftId && dragStartPoint && dragEndPoint && (
                  <path
                    d={`M ${dragStartPoint.x} ${dragStartPoint.y} C ${(dragStartPoint.x + dragEndPoint.x) / 2} ${dragStartPoint.y}, ${(dragStartPoint.x + dragEndPoint.x) / 2} ${dragEndPoint.y}, ${dragEndPoint.x} ${dragEndPoint.y}`}
                    stroke="#246bfd"
                    strokeWidth="3.5"
                    strokeDasharray="6 5"
                    strokeLinecap="round"
                    fill="none"
                  />
                )}
              </svg>

              <div className="relative z-20 space-y-2.5 sm:space-y-5">
                {round.pairs.map((leftItem, rowIdx) => {
                  const rightItem = rightPairs[rowIdx]!
                  const leftLinkedRight = connections[leftItem.id]
                  const leftCorrect = leftLinkedRight === leftItem.id
                  const leftWrong = Boolean(leftLinkedRight && !leftCorrect)
                  const isActiveLeft = selectedLeft === leftItem.id || draggingLeftId === leftItem.id

                  const matchedLeftForRight = Object.entries(connections).find(
                    ([, rId]) => rId === rightItem.id,
                  )?.[0]
                  const rightCorrect = matchedLeftForRight === rightItem.id
                  const rightWrong = Boolean(matchedLeftForRight && !rightCorrect)
                  const isHoveredRight = hoverRightId === rightItem.id

                  return (
                    <div
                      key={leftItem.id}
                      className="grid grid-cols-[minmax(0,0.88fr)_38px_minmax(0,1.26fr)] items-center gap-1 sm:grid-cols-[minmax(0,0.95fr)_64px_minmax(0,1.35fr)] sm:gap-2 lg:grid-cols-[minmax(0,330px)_96px_minmax(0,1fr)] lg:gap-4"
                    >
                      {/* Left Term Card */}
                      <button
                        type="button"
                        onPointerDown={(e) => handleLeftPointerDown(leftItem.id, e)}
                        className={`touch-none flex min-h-[54px] items-center justify-between gap-1.5 rounded-[12px] px-2.5 py-2 text-left shadow-2xs transition-all sm:h-[88px] sm:gap-3 sm:rounded-[16px] sm:px-5 ${
                          leftCorrect
                            ? 'bg-[#e6f9f0] ring-2 ring-[#17c47d]'
                            : leftWrong
                              ? 'bg-[#ffedf1] ring-2 ring-[#ff476c]'
                              : isActiveLeft
                                ? 'bg-[#e4edff] ring-2 ring-[#246bfd]'
                                : 'bg-white/95 hover:bg-white'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-1.5 sm:gap-4">
                          <span
                            className={`flex size-6 shrink-0 items-center justify-center rounded-[7px] font-display text-[11.5px] font-extrabold sm:size-9 sm:rounded-[10px] sm:text-[17px] ${
                              leftCorrect
                                ? 'bg-[#17c47d] text-white'
                                : leftWrong
                                  ? 'bg-[#ff476c] text-white'
                                  : 'bg-[#eef3ff] text-[#246bfd]'
                            }`}
                          >
                            {rowIdx + 1}
                          </span>
                          <span className="truncate font-display text-[12.5px] font-extrabold text-[#102678] sm:text-[21px]">
                            {leftItem.term}
                          </span>
                        </div>
                        {leftCorrect ? (
                          <Check className="size-3.5 shrink-0 text-[#139c62] sm:size-5" strokeWidth={3} />
                        ) : leftWrong ? (
                          <X className="size-3.5 shrink-0 text-[#d93052] sm:size-5" strokeWidth={3} />
                        ) : null}
                      </button>

                      {/* Center Connector Dots (visible on BOTH mobile and desktop!) */}
                      <div className="flex items-center justify-between px-0.5 sm:px-2 lg:px-3">
                        <span
                          ref={(el) => {
                            leftDotRefs.current[leftItem.id] = el
                          }}
                          className={`size-3 rounded-full border-2 border-white shadow-xs transition-colors sm:size-4 lg:size-5 ${
                            leftCorrect
                              ? 'bg-[#17c47d]'
                              : leftWrong
                                ? 'bg-[#ff476c]'
                                : isActiveLeft
                                  ? 'scale-110 bg-[#246bfd]'
                                  : 'bg-[#a9c4fa]'
                          }`}
                        />
                        <span
                          ref={(el) => {
                            rightDotRefs.current[rightItem.id] = el
                          }}
                          className={`size-3 rounded-full border-2 border-white shadow-xs transition-colors sm:size-4 lg:size-5 ${
                            rightCorrect
                              ? 'bg-[#17c47d]'
                              : rightWrong
                                ? 'bg-[#ff476c]'
                                : isHoveredRight
                                  ? 'scale-110 bg-[#246bfd]'
                                  : 'bg-[#a9c4fa]'
                          }`}
                        />
                      </div>

                      {/* Right Definition Card */}
                      <button
                        ref={(el) => {
                          rightCardRefs.current[rightItem.id] = el
                        }}
                        type="button"
                        onClick={() => handleRightClick(rightItem.id)}
                        className={`flex min-h-[54px] items-center gap-2 rounded-[12px] px-2.5 py-2 text-left shadow-2xs transition-all sm:min-h-[88px] sm:gap-4 sm:rounded-[16px] sm:px-5 sm:py-3 ${
                          rightCorrect
                            ? 'bg-[#e6f9f0] ring-2 ring-[#17c47d]'
                            : rightWrong
                              ? 'bg-[#ffedf1] ring-2 ring-[#ff476c]'
                              : isHoveredRight
                                ? 'bg-[#e4edff] ring-2 ring-[#246bfd]'
                                : 'bg-white/95 hover:bg-white'
                        }`}
                      >
                        <span
                          className={`flex size-6 shrink-0 items-center justify-center rounded-full font-display text-[12px] font-extrabold text-white sm:size-11 sm:text-[20px] ${
                            rightCorrect
                              ? 'bg-[#17c47d]'
                              : rightWrong
                                ? 'bg-[#ff476c]'
                                : 'bg-[#246bfd]'
                          }`}
                        >
                          {LETTERS[rowIdx]}
                        </span>
                        <span className="whitespace-pre-line font-display text-[11.5px] font-bold leading-snug text-[#102678] sm:text-[16.5px]">
                          {rightItem.meaning}
                        </span>
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>
          </GameQuestionBanner>

          {/* Clean Themed Right Progress Card with Single Reset Button */}
          <aside className="relative overflow-hidden rounded-[18px] border-[2.5px] border-white/85 bg-gradient-to-b from-[#f9fbff] to-[#e7f0ff] p-3.5 shadow-[0_20px_44px_rgba(9,36,119,0.22)] sm:rounded-[26px] sm:border-[3px] sm:p-5 lg:mt-10">
            <img
              src={lightGameSvg}
              alt=""
              aria-hidden="true"
              className="pointer-events-none -bottom-2 -right-2 absolute hidden h-[86px] w-auto opacity-45 lg:block"
            />

            <div className="relative z-10">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-[15px] font-extrabold text-[#102678] sm:text-[21px]">
                  Progres Ronde {roundIdx + 1}
                </h2>
                <span
                  className={`rounded-[10px] px-2.5 py-0.5 font-display text-[10.5px] font-extrabold sm:py-1 sm:text-[11px] ${
                    isRoundComplete
                      ? 'bg-[#e6f9f0] text-[#0e8f5b]'
                      : lastOutcome === 'wrong'
                        ? 'bg-[#ffedf1] text-[#d93052]'
                        : 'bg-[#eaf2ff] text-[#246bfd]'
                  }`}
                >
                  {isRoundComplete
                    ? 'Lengkap!'
                    : lastOutcome === 'wrong'
                      ? 'Coba lagi'
                      : 'Aktif'}
                </span>
              </div>

              <div className="mt-2 flex items-baseline justify-between gap-2 sm:mt-4 sm:justify-start">
                <p className="font-display text-[28px] font-extrabold leading-none text-[#246bfd] sm:text-[48px]">
                  {roundCorrectCount} / {totalPairs}
                </p>
                <p className="font-display text-[12.5px] font-bold text-[#52658d] sm:text-[14.5px]">
                  pasangan tepat
                </p>
              </div>

              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#d5e2ff] sm:mt-4 sm:h-3">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isRoundComplete ? 'bg-[#17c47d]' : 'bg-[#246bfd]'
                  }`}
                  style={{ width: `${(roundCorrectCount / totalPairs) * 100}%` }}
                />
              </div>

              <div className="mt-6 hidden rounded-[16px] border border-[#dce7ff] bg-white/85 p-3.5 font-display lg:block">
                <p className="inline-flex items-center gap-1.5 text-[11.5px] font-extrabold uppercase tracking-wider text-[#246bfd]">
                  <Link2 className="size-3.5" />
                  <span>Cara Bermain</span>
                </p>
                <p className="mt-1.5 text-[13px] font-semibold leading-relaxed text-[#475569]">
                  Tarik garis dari kartu kiri ke penjelasan kanan, atau klik kartu kiri lalu pilih
                  jawaban kanan.
                </p>
              </div>
            </div>

            {/* Single Unified Reset Button matching theme */}
            <button
              type="button"
              onClick={handleResetRound}
              className="relative z-10 mt-3 inline-flex h-[38px] w-full items-center justify-center gap-2 rounded-[12px] border border-[#bfd4ff] bg-white px-4 font-display text-[13px] font-extrabold text-[#1647ad] shadow-2xs transition-all hover:bg-[#edf3ff] active:scale-[0.98] sm:mt-5 sm:h-[46px] sm:rounded-[14px] sm:text-[14px]"
            >
              <RotateCcw className="size-3.5 sm:size-4" />
              <span>Reset Garis</span>
            </button>
          </aside>
        </div>

        {/* Bottom Menyerah & Selanjutnya / Selesai Row */}
        <div className="mt-1 grid shrink-0 grid-cols-2 gap-3 sm:mt-6 sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
          <GameSurrenderButton
            className="w-full sm:w-auto"
            onClick={() => {
              const allMatched: Record<string, string> = {}
              for (const p of round.pairs) allMatched[p.id] = p.id
              setConnections(allMatched)
              setSelectedLeft(null)
              setLastOutcome('correct')
              setBorderTone('correct')
              showToast('Menyerah! Semua pasangan yang benar di ronde ini dibuka.')
            }}
          />

          <GameNextButton
            className="w-full sm:w-auto"
            label={
              roundIdx < MATCHING_ROUNDS.length - 1
                ? `Lanjut Ronde ${roundIdx + 2}`
                : 'Selesai & Lihat Hasil'
            }
            variant={roundIdx < MATCHING_ROUNDS.length - 1 ? 'blue' : 'emerald'}
            onClick={handleNextOrFinish}
          />
        </div>
      </div>
    </GameplayStage>
  )
}
