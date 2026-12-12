import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check } from 'lucide-react'
import lightGameSvg from '@/assets/gameplay/light-game.svg'
import openBookGameSvg from '@/assets/gameplay/open-book-game.svg'
import { AchievementUnlockedBanner } from '@/components/gameplay/AchievementUnlockedBanner'
import { GameHintButton } from '@/components/gameplay/GameHintButton'
import {
  GameNextButton,
  GameQuestionBanner,
  GameSurrenderButton,
} from '@/components/gameplay/GameQuestionBanner'
import { GameplayStage } from '@/components/gameplay/GameplayStage'
import { usePreview } from '@/context/PreviewContext'
import {
  ACHIEVEMENT_UNLOCKED_PRESETS,
  WORD_SEARCH_GRID,
  WORD_SEARCH_ITEMS,
  type WordSearchCoord,
} from '@/data/mockPart7'

const INITIAL_FOUND_IDS = ['server', 'router', 'ipv6']

function coordKey(r: number, c: number) {
  return `${r}-${c}`
}

function getLineCoords(start: WordSearchCoord, end: WordSearchCoord): WordSearchCoord[] | null {
  const dr = end.row - start.row
  const dc = end.col - start.col
  const steps = Math.max(Math.abs(dr), Math.abs(dc))
  if (steps === 0) return [start]
  const isStraight = dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc)
  if (!isStraight) return null
  const sr = dr === 0 ? 0 : dr / Math.abs(dr)
  const sc = dc === 0 ? 0 : dc / Math.abs(dc)
  return Array.from({ length: steps + 1 }, (_, i) => ({
    row: start.row + i * sr,
    col: start.col + i * sc,
  }))
}

