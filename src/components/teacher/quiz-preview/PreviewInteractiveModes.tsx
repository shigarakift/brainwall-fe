import { useEffect, useRef, useState } from 'react'
import { Check, Lock } from 'lucide-react'
import lightGameSvg from '@/assets/gameplay/light-game.svg'
import openBookGameSvg from '@/assets/gameplay/open-book-game.svg'
import monasPuzzleImg from '@/assets/quiz/monas-puzzle.png'
import { GameHintButton } from '@/components/gameplay/GameHintButton'
import {
  GameBottomDashes,
  GameNextButton,
  GameQuestionBanner,
  GameSurrenderButton,
} from '@/components/gameplay/GameQuestionBanner'
import {
  IconPreviewCheck,
  IconPreviewLock,
  IconPreviewPencil,
  IconPreviewPuzzleGrid,
} from '@/components/teacher/FigmaIcons'
import { usePreview } from '@/context/PreviewContext'
import {
  INITIAL_MATCHING_PAIRS,
  INITIAL_PUZZLE_PIECES,
  INITIAL_WORD_SEARCH_WORDS,
  MATCHING_RIGHT_ORDER_IDS,
  WORD_ORDER_QUESTIONS_10,
  WORD_SEARCH_GRID,
  generateWordOrderTiles,
} from '@/data/mockPart4'

interface ScoreCallbackProps {
  onAddScore: (delta: number) => void
  onFeedback: (msg: string) => void
  onOpenModeMenu: () => void
  onComplete?: (stats: {
    correctCount: number
    wrongCount: number
    totalQuestions: number
  }) => void
}

const ROW_TOP_CENTERS = [44, 156, 268] // Centers for SVG line connectors across 3 rows

