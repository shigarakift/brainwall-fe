import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { Check, Lock, X } from 'lucide-react'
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
import { GameplayStage } from '@/components/gameplay/GameplayStage'
import {
  IconPreviewCheck,
  IconPreviewHintBulb,
  IconPreviewLock,
  IconPreviewPuzzleGrid,
} from '@/components/teacher/FigmaIcons'
import { usePreview } from '@/context/PreviewContext'
import { PUZZLE_MODAL_SAMPLE_QUESTION } from '@/data/mockPart6'
import { PUZZLE_QUESTIONS_20 } from '@/data/mockPart7'

const LETTERS = ['A', 'B', 'C', 'D'] as const

export function GamePuzzleModalPage() {
  const navigate = useNavigate()
  const { showToast, triggerAnswerFeedback } = usePreview()
  const [score, setScore] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(45)
  const [paused, setPaused] = useState(false)
  const [openPieces, setOpenPieces] = useState<number[]>([2, 4, 7])
  const [modalOpen, setModalOpen] = useState(true)
  const [activePiece, setActivePiece] = useState(5)
  const [selectedOpt, setSelectedOpt] = useState<number>(1)
  const [hintsLeft, setHintsLeft] = useState(3)
  const [showHintText, setShowHintText] = useState(false)

  useEffect(() => {
    if (paused) return
    const t = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0))
    }, 1000)
    return () => window.clearInterval(t)
  }, [paused])

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const ss = String(secondsLeft % 60).padStart(2, '0')
  const remaining = 9 - openPieces.length
  const nextLockedPiece =
    Array.from({ length: 9 }, (_, i) => i + 1).find((n) => !openPieces.includes(n)) ?? 5
  const activeQuestion = PUZZLE_QUESTIONS_20[activePiece - 1] ?? PUZZLE_MODAL_SAMPLE_QUESTION

  const openModalForPiece = (pieceNum: number) => {
    setActivePiece(pieceNum)
    setSelectedOpt(pieceNum === 5 ? 1 : -1)
    setShowHintText(false)
    setModalOpen(true)
  }

  const handleUseHint = () => {
    if (hintsLeft <= 0) {
      showToast('Petunjuk sudah habis.')
      return
    }
    const locked = Array.from({ length: 9 }, (_, i) => i + 1).find(
      (n) => !openPieces.includes(n),
    )
    if (!locked) {
      showToast('Semua 9 potongan gambar sudah terbuka!')
      return
    }
    setHintsLeft((h) => h - 1)
    setOpenPieces((prev) => [...prev, locked])
    showToast(`Hint digunakan! Potongan nomor ${locked} terbuka.`)
  }

  const handleCheckAnswer = () => {
    if (selectedOpt < 0) {
      showToast('Pilih salah satu jawaban terlebih dahulu.')
      return
    }
    const ok = selectedOpt === activeQuestion.correctIndex
    triggerAnswerFeedback(ok)
    if (ok) {
      setScore((s) => s + 10)
      setOpenPieces((prev) => (prev.includes(activePiece) ? prev : [...prev, activePiece]))
      setModalOpen(false)
    } else {
      setScore((s) => Math.max(0, s - 5))
    }
  }

  return (
    <GameplayStage
      score={score}
      timerValue={`${mm}:${ss}`}
      paused={paused}
      onTogglePause={() => setPaused((p) => !p)}
      helperHint="Jawab soal, buka potongan gambar!"
    >
      <div className="mx-auto max-w-[1592px] pt-1">
        {/* Background Puzzle Board (Blurred when Modal Open) */}
        <div
          className={`grid items-start gap-6 transition-all lg:grid-cols-[316px_minmax(0,1fr)] ${
            modalOpen ? 'pointer-events-none blur-[2px] brightness-75' : ''
          }`}
        >
          {/* Left Column */}
          <div className="order-2 flex flex-col gap-3 sm:gap-5 lg:order-1">
            <section className="relative overflow-hidden rounded-[18px] border border-white/80 bg-gradient-to-b from-[#f9fbff] to-[#dfe9ff] p-4 shadow-[0_20px_44px_rgba(9,36,119,0.22)] sm:rounded-[28px] sm:p-6">
              <img
                src={openBookGameSvg}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-2 -right-2 hidden h-[66px] w-auto opacity-30 sm:block"
              />
              <h2 className="relative z-10 font-display text-[17px] font-extrabold text-[#102678] sm:text-[24px]">
                Cara Main
              </h2>
              <ol className="relative z-10 mt-3 space-y-2.5 font-display text-[13px] font-bold leading-snug text-[#102678] sm:mt-5 sm:space-y-4 sm:text-[14.5px]">
                <li className="flex items-start gap-2.5 sm:gap-3">
                  <span className="flex size-[24px] shrink-0 items-center justify-center rounded-full bg-[#246bfd] text-[12px] font-extrabold text-white sm:size-[28px] sm:text-[13px]">
                    1
                  </span>
                  <span>Pilih kotak bernomor yang masih terkunci.</span>
                </li>
                <li className="flex items-start gap-2.5 sm:gap-3">
                  <span className="flex size-[24px] shrink-0 items-center justify-center rounded-full bg-[#246bfd] text-[12px] font-extrabold text-white sm:size-[28px] sm:text-[13px]">
                    2
                  </span>
                  <span>Jawab soal pilihan ganda di modal soal.</span>
                </li>
                <li className="flex items-start gap-2.5 sm:gap-3">
                  <span className="flex size-[24px] shrink-0 items-center justify-center rounded-full bg-[#246bfd] text-[12px] font-extrabold text-white sm:size-[28px] sm:text-[13px]">
                    3
                  </span>
                  <span>Buka semua 9 potongan gambar Monas!</span>
                </li>
              </ol>

              <div className="relative z-10 mt-4 sm:mt-6">
                <GameHintButton
                  onClick={handleUseHint}
                  label="Hint"
                  count={hintsLeft}
                  className="w-full"
                />
              </div>
            </section>

            <section className="relative overflow-hidden rounded-[18px] border border-white/80 bg-gradient-to-b from-[#f9fbff] to-[#dfe9ff] p-4 shadow-[0_20px_44px_rgba(9,36,119,0.22)] sm:rounded-[28px] sm:p-6">
              <img
                src={lightGameSvg}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-2 -right-2 hidden h-[76px] w-auto opacity-50 sm:block"
              />
              <h3 className="relative z-10 font-display text-[17px] font-extrabold text-[#102678] sm:text-[22px]">
                Progres Puzzle
              </h3>
              <p className="relative z-10 mt-1.5 font-display text-[32px] font-extrabold leading-none text-[#246bfd] sm:mt-2 sm:text-[48px]">
                {openPieces.length}{' '}
                <span className="text-[14px] font-bold text-[#52658d] sm:text-[20px]">/ 9 terbuka</span>
              </p>
              <div className="relative z-10 mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#c8daff] sm:mt-4 sm:h-3">
                <div
                  className="h-full rounded-full bg-[#246bfd] transition-all duration-300"
                  style={{ width: `${(openPieces.length / 9) * 100}%` }}
                />
              </div>
              <p className="relative z-10 mt-2.5 font-display text-[13px] font-semibold leading-snug text-[#52658d] sm:mt-4 sm:text-[14px]">
                {remaining > 0
                  ? `${remaining} soal lagi untuk mengungkap gambar utuh.`
                  : 'Semua potongan terbuka! Gambar Monas lengkap.'}
              </p>
            </section>
          </div>

          {/* Right Main Board Panel */}
          <section className="order-1 rounded-[20px] border border-white/80 bg-gradient-to-b from-[#f9fbff] to-[#ebf2ff] p-3.5 shadow-[0_22px_48px_rgba(9,36,119,0.24)] sm:rounded-[28px] sm:p-7 lg:order-2">
            <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
              <div className="flex items-center gap-2 sm:gap-3">
                <IconPreviewPuzzleGrid className="size-5 text-[#102678] sm:size-7" />
                <h1 className="font-display text-[18px] font-extrabold text-[#102678] sm:text-[26px]">
                  Pilih potongan gambar
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex h-[32px] items-center rounded-full bg-[#dfe9ff] px-3 font-display text-[11.5px] font-extrabold text-[#1647ad] sm:h-[40px] sm:px-4 sm:text-[13.5px]">
                  9 potongan • 9 soal
                </span>
                <button
                  type="button"
                  onClick={() => openModalForPiece(nextLockedPiece)}
                  className="inline-flex h-[32px] items-center rounded-full bg-gradient-to-b from-[#2372ff] to-[#0853f6] px-3.5 font-display text-[11.5px] font-extrabold text-white shadow-[0_6px_16px_rgba(8,83,246,0.28)] transition-all hover:brightness-105 sm:h-[40px] sm:px-5 sm:text-[13.5px]"
                >
                  Buka Modal Soal
                </button>
              </div>
            </div>

            <div className="mt-3.5 grid gap-4 sm:mt-5 sm:gap-6 xl:grid-cols-[minmax(0,1.75fr)_minmax(340px,1fr)] xl:items-stretch">
              {/* 3x3 Image Grid matching right panel height */}
              <div className="flex flex-col justify-between">
                <div className="relative min-h-[240px] flex-1 overflow-hidden rounded-[14px] bg-[#183c86] shadow-inner sm:min-h-[450px] sm:rounded-[18px]">
                  <img
                    src={monasPuzzleImg}
                    alt="Monas Puzzle"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 grid grid-cols-3 grid-rows-3">
                    {Array.from({ length: 9 }, (_, i) => i + 1).map((num) => {
                      const isOpen = openPieces.includes(num)
                      return (
                        <button
                          key={num}
                          type="button"
                          onClick={() => {
                            if (isOpen) {
                              showToast(`Potongan nomor ${num} sudah terbuka!`)
                            } else {
                              openModalForPiece(num)
                            }
                          }}
                          className={`relative flex flex-col items-center justify-center border border-[#2c54a3]/55 transition-all ${
                            isOpen
                              ? 'cursor-default bg-transparent'
                              : 'bg-[#183c86] text-white hover:bg-[#1e4aa3]'
                          }`}
                        >
                          {isOpen ? (
                            <>
                              <span className="absolute left-1.5 top-1.5 flex size-[22px] items-center justify-center rounded-full bg-[#246bfd] font-display text-[11px] font-extrabold text-white shadow sm:left-3 sm:top-3 sm:size-8 sm:text-[14px]">
                                {num}
                              </span>
                              <span className="absolute right-1.5 top-1.5 flex size-[20px] items-center justify-center rounded-full bg-[#16825c] text-white shadow sm:right-3 sm:top-3 sm:size-8">
                                <IconPreviewCheck className="h-2.5 w-3 sm:h-3 sm:w-4" />
                              </span>
                            </>
                          ) : (
                            <>
                              <IconPreviewLock className="size-5 text-white/95 sm:size-8" />
                              <span className="mt-0.5 font-display text-[18px] font-extrabold leading-none sm:mt-1 sm:text-[28px]">
                                {num}
                              </span>
                              <span className="mt-1.5 hidden font-display text-[12px] font-semibold text-[#c9ddff] sm:inline">
                                Klik untuk soal
                              </span>
                            </>
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <p className="mt-2.5 font-display text-[12.5px] font-semibold text-[#52658d] sm:mt-4 sm:text-[14px]">
                  Klik kotak terkunci atau tombol nomor di kanan untuk membuka modal soal.
                </p>
              </div>

              {/* Right Panel: Terbuka vs Belum Terbuka + Daftar Nomor */}
              <aside className="flex flex-col justify-between rounded-[16px] border border-white/80 bg-[#e3edff] p-3.5 sm:rounded-[22px] sm:p-6 xl:h-full">
                <div>
                  <h2 className="font-display text-[16px] font-extrabold leading-tight text-[#102678] sm:text-[22px]">
                    Status Potongan &amp; Soal
                  </h2>
                  <p className="mt-1 hidden font-display text-[14px] font-semibold text-[#52658d] sm:mt-1.5 sm:block">
                    Pantau potongan yang sudah terbuka dan yang masih terkunci.
                  </p>

                  {/* Summary Terbuka vs Terkunci */}
                  <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:mt-5 sm:gap-3.5">
                    <div className="rounded-[12px] bg-[#ddf5e8] p-2.5 text-[#167450] sm:rounded-[16px] sm:p-4">
                      <div className="flex items-center gap-2 sm:gap-2.5">
                        <span className="flex size-6 items-center justify-center rounded-lg bg-[#18c97e] text-white sm:size-8">
                          <Check className="size-3.5 stroke-[3] sm:size-4" />
                        </span>
                        <span className="font-display text-[18px] font-extrabold leading-none sm:text-[24px]">
                          {openPieces.length}
                        </span>
                      </div>
                      <p className="mt-1 font-display text-[11.5px] font-bold sm:mt-2 sm:text-[13px]">Sudah terbuka</p>
                    </div>

                    <div className="rounded-[12px] bg-white p-2.5 text-[#102678] shadow-xs sm:rounded-[16px] sm:p-4">
                      <div className="flex items-center gap-2 sm:gap-2.5">
                        <span className="flex size-6 items-center justify-center rounded-lg bg-[#246bfd] text-white sm:size-8">
                          <Lock className="size-3.5 stroke-[2.6] sm:size-4" />
                        </span>
                        <span className="font-display text-[18px] font-extrabold leading-none sm:text-[24px]">
                          {remaining}
                        </span>
                      </div>
                      <p className="mt-1 font-display text-[11.5px] font-bold text-[#52658d] sm:mt-2 sm:text-[13px]">
                        Belum terbuka
                      </p>
                    </div>
                  </div>

                  {/* Interactive 1-9 Status Tiles (Desktop/Tablet only) */}
                  <p className="mt-6 hidden font-display text-[12px] font-extrabold uppercase tracking-wider text-[#52658d] sm:block">
                    Daftar Nomor Puzzle (1–9)
                  </p>
                  <div className="mt-3 hidden grid-cols-3 gap-2.5 sm:grid">
                    {Array.from({ length: 9 }, (_, i) => i + 1).map((num) => {
                      const isOpen = openPieces.includes(num)
                      return (
                        <button
                          key={num}
                          type="button"
                          onClick={() => {
                            if (!isOpen) openModalForPiece(num)
                          }}
                          className={`flex h-[46px] items-center justify-center gap-1.5 rounded-[12px] font-display text-[14px] font-extrabold transition-all ${
                            isOpen
                              ? 'bg-[#ddf5e8] text-[#167450]'
                              : 'bg-white text-[#102678] shadow-xs ring-1 ring-[#c9dcff] hover:bg-[#246bfd] hover:text-white'
                          }`}
                        >
                          {isOpen ? (
                            <Check className="size-3.5 stroke-[3]" />
                          ) : (
                            <Lock className="size-3.5" />
                          )}
                          <span>#{num}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (remaining > 0) {
                      openModalForPiece(nextLockedPiece)
                    } else {
                      navigate('/play/result')
                    }
                  }}
                  className="mt-3 flex h-[42px] w-full items-center justify-center rounded-[12px] bg-gradient-to-b from-[#2372ff] to-[#0853f6] font-display text-[13.5px] font-extrabold text-white shadow-[0_8px_18px_rgba(8,83,246,0.28)] transition-all hover:brightness-105 sm:mt-6 sm:h-[50px] sm:rounded-[14px] sm:text-[15px]"
                >
                  {remaining > 0
                    ? `Buka Soal Potongan #${nextLockedPiece}`
                    : 'Semua Terbuka • Lihat Hasil'}
                </button>
              </aside>
            </div>
          </section>
        </div>

        {/* Bottom Surrender & Next Controls */}
        {!modalOpen && (
          <>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:mt-6 sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
              <GameSurrenderButton
                className="w-full sm:w-auto"
                onClick={() => {
                  setOpenPieces([1, 2, 3, 4, 5, 6, 7, 8, 9])
                  showToast('Menyerah! Semua potongan gambar dibuka.')
                }}
              />
              <GameNextButton
                className="w-full sm:w-auto"
                label={remaining === 0 ? 'Lihat Hasil' : 'Buka Soal Berikutnya'}
                variant={remaining === 0 ? 'emerald' : 'blue'}
                onClick={() => {
                  if (remaining === 0) {
                    navigate('/play/result')
                  } else {
                    openModalForPiece(nextLockedPiece)
                  }
                }}
              />
            </div>
            <div className="hidden sm:block">
              <GameBottomDashes />
            </div>
          </>
        )}
      </div>

      {/* Centered Overlay Modal (Modal • soal potongan) */}
      {modalOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="puzzle-modal-title"
            className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-[#091846]/60 px-4 pb-8 pt-6 backdrop-blur-md sm:items-center sm:p-6"
          >
          <div className="my-auto w-full max-w-[840px]">
            <GameQuestionBanner
              badgeLabel={`SOAL ${activePiece} / 9`}
              illustration="question"
              cardClassName="p-5 pt-11 sm:p-8 sm:pt-14"
            >
              {/* Top Bar */}
              <div className="flex items-center justify-between gap-2 pl-0 sm:pl-24">
                <span className="font-display text-[15px] font-semibold text-[#52658d] sm:text-[17px]">
                  Buka potongan nomor {activePiece}
                </span>

                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Tutup modal"
                  className="flex size-[38px] shrink-0 items-center justify-center rounded-[12px] bg-[#e4edff] text-[#102678] hover:bg-[#d2e0fc] sm:size-[44px]"
                >
                  <X className="size-5" />
                </button>
              </div>

              {/* Question */}
              <h2
                id="puzzle-modal-title"
                className="mt-4 whitespace-pre-line font-display text-[26px] font-extrabold leading-tight text-[#102678] sm:text-[32px]"
              >
                {activeQuestion.question}
              </h2>
              <p className="mt-2 font-display text-[15px] font-medium text-[#52658d]">
                Pilih satu jawaban yang paling tepat.
              </p>

              {/* Options A-D */}
              <div className="mt-5 space-y-3">
                {activeQuestion.options.map((opt, idx) => {
                  const selected = selectedOpt === idx
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSelectedOpt(idx)}
                      className={`flex h-[56px] w-full items-center justify-between rounded-[14px] px-4 transition-all ${
                        selected
                          ? 'bg-[#e2ecff] ring-2 ring-[#246bfd]'
                          : 'bg-white/95 hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <span
                          className={`flex size-9 items-center justify-center rounded-[10px] font-display text-[15px] font-extrabold ${
                            selected ? 'bg-[#246bfd] text-white' : 'bg-[#eff4ff] text-[#246bfd]'
                          }`}
                        >
                          {LETTERS[idx]}
                        </span>
                        <span className="font-display text-[17px] font-bold text-[#102678]">
                          {opt}
                        </span>
                      </div>

                      <span
                        className={`flex size-5 items-center justify-center rounded-full border-2 ${
                          selected ? 'border-[#246bfd] bg-[#246bfd]' : 'border-[#d2e0f8] bg-white'
                        }`}
                      >
                        {selected && <span className="size-2 rounded-full bg-white" />}
                      </span>
                    </button>
                  )
                })}
              </div>

              {showHintText && (
                <div className="mt-4 flex items-center gap-2.5 rounded-[12px] bg-[#fff4cf] px-4 py-3 font-display text-[14px] font-bold text-[#785717]">
                  <IconPreviewHintBulb className="size-5 shrink-0" />
                  <span>Petunjuk: {activeQuestion.hintText}</span>
                </div>
              )}

              {/* Footer Actions */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#d4e0f8] pt-5">
                <div className="flex flex-wrap items-center gap-3">
                  <GameSurrenderButton
                    label="Menyerah"
                    onClick={() => {
                      setSelectedOpt(activeQuestion.correctIndex)
                      showToast(`Menyerah! Kunci jawaban: ${LETTERS[activeQuestion.correctIndex]}.`)
                    }}
                  />
                  <GameHintButton
                    label="Hint"
                    count={hintsLeft}
                    onClick={() => {
                      if (hintsLeft <= 0) return
                      setHintsLeft((h) => h - 1)
                      setShowHintText(true)
                    }}
                  />
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="h-[52px] rounded-[14px] bg-[#e4edff] px-6 font-display text-[15px] font-extrabold text-[#102678] hover:bg-[#d3e1ff]"
                  >
                    Kembali
                  </button>
                  <GameNextButton label="Selanjutnya" onClick={handleCheckAnswer} />
                </div>
              </div>
            </GameQuestionBanner>
          </div>
        </div>,
          document.body,
        )}
    </GameplayStage>
  )
}