export function GameWordSearchPage() {
  const navigate = useNavigate()
  const { showToast, triggerAnswerFeedback } = usePreview()
  const [foundIds, setFoundIds] = useState<string[]>(INITIAL_FOUND_IDS)
  const [activeWordId, setActiveWordId] = useState<string>('ipv6')
  const [score, setScore] = useState(30)
  const [secondsLeft, setSecondsLeft] = useState(45)
  const [paused, setPaused] = useState(false)
  const [hintsLeft, setHintsLeft] = useState(3)
  const [hintCoord, setHintCoord] = useState<WordSearchCoord | null>(null)
  const [dragStart, setDragStart] = useState<WordSearchCoord | null>(null)
  const [hoverCoord, setHoverCoord] = useState<WordSearchCoord | null>(null)
  const [lastFeedback, setLastFeedback] = useState<'correct' | 'wrong'>('correct')
  const [showAchievement, setShowAchievement] = useState(false)

  useEffect(() => {
    if (paused) return
    const t = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0))
    }, 1000)
    return () => window.clearInterval(t)
  }, [paused])

  const foundCellSet = useMemo(() => {
    const map = new Map<string, string>()
    for (const item of WORD_SEARCH_ITEMS) {
      if (!foundIds.includes(item.id)) continue
      for (const c of item.coords) {
        map.set(coordKey(c.row, c.col), item.id)
      }
    }
    return map
  }, [foundIds])

  const selectionCoords = useMemo(() => {
    if (!dragStart) return []
    if (!hoverCoord) return [dragStart]
    return getLineCoords(dragStart, hoverCoord) ?? [dragStart]
  }, [dragStart, hoverCoord])

  const selectionSet = useMemo(() => {
    return new Set(selectionCoords.map((c) => coordKey(c.row, c.col)))
  }, [selectionCoords])

  const activeItem =
    WORD_SEARCH_ITEMS.find((item) => item.id === activeWordId) ?? WORD_SEARCH_ITEMS[2]!
  const activeSolved = foundIds.includes(activeItem.id)
  const remainingWords = WORD_SEARCH_ITEMS.length - foundIds.length
  const progressPct = Math.round((foundIds.length / WORD_SEARCH_ITEMS.length) * 100)

  const finishSelection = (endCoord: WordSearchCoord) => {
    if (!dragStart) return
    const line = getLineCoords(dragStart, endCoord)
    setDragStart(null)
    setHoverCoord(null)
    if (!line || line.length < 2) return

    const letters = line.map((c) => WORD_SEARCH_GRID[c.row]?.[c.col] ?? '').join('')
    const reversed = letters.split('').reverse().join('')

    const matched = WORD_SEARCH_ITEMS.find(
      (item) =>
        !foundIds.includes(item.id) && (item.word === letters || item.word === reversed),
    )

    if (matched) {
      const next = [...foundIds, matched.id]
      setFoundIds(next)
      setActiveWordId(matched.id)
      setScore((s) => s + 10)
      setLastFeedback('correct')
      setHintCoord(null)
      triggerAnswerFeedback(true)
      showToast(`Benar! Kata "${matched.word}" ditemukan (+10 poin).`)
      if (next.length === WORD_SEARCH_ITEMS.length) {
        setShowAchievement(true)
      }
    } else {
      setScore((s) => Math.max(0, s - 5))
      setLastFeedback('wrong')
      triggerAnswerFeedback(false)
      showToast(`"${letters}" bukan target yang dicari (−5 poin).`)
    }
  }

  const handleUseHint = () => {
    if (hintsLeft <= 0) {
      showToast('Petunjuk sudah habis!')
      return
    }
    const target =
      !activeSolved ? activeItem : WORD_SEARCH_ITEMS.find((w) => !foundIds.includes(w.id))
    if (!target) {
      showToast('Semua kata sudah ditemukan!')
      return
    }
    setActiveWordId(target.id)
    setHintsLeft((h) => h - 1)
    setHintCoord(target.coords[0] ?? null)
    showToast(`Petunjuk: Huruf awal "${target.word[0]}" disorot pada papan huruf!`)
  }

  const handleNextQuestion = () => {
    const idx = WORD_SEARCH_ITEMS.findIndex((w) => w.id === activeWordId)
    const nextUnfound =
      WORD_SEARCH_ITEMS.slice(idx + 1).find((w) => !foundIds.includes(w.id)) ??
      WORD_SEARCH_ITEMS.find((w) => !foundIds.includes(w.id)) ??
      WORD_SEARCH_ITEMS[(idx + 1) % WORD_SEARCH_ITEMS.length]!
    setActiveWordId(nextUnfound.id)
  }

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const ss = String(secondsLeft % 60).padStart(2, '0')

  return (
    <GameplayStage
      score={score}
      timerValue={`${mm}:${ss}`}
      paused={paused}
      onTogglePause={() => setPaused((p) => !p)}
      helperHint="Cari kata, temukan jawabannya!"
    >
      <div className="mx-auto grid max-w-[1592px] items-start gap-6 pt-1 lg:grid-cols-[310px_minmax(0,1fr)_408px]">
        {/* Left: Cara Main & Progres Game */}
        <div className="flex flex-col gap-6 lg:pt-7">
          <section className="relative overflow-hidden flex flex-col gap-5 rounded-[24px] border border-white/80 bg-gradient-to-b from-[#f9fbff] to-[#e7f0ff] p-6 shadow-[0_20px_44px_rgba(9,36,119,0.2)]">
            <img
              src={openBookGameSvg}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-2 -right-2 h-[72px] w-auto opacity-30"
            />
            <div className="relative z-10">
              <h2 className="font-display text-[24px] font-extrabold text-[#102678]">Cara Main</h2>

              <ol className="mt-6 space-y-5 font-display text-[14px] font-bold leading-snug text-[#102678]">
                <li className="flex items-start gap-3.5">
                  <span className="flex size-[30px] shrink-0 items-center justify-center rounded-full bg-[#246bfd] text-[13px] font-extrabold text-white">
                    1
                  </span>
                  <span>Baca pertanyaan aktif di sebelah kanan.</span>
                </li>
                <li className="flex items-start gap-3.5">
                  <span className="flex size-[30px] shrink-0 items-center justify-center rounded-full bg-[#246bfd] text-[13px] font-extrabold text-white">
                    2
                  </span>
                  <span>Cari jawabannya di dalam kumpulan huruf.</span>
                </li>
                <li className="flex items-start gap-3.5">
                  <span className="flex size-[30px] shrink-0 items-center justify-center rounded-full bg-[#246bfd] text-[13px] font-extrabold text-white">
                    3
                  </span>
                  <span>Tarik dari huruf pertama sampai huruf terakhir.</span>
                </li>
                <li className="flex items-start gap-3.5">
                  <span className="flex size-[30px] shrink-0 items-center justify-center rounded-full bg-[#246bfd] text-[13px] font-extrabold text-white">
                    4
                  </span>
                  <span>Temukan semua jawaban untuk menyelesaikan game.</span>
                </li>
              </ol>
            </div>

            <div className="relative z-10 mt-6">
              <GameHintButton
                onClick={handleUseHint}
                label="Petunjuk"
                count={hintsLeft}
                size="sm"
                className="w-full"
              />
            </div>
          </section>

          <section className="relative overflow-hidden min-h-[260px] rounded-[24px] border border-white/80 bg-gradient-to-b from-[#f9fbff] to-[#e7f0ff] p-6 pt-7 shadow-[0_20px_44px_rgba(9,36,119,0.2)]">
            <img
              src={lightGameSvg}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2 right-2 h-[74px] w-auto opacity-55"
            />
            <h3 className="relative z-10 font-display text-[23px] font-extrabold text-[#102678]">
              Progres Game
            </h3>
            <p className="relative z-10 mt-2 font-display text-[62px] font-extrabold leading-none text-[#246bfd]">
              {foundIds.length}{' '}
              <span className="text-[20px] font-bold text-[#102678]">
                / {WORD_SEARCH_ITEMS.length} terjawab
              </span>
            </p>
            <div className="relative z-10 mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#d5e2ff]">
              <div
                className="h-full rounded-full bg-[#246bfd] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="relative z-10 mt-4 font-display text-[15px] font-semibold leading-snug text-[#52658d]">
              {remainingWords > 0
                ? `Tinggal ${remainingWords} kata lagi! Tetap fokus, kamu pasti bisa.`
                : 'Semua 6 kata berhasil ditemukan! Luar biasa!'}
            </p>
          </section>
        </div>

        {/* Center: Papan Huruf */}
        <section
          className="flex flex-col justify-between rounded-[24px] bg-[#f4f7ff] p-6 shadow-[0_22px_48px_rgba(9,36,119,0.24)] select-none sm:p-7 lg:mt-7"
          onMouseLeave={() => {
            if (dragStart) {
              setDragStart(null)
              setHoverCoord(null)
            }
          }}
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="font-display text-[24px] font-extrabold text-[#102678] sm:text-[26px]">
                Cari Kata • Jaringan Komputer
              </h1>
              <span className="inline-flex h-[34px] items-center rounded-[10px] bg-[#e1eaff] px-4 font-display text-[14px] font-extrabold text-[#1647ad]">
                {WORD_SEARCH_ITEMS.length} kata
              </span>
            </div>

            <div className="mt-6 grid grid-cols-9 gap-2 sm:gap-3">
              {WORD_SEARCH_GRID.map((rowArr, r) =>
                rowArr.map((letter, c) => {
                  const key = coordKey(r, c)
                  const ownerId = foundCellSet.get(key)
                  const isActiveGreen = ownerId === 'ipv6' || (ownerId && ownerId === activeWordId)
                  const isOtherFound = Boolean(ownerId && !isActiveGreen)
                  const isSelected = selectionSet.has(key)
                  const isHint = hintCoord?.row === r && hintCoord?.col === c

                  return (
                    <button
                      key={key}
                      type="button"
                      onMouseDown={() => {
                        setDragStart({ row: r, col: c })
                        setHoverCoord({ row: r, col: c })
                      }}
                      onMouseEnter={() => {
                        if (dragStart) setHoverCoord({ row: r, col: c })
                      }}
                      onMouseUp={() => finishSelection({ row: r, col: c })}
                      className={`flex aspect-[70/66] w-full items-center justify-center rounded-[10px] font-display text-[22px] font-extrabold transition-all sm:text-[26px] ${
                        isSelected
                          ? 'bg-[#246bfd] text-white shadow-sm scale-[1.03]'
                          : isActiveGreen
                            ? 'bg-[#ddf5e8] text-[#167450]'
                            : isOtherFound
                              ? 'bg-[#e0eaff] text-[#102678]'
                              : isHint
                                ? 'bg-[#fff0b3] text-[#76581a] ring-2 ring-[#ffc53d]'
                                : 'bg-white text-[#102678] hover:bg-[#eef4ff]'
                      }`}
                    >
                      {letter}
                    </button>
                  )
                }),
              )}
            </div>
          </div>

          <p className="mt-6 font-display text-[14px] font-semibold text-[#52658d]">
            Tarik mendatar, menurun, atau diagonal. Kata bisa dibaca dua arah.
          </p>
        </section>

        {/* Right: Pertanyaan Cari Kata */}
        <GameQuestionBanner
          badgeLabel="Pertanyaan Aktif"
          showMascot={false}
          illustration="question"
          className="h-full"
          sectionClassName="h-full"
          cardClassName="flex h-full flex-col justify-between p-6 pt-10"
        >
          <div>
            <h2 className="mt-2 font-display text-[22px] font-extrabold leading-snug text-[#102678]">
              {activeItem.clue}
            </h2>

            {/* Active Word Answer Box */}
            <div className="mt-5 rounded-[16px] bg-white p-5 text-center shadow-xs">
              <p className="font-display text-[30px] font-extrabold tracking-[0.28em] text-[#102678]">
                {activeSolved
                  ? activeItem.word
                  : activeItem.word
                      .split('')
                      .map(() => '_')
                      .join('')}
              </p>

              {activeSolved ? (
                <p className="mt-3 inline-flex items-center gap-1.5 font-display text-[16px] font-extrabold text-[#167450]">
                  <Check className="size-4 stroke-[3]" />
                  <span>Jawaban benar! +10</span>
                </p>
              ) : (
                <p
                  className={`mt-3 font-display text-[14px] font-bold ${
                    lastFeedback === 'wrong' ? 'text-[#b23852]' : 'text-[#52658d]'
                  }`}
                >
                  {lastFeedback === 'wrong'
                    ? 'Belum tepat (−5). Coba tarik kata lain di papan!'
                    : `Terdiri dari ${activeItem.word.length} huruf — tarik di papan huruf!`}
                </p>
              )}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <GameSurrenderButton
                className="w-full px-4 text-[15px]"
                onClick={() => {
                  if (!foundIds.includes(activeItem.id)) {
                    setFoundIds((prev) => [...prev, activeItem.id])
                  }
                  showToast(`Menyerah! Kata "${activeItem.word}" dibuka.`)
                }}
              />
              <GameNextButton
                className="w-full px-4 text-[15px]"
                label={remainingWords === 0 ? 'Selesai' : 'Selanjutnya'}
                variant={remainingWords === 0 ? 'emerald' : 'blue'}
                onClick={() => {
                  if (remainingWords === 0) {
                    navigate('/play/result')
                  } else {
                    handleNextQuestion()
                  }
                }}
              />
            </div>

            <div className="mt-7">
              <p className="font-display text-[13px] font-extrabold tracking-wider text-[#52658d]">
                KATA DITEMUKAN
              </p>

              <div className="mt-3 grid grid-cols-2 gap-2.5">
                {WORD_SEARCH_ITEMS.map((item) => {
                  const isFound = foundIds.includes(item.id)
                  const isCurrent = item.id === activeWordId
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveWordId(item.id)}
                      className={`flex h-[36px] items-center gap-2 rounded-[10px] px-3 font-display text-[13px] font-extrabold transition-all ${
                        isFound
                          ? 'bg-[#ddf5e8] text-[#167450]'
                          : isCurrent
                            ? 'bg-white text-[#246bfd] ring-2 ring-[#246bfd]'
                            : 'bg-white/75 text-[#52658d] hover:bg-white'
                      }`}
                    >
                      {isFound ? (
                        <>
                          <Check className="size-3.5 shrink-0 stroke-[3]" />
                          <span>{item.word}</span>
                        </>
                      ) : (
                        <span>
                          ? {'•'.repeat(item.word.length)}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          <p className="mt-6 font-display text-[14px] font-semibold text-[#52658d]">
            {foundIds.length} dari {WORD_SEARCH_ITEMS.length} kata berhasil kamu temukan.
          </p>
        </GameQuestionBanner>
      </div>

      {showAchievement && (
        <AchievementUnlockedBanner
          achievement={ACHIEVEMENT_UNLOCKED_PRESETS[2]!}
          onClose={() => setShowAchievement(false)}
        />
      )}
    </GameplayStage>
  )
}