export function CocokkanPasanganBoard({
  onAddScore,
  onFeedback,
  onOpenModeMenu,
}: ScoreCallbackProps) {
  const { triggerAnswerFeedback } = usePreview()
  const [selectedLeft, setSelectedLeft] = useState<string | null>('1')
  const [connections, setConnections] = useState<Record<string, string>>({}) // leftId -> rightPairId

  const rightPairs = MATCHING_RIGHT_ORDER_IDS.map(
    (id) => INITIAL_MATCHING_PAIRS.find((p) => p.id === id)!,
  )
  const rightLetters = ['A', 'B', 'C'] as const

  const correctCount = Object.entries(connections).filter(([l, r]) => l === r).length

  const handleRightClick = (rightPairId: string) => {
    if (!selectedLeft) {
      onFeedback('Pilih istilah di kolom kiri terlebih dahulu.')
      return
    }
    const next = { ...connections, [selectedLeft]: rightPairId }
    setConnections(next)
    const ok = selectedLeft === rightPairId
    triggerAnswerFeedback(ok)
    onAddScore(ok ? 10 : -5)
    onFeedback(ok ? 'Pasangan cocok! +10 poin.' : 'Pasangan belum tepat (−5).')
    setSelectedLeft(null)
  }

  return (
    <div className="mx-auto w-full max-w-[1452px] pb-4 pt-2">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onOpenModeMenu}
          className="inline-flex h-[52px] items-center rounded-[12px] bg-[#e1eaff] px-5 font-display text-[17px] font-bold text-[#1647ad] transition-colors hover:bg-white"
        >
          ‹  Kembali ke mode
        </button>

        <span className="rounded-[10px] bg-[#246bfd] px-8 py-2 font-display text-[17px] font-bold text-white shadow">
          Cocokkan Pasangan
        </span>

        <div className="w-[180px] hidden sm:block" />
      </div>

      <p className="mt-4 text-center font-display text-[22px] font-extrabold text-white sm:text-[26px]">
        Pasangkan istilah di kiri dengan penjelasan yang tepat di kanan.
      </p>

      <div className="mt-4 grid items-start gap-5 lg:grid-cols-[minmax(0,1120px)_308px]">
        {/* Interactive Pairing Board wrapped with Mascot Banner */}
        <GameQuestionBanner
          badgeLabel="Cocokkan Pasangan"
          illustration="book"
          cardClassName="px-6 pb-7 pt-16 sm:px-6 sm:pb-7 sm:pt-16"
        >
          <div className="relative">
            {/* Desktop SVG Connector Lines */}
            <svg
              viewBox="0 0 1072 312"
              className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {Object.entries(connections).map(([leftId, rightId]) => {
                const li = INITIAL_MATCHING_PAIRS.findIndex((p) => p.id === leftId)
                const ri = rightPairs.findIndex((p) => p.id === rightId)
                if (li < 0 || ri < 0) return null
                const y1 = ROW_TOP_CENTERS[li]
                const y2 = ROW_TOP_CENTERS[ri]
                const ok = leftId === rightId
                return (
                  <path
                    key={`${leftId}-${rightId}`}
                    d={`M 382 ${y1} C 434 ${y1}, 486 ${y2}, 538 ${y2}`}
                    stroke={ok ? '#167450' : '#d83c5d'}
                    strokeWidth="4"
                    strokeLinecap="round"
                    fill="none"
                  />
                )
              })}
              {selectedLeft && !connections[selectedLeft] && (() => {
                const li = INITIAL_MATCHING_PAIRS.findIndex((p) => p.id === selectedLeft)
                const startY = ROW_TOP_CENTERS[li] ?? 44
                return (
                  <g>
                    <path
                      d={`M 382 ${startY} Q 430 132 475 180`}
                      stroke="#246bfd"
                      strokeWidth="4"
                      strokeDasharray="8 6"
                      strokeLinecap="round"
                      fill="none"
                    />
                    <circle cx="475" cy="180" r="8" fill="#ffffff" stroke="#246bfd" strokeWidth="3.5" />
                  </g>
                )
              })()}
            </svg>

            <div className="relative z-10 space-y-6">
              {INITIAL_MATCHING_PAIRS.map((leftItem, rowIdx) => {
                const rightItem = rightPairs[rowIdx]!
                const isSelected = selectedLeft === leftItem.id
                const linkedRight = connections[leftItem.id]
                const isRightMatched = Object.values(connections).includes(rightItem.id)

                return (
                  <div
                    key={leftItem.id}
                    className="grid items-center gap-4 lg:grid-cols-[340px_1fr_492px]"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedLeft(leftItem.id)}
                      className={`flex h-[88px] items-center gap-5 rounded-[16px] px-5 text-left transition-all ${
                        isSelected
                          ? 'bg-[#e4edff] ring-2 ring-[#246bfd]'
                          : linkedRight
                            ? 'bg-[#dfeaff]'
                            : 'bg-white/95 hover:bg-white'
                      }`}
                    >
                      <span className="font-display text-[22px] font-extrabold text-[#246bfd]">
                        {rowIdx + 1}
                      </span>
                      <span className="font-display text-[23px] font-extrabold text-[#102678]">
                        {leftItem.term}
                      </span>
                    </button>

                    <div className="hidden items-center justify-between px-4 lg:flex">
                      <span
                        className={`size-5 rounded-full ${
                          isSelected || linkedRight ? 'bg-[#246bfd]' : 'bg-[#a9c4fa]'
                        }`}
                      />
                      {isSelected && (
                        <span className="rounded-[10px] bg-[#e1eaff] px-3 py-1 font-display text-[12px] font-bold text-[#1647ad]">
                          Sedang menarik…
                        </span>
                      )}
                      <span
                        className={`size-5 rounded-full ${
                          isRightMatched ? 'bg-[#246bfd]' : 'bg-[#a9c4fa]'
                        }`}
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRightClick(rightItem.id)}
                      className={`flex min-h-[88px] items-center gap-4 rounded-[16px] px-5 py-3 text-left transition-all ${
                        isRightMatched
                          ? 'bg-[#dbe8ff] ring-2 ring-[#246bfd]'
                          : 'bg-white/95 hover:bg-white'
                      }`}
                    >
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#246bfd] font-display text-[20px] font-extrabold text-white">
                        {rightLetters[rowIdx]}
                      </span>
                      <span className="whitespace-pre-line font-display text-[17px] font-bold leading-snug text-[#102678]">
                        {rightItem.meaning}
                      </span>
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        </GameQuestionBanner>

        {/* Right Progress Sidebar */}
        <aside className="relative overflow-hidden flex flex-col justify-between rounded-[24px] border border-white/80 bg-gradient-to-b from-[#f9fbff] to-[#e7f0ff] p-6 shadow-[0_20px_44px_rgba(9,36,119,0.22)] lg:mt-10">
          <img
            src={lightGameSvg}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-2 -right-2 h-[78px] w-auto opacity-55"
          />
          <div className="relative z-10">
            <h2 className="font-display text-[22px] font-extrabold text-[#102678]">
              Progres Game
            </h2>
            <p className="mt-4 font-display text-[48px] font-extrabold leading-none text-[#246bfd]">
              {correctCount} / 3
            </p>
            <p className="mt-1 font-display text-[16px] font-semibold text-[#52658d]">
              pasangan benar
            </p>
            <div className="mt-5 h-2.5 w-full overflow-hidden rounded-full bg-[#d5e2ff]">
              <div
                className="h-full rounded-full bg-[#246bfd] transition-all"
                style={{ width: `${(correctCount / 3) * 100}%` }}
              />
            </div>

            <div className="mt-7">
              <p className="font-display text-[12px] font-bold tracking-wider text-[#52658d]">
                ATURAN SKOR
              </p>
              <div className="mt-2.5 space-y-1 font-display text-[15px] font-bold text-[#102678]">
                <p className="flex justify-between">
                  <span>Pasangan benar</span>
                  <span className="text-[#1c785b]">+10</span>
                </p>
                <p className="flex justify-between">
                  <span>Pasangan salah</span>
                  <span className="text-[#b23952]">−5</span>
                </p>
              </div>
            </div>
          </div>

          <p className="relative z-10 mt-6 font-display text-[13px] font-semibold text-[#52658d]">
            Klik titik kiri lalu klik jawaban di kanan.
          </p>
        </aside>
      </div>

      {/* Bottom Action Bar */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <GameSurrenderButton
          onClick={() => {
            setConnections({ '1': '1', '2': '2', '3': '3' })
            setSelectedLeft(null)
            onFeedback('Menyerah! Semua pasangan yang benar dibuka.')
          }}
        />

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setSelectedLeft(null)}
            className="h-[52px] rounded-[12px] bg-[#d4e2ff] px-6 font-display text-[17px] font-bold text-[#1647ad] hover:bg-white"
          >
            Reset garis
          </button>
          <button
            type="button"
            onClick={() => {
              setConnections({})
              setSelectedLeft('1')
              onFeedback('Semua garis pasangan direset.')
            }}
            className="h-[52px] rounded-[12px] bg-[#e1eaff] px-6 font-display text-[17px] font-bold text-[#1647ad] hover:bg-white"
          >
            Reset semua
          </button>
        </div>

        <GameNextButton onClick={() => onFeedback('Pasangan diperiksa!')} />
      </div>
      <GameBottomDashes />
    </div>
  )
}

export function SusunKataBoard({ onAddScore, onFeedback, onComplete }: ScoreCallbackProps) {
  const { triggerAnswerFeedback } = usePreview()
  const [questionIdx, setQuestionIdx] = useState(0)
  const [tiles, setTiles] = useState<string[]>(() =>
    generateWordOrderTiles(WORD_ORDER_QUESTIONS_10[0]!.answer, 20),
  )
  const [answerText, setAnswerText] = useState('')
  const [usedTileIndices, setUsedTileIndices] = useState<number[]>([])
  const [hintsLeft, setHintsLeft] = useState(3)
  const [borderTone, setBorderTone] = useState<'default' | 'correct' | 'wrong'>('default')
  const [isFadingOut, setIsFadingOut] = useState(false)
  const [isLocked, setIsLocked] = useState(false)
  const [correctTotal, setCorrectTotal] = useState(0)
  const [wrongTotal, setWrongTotal] = useState(0)

  const fadeTimerRef = useRef<number | null>(null)
  const advanceTimerRef = useRef<number | null>(null)
  const borderTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (fadeTimerRef.current !== null) window.clearTimeout(fadeTimerRef.current)
      if (advanceTimerRef.current !== null) window.clearTimeout(advanceTimerRef.current)
      if (borderTimerRef.current !== null) window.clearTimeout(borderTimerRef.current)
    }
  }, [])

  const currentQuestion = WORD_ORDER_QUESTIONS_10[questionIdx] ?? WORD_ORDER_QUESTIONS_10[0]!

  const handleTileClick = (letter: string, idx: number) => {
    if (isLocked || usedTileIndices.includes(idx)) return
    setUsedTileIndices((prev) => [...prev, idx])
    setAnswerText((prev) => prev + letter)
  }

  const handleResetTiles = () => {
    if (isLocked) return
    setAnswerText('')
    setUsedTileIndices([])
    setBorderTone('default')
  }

  const handleSubmit = () => {
    if (isLocked) return
    const cleanNoSpace = answerText.replace(/[^A-Za-z0-9]/g, '').toUpperCase()
    const targetNoSpace = currentQuestion.answer.replace(/[^A-Za-z0-9]/g, '').toUpperCase()

    if (!cleanNoSpace) {
      onFeedback('Susun huruf atau ketik jawaban terlebih dahulu.')
      return
    }

    const ok = cleanNoSpace === targetNoSpace
    triggerAnswerFeedback(ok)

    if (!ok) {
      setWrongTotal((w) => w + 1)
      onAddScore(-5)
      setBorderTone('wrong')
      if (borderTimerRef.current !== null) window.clearTimeout(borderTimerRef.current)
      borderTimerRef.current = window.setTimeout(() => {
        setBorderTone('default')
        borderTimerRef.current = null
      }, 950)
      return
    }

    // Correct answer: green border + "+10", then fade out question & letter boxes, scramble, and fade back in
    const nextCorrect = correctTotal + 1
    setCorrectTotal(nextCorrect)
    onAddScore(10)
    setBorderTone('correct')
    setIsLocked(true)

    if (fadeTimerRef.current !== null) window.clearTimeout(fadeTimerRef.current)
    if (advanceTimerRef.current !== null) window.clearTimeout(advanceTimerRef.current)

    fadeTimerRef.current = window.setTimeout(() => {
      setIsFadingOut(true)
    }, 1050)

    advanceTimerRef.current = window.setTimeout(() => {
      if (questionIdx < WORD_ORDER_QUESTIONS_10.length - 1) {
        const nextIdx = questionIdx + 1
        const nextQ = WORD_ORDER_QUESTIONS_10[nextIdx]!
        setQuestionIdx(nextIdx)
        setTiles(generateWordOrderTiles(nextQ.answer, 20))
        setAnswerText('')
        setUsedTileIndices([])
        setBorderTone('default')
        setIsFadingOut(false)
        setIsLocked(false)
      } else if (onComplete) {
        onComplete({
          correctCount: nextCorrect,
          wrongCount: wrongTotal,
          totalQuestions: WORD_ORDER_QUESTIONS_10.length,
        })
      } else {
        // Teacher preview fallback: loop smoothly back to question 1 scrambled
        setQuestionIdx(0)
        setTiles(generateWordOrderTiles(WORD_ORDER_QUESTIONS_10[0]!.answer, 20))
        setAnswerText('')
        setUsedTileIndices([])
        setBorderTone('default')
        setIsFadingOut(false)
        setIsLocked(false)
        onFeedback('Semua 10 soal selesai! Mengulang latihan dari awal.')
      }
    }, 1620)
  }

  return (
    <div className="mx-auto w-full max-w-[960px] pb-6 pt-2">
      <div className="flex items-center justify-between font-display text-[14px] font-bold tracking-wider text-white">
        <span>TANTANGAN SUSUN KATA</span>
        <span>Soal aktif</span>
      </div>

      <div className="mt-3">
        <GameQuestionBanner
          badgeLabel="✦ Susun Kata"
          illustration="light"
          borderTone={borderTone}
          cardClassName="flex min-h-[128px] items-center justify-center px-6 py-10 sm:pt-12"
        >
          <div
            key={`q-${questionIdx}`}
            className={`animate-question-enter text-center transition-all duration-500 ease-in-out ${
              isFadingOut ? '-translate-y-2 opacity-0' : 'translate-y-0 opacity-100'
            }`}
          >
            <p className="flex flex-wrap items-center justify-center gap-3 font-display text-[25px] font-extrabold text-[#092477] sm:text-[31px]">
              <span>{currentQuestion.prompt}</span>
              <span className="rounded-[10px] bg-[#d2e1ff] px-3.5 py-0.5 text-[#092477]">
                {currentQuestion.highlightToken}
              </span>
              <span>?</span>
            </p>
          </div>
        </GameQuestionBanner>
      </div>

      {/* 20 Guaranteed Scrambled Letter Tiles (fade out & re-appear scrambled cleanly on transition) */}
      <div
        className={`mt-7 rounded-[24px] border border-white/80 bg-gradient-to-b from-[#f5f9ff] to-[#e2ecff] p-4 shadow-[0_18px_40px_rgba(9,36,119,0.2)] transition-all duration-500 ease-in-out sm:px-9 sm:py-7 ${
          isFadingOut ? 'scale-[0.97] opacity-0' : 'scale-100 opacity-100'
        }`}
      >
        <div
          key={`tiles-${questionIdx}`}
          className="animate-question-enter grid grid-cols-5 gap-2.5 sm:grid-cols-10 sm:gap-4"
        >
          {tiles.map((letter, idx) => {
            const used = usedTileIndices.includes(idx)
            return (
              <button
                key={`${questionIdx}-${idx}-${letter}`}
                type="button"
                disabled={used || isLocked}
                onClick={() => handleTileClick(letter, idx)}
                className={`flex aspect-square w-full items-center justify-center rounded-[14px] font-display text-[20px] font-extrabold transition-all sm:aspect-auto sm:h-[68px] sm:rounded-[20px] sm:text-[26px] ${
                  used
                    ? 'scale-95 bg-[#c5d7fb] text-[#52658d] opacity-65'
                    : 'bg-gradient-to-b from-[#2372ff] to-[#0853f6] text-white shadow-[0_6px_14px_rgba(36,107,253,0.3)] hover:-translate-y-0.5 active:scale-95'
                }`}
              >
                {letter}
              </button>
            )
          })}
        </div>
      </div>

      <div className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2 font-display text-white">
          <span className="text-[18px] font-extrabold">Jawabanmu</span>
          <span className="text-[14px] font-medium">Klik huruf di atas atau ketik langsung di bawah.</span>
        </div>

        <label className="mt-2 flex h-[70px] items-center gap-4 rounded-[14px] border border-white/80 bg-[#f9fbff] px-6 shadow-[0_12px_28px_rgba(9,36,119,0.18)]">
          <IconPreviewPencil className="size-6 shrink-0 text-[#246bfd]" />
          <input
            type="text"
            disabled={isLocked}
            value={answerText}
            onChange={(e) => setAnswerText(e.target.value.toUpperCase())}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                handleSubmit()
              }
            }}
            placeholder="Ketik jawaban di sini..."
            className="w-full bg-transparent font-display text-[20px] font-bold tracking-wide text-[#092477] placeholder:font-semibold placeholder:text-[#526387] outline-none"
          />
        </label>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
        <GameSurrenderButton
          className="order-2 w-full sm:order-1 sm:w-auto"
          disabled={isLocked}
          onClick={() => {
            setAnswerText(currentQuestion.answer)
            onFeedback(`Jawaban dibuka: ${currentQuestion.answer}. Klik Selanjutnya untuk lanjut.`)
          }}
        />

        <div className="order-1 col-span-2 grid grid-cols-2 gap-3 sm:order-2 sm:col-span-1 sm:flex sm:items-center">
          <GameHintButton
            label="Hint"
            count={hintsLeft}
            disabled={isLocked}
            onClick={() => {
              if (hintsLeft <= 0) return
              const firstWord = currentQuestion.answer.split(' ')[0] ?? currentQuestion.answer.slice(0, 4)
              setHintsLeft((h) => h - 1)
              setAnswerText(`${firstWord} `)
              onFeedback(`Petunjuk: ${currentQuestion.hint}`)
            }}
          />

          <button
            type="button"
            disabled={isLocked}
            onClick={handleResetTiles}
            className="inline-flex h-[46px] w-full items-center justify-center rounded-[14px] bg-white px-5 font-display text-[15px] font-bold text-[#092477] transition-colors hover:bg-[#eef4ff] disabled:opacity-55 sm:h-[52px] sm:w-auto sm:px-6 sm:text-[17px]"
          >
            Reset
          </button>
        </div>

        <GameNextButton className="order-3 w-full sm:w-auto" disabled={isLocked} onClick={handleSubmit} />
      </div>

      <GameBottomDashes />

      <p className="mt-5 text-center font-display text-[15px] font-medium text-white">
        Butuh bantuan? Hint akan membuka petunjuk dan kata pertama.
      </p>
    </div>
  )
}

export function CariKataBoard({ onAddScore, onFeedback }: ScoreCallbackProps) {
  const { triggerAnswerFeedback } = usePreview()
  const [foundWords, setFoundWords] = useState<string[]>(['SERVER', 'ROUTER', 'IPV6'])
  const [activeWordIdx, setActiveWordIdx] = useState(2)
  const [hintsLeft, setHintsLeft] = useState(3)

  const activeWord = INITIAL_WORD_SEARCH_WORDS[activeWordIdx] ?? INITIAL_WORD_SEARCH_WORDS[0]!

  const isCellSolved = (r: number, c: number) =>
    INITIAL_WORD_SEARCH_WORDS.find(
      (w) => foundWords.includes(w.word) && w.coords.some(([wr, wc]) => wr === r && wc === c),
    )

  const handleCellClick = (r: number, c: number) => {
    const matched = INITIAL_WORD_SEARCH_WORDS.find((w) =>
      w.coords.some(([wr, wc]) => wr === r && wc === c),
    )
    if (matched && !foundWords.includes(matched.word)) {
      setFoundWords((prev) => [...prev, matched.word])
      triggerAnswerFeedback(true)
      onAddScore(10)
      onFeedback(`Kata "${matched.word}" ditemukan! +10 poin.`)
    } else if (!matched) {
      triggerAnswerFeedback(false)
      onAddScore(-5)
      onFeedback('Huruf tersebut bukan bagian dari target kata (−5 poin).')
    }
  }

  return (
    <div className="mx-auto grid w-full max-w-[1592px] gap-6 pb-4 pt-2 lg:grid-cols-[310px_minmax(0,1fr)_380px]">
      {/* Left Sidebar: Cara Main & Progres */}
      <div className="flex flex-col gap-6 lg:pt-7">
        <div className="relative overflow-hidden rounded-[24px] border border-white/80 bg-gradient-to-b from-[#f9fbff] to-[#e7f0ff] p-6 shadow-[0_18px_40px_rgba(9,36,119,0.2)]">
          <img
            src={openBookGameSvg}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-2 -right-2 h-[72px] w-auto opacity-30"
          />
          <h2 className="relative z-10 font-display text-[22px] font-extrabold text-[#102678]">
            Cara Main
          </h2>
          <ol className="relative z-10 mt-5 space-y-4">
            {[
              'Baca pertanyaan aktif di sebelah kanan.',
              'Cari jawabannya di dalam kumpulan huruf.',
              'Klik atau tarik dari huruf pertama sampai terakhir.',
              'Temukan semua jawaban untuk menyelesaikan game.',
            ].map((step, i) => (
              <li key={step} className="flex items-start gap-3">
                <span className="flex size-[30px] shrink-0 items-center justify-center rounded-full bg-[#246bfd] font-display text-[14px] font-bold text-white">
                  {i + 1}
                </span>
                <span className="font-display text-[14px] font-semibold leading-snug text-[#102678]">
                  {step}
                </span>
              </li>
            ))}
          </ol>

          <div className="relative z-10 mt-6">
            <GameHintButton
              label="Petunjuk"
              count={hintsLeft}
              size="sm"
              className="w-full"
              onClick={() => {
                if (hintsLeft <= 0) return
                const remaining = INITIAL_WORD_SEARCH_WORDS.find(
                  (w) => !foundWords.includes(w.word),
                )
                if (remaining) {
                  setHintsLeft((h) => h - 1)
                  setFoundWords((prev) => [...prev, remaining.word])
                  onFeedback(`Hint membuka kata "${remaining.word}"!`)
                }
              }}
            />
          </div>
        </div>

        <div className="relative overflow-hidden rounded-[24px] border border-white/80 bg-gradient-to-b from-[#f9fbff] to-[#e7f0ff] p-6 pt-7 shadow-[0_18px_40px_rgba(9,36,119,0.2)]">
          <img
            src={lightGameSvg}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2 right-2 h-[72px] w-auto opacity-55"
          />
          <h3 className="relative z-10 font-display text-[20px] font-extrabold text-[#102678]">
            Progres Game
          </h3>
          <p className="relative z-10 mt-2 font-display text-[48px] font-extrabold leading-none text-[#246bfd]">
            {foundWords.length}{' '}
            <span className="text-[20px] font-bold text-[#102678]">
              / {INITIAL_WORD_SEARCH_WORDS.length} terjawab
            </span>
          </p>
          <div className="relative z-10 mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#d5e2ff]">
            <div
              className="h-full rounded-full bg-[#246bfd] transition-all"
              style={{
                width: `${(foundWords.length / INITIAL_WORD_SEARCH_WORDS.length) * 100}%`,
              }}
            />
          </div>
          <p className="relative z-10 mt-4 font-display text-[14px] font-medium text-[#52658d]">
            Tinggal {Math.max(0, INITIAL_WORD_SEARCH_WORDS.length - foundWords.length)} kata lagi! Tetap fokus, kamu pasti bisa.
          </p>
        </div>
      </div>

      {/* Center: 9x8 Papan huruf */}
      <div className="rounded-[24px] bg-[#f4f7ff] p-6 shadow-[0_20px_44px_rgba(9,36,119,0.22)] lg:mt-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-[24px] font-extrabold text-[#102678]">
            Cari Kata • Jaringan Komputer
          </h2>
          <span className="rounded-[10px] bg-[#e1eaff] px-4 py-1.5 font-display text-[14px] font-bold text-[#1647ad]">
            {INITIAL_WORD_SEARCH_WORDS.length} kata
          </span>
        </div>

        <div className="mt-5 grid grid-cols-9 gap-2 sm:gap-2.5">
          {WORD_SEARCH_GRID.map((row, rIdx) =>
            row.map((letter, cIdx) => {
              const solvedBy = isCellSolved(rIdx, cIdx)
              const isMint = solvedBy?.word === 'IPV6'
              return (
                <button
                  key={`${rIdx}-${cIdx}`}
                  type="button"
                  onClick={() => handleCellClick(rIdx, cIdx)}
                  className={`flex aspect-[70/66] items-center justify-center rounded-[10px] font-display text-[20px] font-extrabold transition-all sm:text-[26px] ${
                    isMint
                      ? 'bg-[#ddf5e8] text-[#167450]'
                      : solvedBy
                        ? 'bg-[#e0eaff] text-[#102678]'
                        : 'bg-white text-[#102678] hover:bg-[#e8efff]'
                  }`}
                >
                  {letter}
                </button>
              )
            }),
          )}
        </div>

        <p className="mt-5 font-display text-[13px] font-medium text-[#52658d]">
          Tarik atau klik huruf kata. Kata bisa dibaca mendatar, menurun, atau diagonal.
        </p>
      </div>

      {/* Right: PERTANYAAN AKTIF */}
      <GameQuestionBanner
        badgeLabel="Pertanyaan Aktif"
        showMascot={false}
        illustration="question"
        className="h-full"
        sectionClassName="h-full"
        cardClassName="flex h-full flex-col justify-between p-6 pt-10"
      >
        <div>
          <p className="mt-2 font-display text-[21px] font-extrabold leading-snug text-[#102678]">
            {activeWord.question}
          </p>

          <div className="mt-8 rounded-[16px] bg-white p-5 shadow-sm">
            <p className="font-display text-[32px] font-extrabold tracking-[0.28em] text-[#102678]">
              {activeWord.word}
            </p>
            <p className="mt-2 inline-flex items-center gap-2 font-display text-[17px] font-bold text-[#167450]">
              <IconPreviewCheck className="h-3.5 w-4" />
              <span>Jawaban benar!  +10</span>
            </p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <GameSurrenderButton
              className="w-full px-4 text-[15px]"
              onClick={() => {
                if (!foundWords.includes(activeWord.word)) {
                  setFoundWords((prev) => [...prev, activeWord.word])
                }
                onFeedback(`Menyerah! Kata "${activeWord.word}" dibuka.`)
              }}
            />
            <GameNextButton
              className="w-full px-4 text-[15px]"
              onClick={() =>
                setActiveWordIdx((i) => (i + 1) % INITIAL_WORD_SEARCH_WORDS.length)
              }
            />
          </div>
        </div>

        <div className="mt-8">
          <p className="font-display text-[13px] font-bold tracking-wider text-[#52658d]">
            KATA DITEMUKAN
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            {foundWords.map((word) => (
              <span
                key={word}
                className="inline-flex h-[34px] items-center justify-center gap-1.5 rounded-[10px] bg-[#ddf5e8] px-3 font-display text-[13px] font-bold text-[#167450]"
              >
                <IconPreviewCheck className="h-3 w-3.5" />
                <span>{word}</span>
              </span>
            ))}
          </div>
          <p className="mt-4 font-display text-[14px] font-medium text-[#52658d]">
            {foundWords.length} dari {INITIAL_WORD_SEARCH_WORDS.length} kata berhasil kamu temukan.
          </p>
        </div>
      </GameQuestionBanner>
    </div>
  )
}

export function PuzzleGambarBoard({ onAddScore, onFeedback }: ScoreCallbackProps) {
  const { triggerAnswerFeedback } = usePreview()
  const [openPieces, setOpenPieces] = useState<number[]>([3, 8, 16])
  const [activePieceNumber, setActivePieceNumber] = useState<number | null>(null)
  const [hintsLeft, setHintsLeft] = useState(3)

  const activeQuestion =
    INITIAL_PUZZLE_PIECES.find((p) => p.pieceNumber === activePieceNumber) ?? null

  const handlePieceClick = (pieceNum: number) => {
    if (openPieces.includes(pieceNum)) {
      onFeedback(`Potongan ${pieceNum} sudah terbuka.`)
      return
    }
    setActivePieceNumber(pieceNum)
  }

  const handleAnswerPiece = (optIndex: number) => {
    if (!activeQuestion) return
    const ok = optIndex === activeQuestion.correctIndex
    triggerAnswerFeedback(ok)
    if (ok) {
      setOpenPieces((prev) =>
        prev.includes(activeQuestion.pieceNumber)
          ? prev
          : [...prev, activeQuestion.pieceNumber],
      )
      onAddScore(10)
      onFeedback(`Potongan ${activeQuestion.pieceNumber} terbuka! +10 poin.`)
      setActivePieceNumber(null)
    } else {
      onAddScore(-5)
      onFeedback('Jawaban belum tepat (−5). Potongan tetap terkunci.')
    }
  }

  return (
    <div className="mx-auto grid w-full max-w-[1592px] gap-6 pb-4 pt-2 lg:grid-cols-[332px_minmax(0,1fr)]">
      {/* Left Column */}
      <div className="flex flex-col gap-5">
        <div className="relative overflow-hidden rounded-[28px] border border-white/80 bg-gradient-to-b from-[#f8fbff] to-[#e7f0ff] p-6 shadow-[0_20px_44px_rgba(9,36,119,0.2)]">
          <img
            src={openBookGameSvg}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-2 -right-2 h-[68px] w-auto opacity-30"
          />
          <h2 className="relative z-10 font-display text-[22px] font-extrabold text-[#102678]">
            Cara Main
          </h2>
          <ol className="mt-5 space-y-4">
            {[
              'Pilih kotak bernomor yang masih terkunci.',
              'Jawab soal pilihan ganda untuk membuka potongan.',
              'Buka semua potongan dan temukan gambarnya!',
            ].map((text, i) => (
              <li key={text} className="flex items-start gap-3">
                <span className="flex size-[30px] shrink-0 items-center justify-center rounded-full bg-[#246bfd] font-display text-[14px] font-bold text-white">
                  {i + 1}
                </span>
                <span className="font-display text-[14px] font-semibold leading-snug text-[#102678]">
                  {text}
                </span>
              </li>
            ))}
          </ol>

          <div className="relative z-10 mt-7">
            <GameHintButton
              label="Gunakan Hint"
              count={hintsLeft}
              className="w-full"
              onClick={() => {
                if (hintsLeft <= 0) return
                const locked = INITIAL_PUZZLE_PIECES.find(
                  (p) => !openPieces.includes(p.pieceNumber),
                )
                if (locked) {
                  setHintsLeft((h) => h - 1)
                  setOpenPieces((prev) => [...prev, locked.pieceNumber])
                  onFeedback(`Hint membuka potongan ${locked.pieceNumber}!`)
                }
              }}
            />
          </div>
        </div>

        <div className="relative overflow-hidden rounded-[28px] border border-white/80 bg-gradient-to-b from-[#f8fbff] to-[#e7f0ff] p-6 shadow-[0_20px_44px_rgba(9,36,119,0.2)]">
          <img
            src={lightGameSvg}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-2 -right-2 h-[76px] w-auto opacity-55"
          />
          <h3 className="relative z-10 font-display text-[22px] font-extrabold text-[#102678]">
            Progres Puzzle
          </h3>
          <p className="mt-2 font-display text-[48px] font-extrabold leading-none text-[#246bfd]">
            {openPieces.length}{' '}
            <span className="text-[20px] font-semibold text-[#52658d]">/ 20 terbuka</span>
          </p>
          <div className="mt-4 h-3.5 w-full overflow-hidden rounded-full bg-[#c8daff]">
            <div
              className="h-full rounded-full bg-[#246bfd] transition-all"
              style={{ width: `${(openPieces.length / 20) * 100}%` }}
            />
          </div>
          <p className="mt-4 font-display text-[15px] font-medium text-[#52658d]">
            {20 - openPieces.length} soal lagi untuk melihat gambar secara utuh.
          </p>
        </div>
      </div>

      {/* Right Main Puzzle Board */}
      <div className="rounded-[24px] bg-[#f0f6ff] p-6 shadow-[0_20px_44px_rgba(9,36,119,0.22)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <IconPreviewPuzzleGrid className="size-7 text-[#102678]" />
            <h2 className="font-display text-[24px] font-extrabold text-[#102678]">
              Pilih potongan gambar
            </h2>
          </div>
          <span className="rounded-full bg-[#e1ecff] px-5 py-2 font-display text-[15px] font-bold text-[#102678]">
            20 soal
          </span>
        </div>

        <div className="mt-5 grid gap-6 xl:grid-cols-[minmax(0,1.75fr)_minmax(340px,1fr)] xl:items-stretch">
          {/* 5x4 Interactive Monas Image Board */}
          <div className="flex flex-col justify-between">
            <div className="relative min-h-[450px] flex-1 w-full overflow-hidden rounded-[16px] shadow-md">
              <img
                src={monasPuzzleImg}
                alt="Gambar utuh Monas di balik potongan puzzle"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 grid grid-cols-5 grid-rows-4">
                {INITIAL_PUZZLE_PIECES.map((piece) => {
                  const isOpen = openPieces.includes(piece.pieceNumber)
                  const isActive = activePieceNumber === piece.pieceNumber
                  return (
                    <button
                      key={piece.pieceNumber}
                      type="button"
                      onClick={() => handlePieceClick(piece.pieceNumber)}
                      className={`relative flex flex-col items-center justify-center border border-[#2c54a3]/55 transition-all ${
                        isOpen
                          ? 'bg-transparent'
                          : isActive
                            ? 'bg-[#246bfd]/90 text-white ring-2 ring-inset ring-white'
                            : 'bg-[#183c86] text-white hover:bg-[#1e49a1]'
                      }`}
                    >
                      {isOpen ? (
                        <>
                          <span className="absolute left-2.5 top-2.5 flex size-8 items-center justify-center rounded-full bg-[#246bfd] font-display text-[14px] font-extrabold text-white shadow">
                            {piece.pieceNumber}
                          </span>
                          <span className="absolute right-2.5 top-2.5 flex size-8 items-center justify-center rounded-full bg-[#16825c] text-white shadow">
                            <IconPreviewCheck className="h-3 w-4" />
                          </span>
                        </>
                      ) : (
                        <>
                          <IconPreviewLock className="size-7 text-white/90" />
                          <span className="mt-1 font-display text-[22px] font-extrabold leading-none">
                            {piece.pieceNumber}
                          </span>
                        </>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>

            <p className="mt-4 font-display text-[15px] font-medium text-[#52658d]">
              Klik nomor mana saja untuk membuka soal. Tidak harus berurutan.
            </p>
          </div>

          {/* Right Guide / Inline Active Question Panel */}
          <div className="flex flex-col justify-between rounded-[18px] bg-[#e3edff] p-6">
            {activeQuestion ? (
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-[#246bfd] px-3 py-1 font-display text-[13px] font-bold text-white">
                    Potongan {activeQuestion.pieceNumber}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActivePieceNumber(null)}
                    className="font-display text-[13px] font-bold text-[#52658d] hover:text-[#102678]"
                  >
                    Batal
                  </button>
                </div>
                <h3 className="mt-4 font-display text-[20px] font-extrabold leading-snug text-[#102678]">
                  {activeQuestion.question}
                </h3>
                <div className="mt-5 space-y-2.5">
                  {activeQuestion.options.map((opt, idx) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleAnswerPiece(idx)}
                      className="flex w-full items-center gap-3 rounded-[12px] bg-white px-4 py-3 text-left font-display text-[14px] font-bold text-[#102678] shadow-sm transition-colors hover:bg-[#d7e5ff]"
                    >
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#e1ecff] text-[#246bfd]">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span>{opt}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                <h3 className="font-display text-[24px] font-extrabold leading-tight text-[#102678]">
                  Teruskan, buka semua potongan gambarnya!
                </h3>
                <p className="mt-3 font-display text-[15px] leading-relaxed text-[#52658d]">
                  Setiap jawaban benar membuka satu bagian dari gambar rahasia.
                </p>

                <hr className="my-6 border-[#bdd2fa]" />

                <p className="font-display text-[12px] font-bold tracking-wider text-[#52658d]">
                  STATUS POTONGAN
                </p>

                <div className="mt-4 space-y-3.5">
                  <div className="flex items-center gap-3.5">
                    <span className="flex size-[42px] items-center justify-center rounded-[12px] bg-[#d0f0e4] text-[#16825c]">
                      <IconPreviewCheck className="h-3.5 w-4" />
                    </span>
                    <span className="font-display text-[16px] font-bold text-[#102678]">
                      {openPieces.length} potongan terbuka
                    </span>
                  </div>

                  <div className="flex items-center gap-3.5">
                    <span className="flex size-[42px] items-center justify-center rounded-[12px] bg-[#ccddfb] text-[#183c86]">
                      <IconPreviewLock className="size-5" />
                    </span>
                    <span className="font-display text-[16px] font-bold text-[#102678]">
                      {20 - openPieces.length} potongan terkunci
                    </span>
                  </div>
                </div>
                {/* Interactive Piece Status 1-20 Grid */}
                <div className="mt-5 grid grid-cols-5 gap-2">
                  {INITIAL_PUZZLE_PIECES.map((piece) => {
                    const isOpen = openPieces.includes(piece.pieceNumber)
                    return (
                      <button
                        key={piece.pieceNumber}
                        type="button"
                        disabled={isOpen}
                        onClick={() => handlePieceClick(piece.pieceNumber)}
                        className={`flex h-9 items-center justify-center gap-1 rounded-[10px] font-display text-[12px] font-extrabold transition-all ${
                          isOpen
                            ? 'bg-[#d0f0e4] text-[#16825c]'
                            : 'bg-white text-[#102678] shadow-xs hover:bg-[#246bfd] hover:text-white'
                        }`}
                      >
                        {isOpen ? (
                          <Check className="size-3 stroke-[3]" />
                        ) : (
                          <Lock className="size-3" />
                        )}
                        <span>{piece.pieceNumber}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
