import monasPuzzleImg from '@/assets/quiz/monas-puzzle.png'
import type {
  McqQuestion,
  MatchingPair,
  PuzzlePieceQuestion,
  QuizGameModeId,
  ShortAnswerQuestion,
  TrueFalseQuestion,
  WordOrderData,
  WordSearchWord,
} from '@/data/mockPart4'

export interface EditorState {
  mcq: McqQuestion
  trueFalse: TrueFalseQuestion
  shortAnswer: ShortAnswerQuestion
  pairs: MatchingPair[]
  wordOrder: WordOrderData
  wordSearchWord: WordSearchWord
  allWordSearchLabels: string[]
  puzzlePiece: PuzzlePieceQuestion
  puzzleGridSize: string
}

interface EditorDetailPanelProps {
  mode: QuizGameModeId
  activeIndex: number
  state: EditorState
  onChangeMcq: (next: McqQuestion) => void
  onChangeTrueFalse: (next: TrueFalseQuestion) => void
  onChangeShortAnswer: (next: ShortAnswerQuestion) => void
  onChangePairs: (next: MatchingPair[]) => void
  onChangeWordOrder: (next: WordOrderData) => void
  onChangeWordSearchWord: (next: WordSearchWord) => void
  onChangePuzzlePiece: (next: PuzzlePieceQuestion) => void
  onCyclePuzzleGrid: () => void
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const

export function EditorDetailPanel({
  mode,
  activeIndex,
  state,
  onChangeMcq,
  onChangeTrueFalse,
  onChangeShortAnswer,
  onChangePairs,
  onChangeWordOrder,
  onChangeWordSearchWord,
  onChangePuzzlePiece,
  onCyclePuzzleGrid,
}: EditorDetailPanelProps) {
  const numCode = String(activeIndex + 1).padStart(2, '0')

  if (mode === 'pilihan-ganda') {
    const q = state.mcq
    return (
      <div className="flex h-full flex-col justify-between">
        <div>
          <h2 className="font-display text-[22px] font-bold leading-tight text-[#24225d]">
            Detail soal
          </h2>
          <p className="mt-1 font-display text-[13px] font-semibold text-[#2867ff]">
            Soal {numCode}  /  Pilihan ganda
          </p>

          <label className="mt-5 block font-display text-[14px] font-bold text-[#24225d]">
            Pertanyaan
            <textarea
              rows={2}
              value={q.plainPrompt}
              placeholder="Tulis pertanyaan pilihan ganda di sini..."
              onChange={(e) => onChangeMcq({ ...q, plainPrompt: e.target.value })}
              className="mt-2 w-full resize-none rounded-[10px] border border-[#eae7fb] bg-[#faf9ff] px-4 py-3 font-display text-[16px] font-semibold text-[#24225d] placeholder:text-[#98a6c4] outline-none focus:border-[#2867ff]"
            />
          </label>

          <p className="mt-4 font-display text-[13px] font-medium text-[#696a8b]">
            Pilihan jawaban • tandai satu kunci yang benar
          </p>

          <div className="mt-2.5 space-y-2">
            {q.options.map((opt, idx) => {
              const isCorrect = q.correctIndex === idx
              return (
                <div
                  key={OPTION_LETTERS[idx]}
                  className={`flex items-center gap-3 rounded-[8px] px-3 py-2 transition-colors ${
                    isCorrect
                      ? 'border border-[#bfead7] bg-[#e6f6ef]'
                      : 'border border-transparent bg-[#faf9ff]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onChangeMcq({ ...q, correctIndex: idx })}
                    title={`Tandai ${OPTION_LETTERS[idx]} sebagai kunci jawaban`}
                    className={`flex size-6 shrink-0 items-center justify-center rounded-md font-display text-[12px] font-bold ${
                      isCorrect
                        ? 'bg-[#167450] text-white'
                        : 'bg-[#ebe8fc] text-[#24225d] hover:bg-[#dce4ff]'
                    }`}
                  >
                    {OPTION_LETTERS[idx]}
                  </button>
                  <input
                    type="text"
                    value={opt}
                    placeholder={`Tulis opsi jawaban ${OPTION_LETTERS[idx]}...`}
                    onChange={(e) => {
                      const nextOpts = [...q.options] as [string, string, string, string]
                      nextOpts[idx] = e.target.value
                      onChangeMcq({ ...q, options: nextOpts })
                    }}
                    className="min-w-0 flex-1 bg-transparent font-display text-[14px] font-semibold text-[#24225d] placeholder:text-[#98a6c4] outline-none"
                  />
                  {isCorrect && (
                    <button
                      type="button"
                      onClick={() => onChangeMcq({ ...q, correctIndex: idx })}
                      aria-label="Kunci jawaban terpilih"
                      className="text-[#167450]"
                    >
                      <svg viewBox="0 0 18 13" className="h-[13px] w-[18px]" fill="none" aria-hidden="true">
                        <path
                          d="M1.5 6.5L6.5 11.5L16.5 1.5"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        <p className="mt-5 font-display text-[13px] font-medium text-[#696a8b]">
          Pembahasan: {q.explanation}
        </p>
      </div>
    )
  }

  if (mode === 'benar-salah') {
    const tf = state.trueFalse
    return (
      <div className="flex h-full flex-col justify-between">
        <div>
          <h2 className="font-display text-[22px] font-bold leading-tight text-[#24225d]">
            Detail soal
          </h2>
          <p className="mt-1 font-display text-[13px] font-semibold text-[#2867ff]">
            Benar atau Salah  •  10 soal
          </p>

          <label className="mt-5 block font-display text-[13px] font-medium text-[#696a8b]">
            Pernyataan
            <textarea
              rows={3}
              value={tf.statement}
              placeholder="Tulis pernyataan Benar atau Salah di sini..."
              onChange={(e) => onChangeTrueFalse({ ...tf, statement: e.target.value })}
              className="mt-2 w-full resize-none rounded-[10px] border border-[#eae7fb] bg-[#faf9ff] px-3.5 py-3 font-display text-[15px] font-semibold text-[#24225d] placeholder:text-[#98a6c4] outline-none focus:border-[#2867ff]"
            />
          </label>

          <p className="mt-5 font-display text-[14px] font-bold text-[#24225d]">Kunci jawaban</p>
          <div className="mt-2.5 grid gap-4 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => onChangeTrueFalse({ ...tf, answer: true })}
              className={`flex h-[64px] items-center justify-center gap-3 rounded-[10px] px-4 transition-all ${
                tf.answer
                  ? 'border-2 border-[#21c99b] bg-[#e6f6ef] text-[#147d66]'
                  : 'border border-[#eae7fb] bg-[#faf9ff] text-[#24225d]'
              }`}
            >
              <span className="flex size-[30px] items-center justify-center rounded-full bg-[#21c99b] text-white">
                <svg viewBox="0 0 16 12" className="h-3.5 w-4" fill="none" aria-hidden="true">
                  <path
                    d="M1.5 6L5.8 10.3L14.5 1.5"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="font-display text-[20px] font-bold">Benar</span>
            </button>

            <button
              type="button"
              onClick={() => onChangeTrueFalse({ ...tf, answer: false })}
              className={`flex h-[64px] items-center justify-center gap-3 rounded-[10px] px-4 transition-all ${
                !tf.answer
                  ? 'border-2 border-[#d94144] bg-[#f05b5e] text-white shadow-sm'
                  : 'bg-[#f05b5e] text-white hover:bg-[#e54b4f]'
              }`}
            >
              <span className="flex size-[30px] items-center justify-center rounded-full bg-[#ff6382] text-white">
                <svg viewBox="0 0 14 14" className="size-3.5" fill="none" aria-hidden="true">
                  <path
                    d="M2 2L12 12M12 2L2 12"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <span className="font-display text-[20px] font-bold">Salah</span>
            </button>
          </div>

          <label className="mt-5 block font-display text-[13px] font-medium text-[#696a8b]">
            Pembahasan
            <textarea
              rows={2}
              value={tf.explanation}
              onChange={(e) => onChangeTrueFalse({ ...tf, explanation: e.target.value })}
              className="mt-2 w-full resize-none rounded-[10px] border border-[#eae7fb] bg-[#faf9ff] px-3.5 py-3 font-display text-[14px] font-semibold text-[#24225d] outline-none focus:border-[#2867ff]"
            />
          </label>
        </div>
      </div>
    )
  }

  if (mode === 'isian-singkat') {
    const sa = state.shortAnswer
    return (
      <div className="flex h-full flex-col justify-between">
        <div>
          <h2 className="font-display text-[22px] font-bold leading-tight text-[#24225d]">
            Detail soal
          </h2>
          <p className="mt-1 font-display text-[13px] font-semibold text-[#2867ff]">
            Isian singkat  •  10 soal
          </p>

          <label className="mt-5 block font-display text-[13px] font-medium text-[#696a8b]">
            Pertanyaan
            <textarea
              rows={2}
              value={sa.question}
              placeholder="Tulis pertanyaan isian singkat di sini..."
              onChange={(e) => onChangeShortAnswer({ ...sa, question: e.target.value })}
              className="mt-2 w-full resize-none rounded-[10px] border border-[#eae7fb] bg-[#faf9ff] px-3.5 py-3 font-display text-[15px] font-semibold text-[#24225d] placeholder:text-[#98a6c4] outline-none focus:border-[#2867ff]"
            />
          </label>

          <label className="mt-5 block font-display text-[13px] font-medium text-[#696a8b]">
            Jawaban utama
            <input
              type="text"
              value={sa.primaryAnswer}
              placeholder="Contoh: Router"
              onChange={(e) => onChangeShortAnswer({ ...sa, primaryAnswer: e.target.value })}
              className="mt-2 h-[54px] w-full rounded-[10px] border border-[#eae7fb] bg-[#faf9ff] px-3.5 font-display text-[15px] font-semibold text-[#24225d] placeholder:text-[#98a6c4] outline-none focus:border-[#2867ff]"
            />
          </label>

          <label className="mt-5 block font-display text-[13px] font-medium text-[#696a8b]">
            Alternatif jawaban
            <input
              type="text"
              value={sa.alternativeAnswer}
              onChange={(e) => onChangeShortAnswer({ ...sa, alternativeAnswer: e.target.value })}
              className="mt-2 h-[54px] w-full rounded-[10px] border border-[#eae7fb] bg-[#faf9ff] px-3.5 font-display text-[15px] font-semibold text-[#24225d] outline-none focus:border-[#2867ff]"
            />
          </label>
        </div>

        <button
          type="button"
          onClick={() => onChangeShortAnswer({ ...sa, ignoreCase: !sa.ignoreCase })}
          className="mt-6 text-left font-display text-[13px] font-medium text-[#696a8b] hover:text-[#2867ff]"
        >
          Abaikan huruf besar/kecil: {sa.ignoreCase ? 'Aktif' : 'Nonaktif'}  •  Batas: {sa.maxChars} karakter
        </button>
      </div>
    )
  }

  if (mode === 'cocokkan-pasangan') {
    const pairs = state.pairs
    return (
      <div className="flex h-full flex-col justify-between">
        <div>
          <h2 className="font-display text-[22px] font-bold leading-tight text-[#24225d]">
            Detail pasangan
          </h2>
          <p className="mt-1 font-display text-[13px] font-semibold text-[#2867ff]">
            Cocokkan Pasangan  •  {pairs.length} pasangan
          </p>

          <p className="mt-5 font-display text-[15px] font-bold text-[#24225d]">
            Pasangkan istilah dan makna yang benar.
          </p>

          <div className="mt-4 grid grid-cols-[1fr_1.15fr] gap-4 px-1">
            <span className="font-display text-[11px] font-bold tracking-wider text-[#696a8b]">
              ISTILAH
            </span>
            <span className="font-display text-[11px] font-bold tracking-wider text-[#696a8b]">
              MAKNA
            </span>
          </div>

          <div className="mt-2.5 space-y-3">
            {pairs.map((pair, idx) => (
              <div
                key={pair.id}
                className="grid grid-cols-[minmax(0,0.85fr)_auto_minmax(0,1.25fr)] items-center gap-3 rounded-[10px] bg-[#faf9ff] px-3.5 py-3.5"
              >
                <input
                  type="text"
                  value={pair.term}
                  onChange={(e) => {
                    const next = pairs.map((item, i) =>
                      i === idx ? { ...item, term: e.target.value } : item,
                    )
                    onChangePairs(next)
                  }}
                  className="min-w-0 bg-transparent font-display text-[15px] font-bold text-[#24225d] outline-none"
                />
                <div className="flex items-center gap-2">
                  <span className="size-3.5 rounded-full bg-[#a9c4fa]" />
                  <span className="h-[2px] w-14 bg-[#d9e5fd]" />
                  <span className="size-3.5 rounded-full bg-[#a9c4fa]" />
                </div>
                <input
                  type="text"
                  value={pair.meaning.replace(/\n/g, ' ')}
                  onChange={(e) => {
                    const next = pairs.map((item, i) =>
                      i === idx ? { ...item, meaning: e.target.value } : item,
                    )
                    onChangePairs(next)
                  }}
                  className="min-w-0 bg-transparent font-display text-[14px] font-semibold text-[#24225d] outline-none"
                />
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              onChangePairs([
                ...pairs,
                {
                  id: String(pairs.length + 1),
                  term: `Istilah ${pairs.length + 1}`,
                  meaning: 'Makna istilah baru',
                },
              ])
            }
            className="mt-4 font-display text-[14px] font-bold text-[#2867ff] hover:underline"
          >
            + Tambah pasangan
          </button>
        </div>

        <p className="mt-6 font-display text-[13px] font-medium text-[#696a8b]">
          Urutan kolom jawaban diacak saat game dimulai.
        </p>
      </div>
    )
  }

  if (mode === 'susun-kata') {
    const wo = state.wordOrder
    return (
      <div className="flex h-full flex-col justify-between">
        <div>
          <h2 className="font-display text-[22px] font-bold leading-tight text-[#24225d]">
            Detail soal
          </h2>
          <p className="mt-1 font-display text-[13px] font-semibold text-[#2867ff]">
            Susun Kata  •  10 soal
          </p>

          <label className="mt-5 block font-display text-[13px] font-medium text-[#696a8b]">
            Pertanyaan / petunjuk
            <input
              type="text"
              value={wo.prompt}
              onChange={(e) => onChangeWordOrder({ ...wo, prompt: e.target.value })}
              className="mt-2 h-[54px] w-full rounded-[10px] border border-[#eae7fb] bg-[#faf9ff] px-3.5 font-display text-[15px] font-semibold text-[#24225d] outline-none focus:border-[#2867ff]"
            />
          </label>

          <label className="mt-5 block font-display text-[13px] font-medium text-[#696a8b]">
            Kata atau frasa jawaban
            <input
              type="text"
              value={wo.answer}
              onChange={(e) => onChangeWordOrder({ ...wo, answer: e.target.value.toUpperCase() })}
              className="mt-2 h-[54px] w-full rounded-[10px] border border-[#eae7fb] bg-[#faf9ff] px-3.5 font-display text-[15px] font-bold tracking-wide text-[#24225d] outline-none focus:border-[#2867ff]"
            />
          </label>

          <label className="mt-5 block font-display text-[13px] font-medium text-[#696a8b]">
            Petunjuk tambahan
            <input
              type="text"
              value={wo.hint}
              onChange={(e) => onChangeWordOrder({ ...wo, hint: e.target.value })}
              className="mt-2 h-[54px] w-full rounded-[10px] border border-[#eae7fb] bg-[#faf9ff] px-3.5 font-display text-[15px] font-semibold text-[#24225d] outline-none focus:border-[#2867ff]"
            />
          </label>

          <p className="mt-5 font-display text-[13px] font-medium text-[#696a8b]">
            Huruf diacak otomatis • Spasi tetap ditampilkan
          </p>
        </div>

        <div className="mt-4 flex h-[44px] items-center rounded-[10px] bg-[#eef2ff] px-3.5">
          <p className="font-display text-[13px] font-semibold text-[#2867ff]">
            3 petunjuk  •  Input huruf + keyboard  •  Reset aktif
          </p>
        </div>
      </div>
    )
  }

  if (mode === 'cari-kata') {
    const ws = state.wordSearchWord
    return (
      <div className="flex h-full flex-col justify-between">
        <div>
          <h2 className="font-display text-[22px] font-bold leading-tight text-[#24225d]">
            Detail kata
          </h2>
          <p className="mt-1 font-display text-[13px] font-semibold text-[#2867ff]">
            Cari Kata  •  {state.allWordSearchLabels.length} kata
          </p>

          <label className="mt-5 block font-display text-[13px] font-medium text-[#696a8b]">
            Pertanyaan aktif
            <textarea
              rows={2}
              value={ws.question}
              onChange={(e) => onChangeWordSearchWord({ ...ws, question: e.target.value })}
              className="mt-2 w-full resize-none rounded-[10px] border border-[#eae7fb] bg-[#faf9ff] px-3.5 py-3 font-display text-[15px] font-semibold text-[#24225d] outline-none focus:border-[#2867ff]"
            />
          </label>

          <label className="mt-5 block font-display text-[13px] font-medium text-[#696a8b]">
            Kata yang dicari
            <input
              type="text"
              value={ws.word}
              onChange={(e) =>
                onChangeWordSearchWord({ ...ws, word: e.target.value.toUpperCase() })
              }
              className="mt-2 h-[54px] w-full rounded-[10px] border border-[#eae7fb] bg-[#faf9ff] px-3.5 font-display text-[15px] font-bold tracking-wider text-[#24225d] outline-none focus:border-[#2867ff]"
            />
          </label>

          <p className="mt-6 font-display text-[13px] font-medium text-[#696a8b]">
            Daftar kata: {state.allWordSearchLabels.join(', ')}
          </p>
        </div>

        <div className="mt-5">
          <p className="font-display text-[13px] font-medium text-[#696a8b]">
            Papan & arah pencarian
          </p>
          <div className="mt-2 flex h-[60px] items-center rounded-[10px] bg-[#faf9ff] px-3.5">
            <span className="font-display text-[15px] font-semibold text-[#24225d]">
              9 × 8 huruf  •  Mendatar, menurun, diagonal
            </span>
          </div>
        </div>
      </div>
    )
  }

  // Puzzle gambar
  const pz = state.puzzlePiece
  return (
    <div className="flex h-full flex-col justify-between">
      <div>
        <h2 className="font-display text-[22px] font-bold leading-tight text-[#24225d]">
          Detail soal
        </h2>
        <p className="mt-1 font-display text-[13px] font-semibold text-[#2867ff]">
          Puzzle gambar  •  20 soal
        </p>

        <label className="mt-5 block font-display text-[13px] font-medium text-[#696a8b]">
          Pertanyaan untuk potongan {numCode}
          <textarea
            rows={2}
            value={pz.question}
            onChange={(e) => onChangePuzzlePiece({ ...pz, question: e.target.value })}
            className="mt-2 w-full resize-none rounded-[10px] border border-[#eae7fb] bg-[#faf9ff] px-3.5 py-2.5 font-display text-[15px] font-semibold leading-snug text-[#24225d] outline-none focus:border-[#2867ff]"
          />
        </label>

        <div className="mt-5">
          <span className="block font-display text-[13px] font-medium text-[#696a8b]">
            Kunci jawaban pilihan ganda
          </span>
          <div className="mt-2 flex h-[54px] items-center justify-between rounded-[10px] bg-[#faf9ff] px-3.5">
            <select
              value={pz.correctIndex}
              onChange={(e) =>
                onChangePuzzlePiece({ ...pz, correctIndex: Number(e.target.value) })
              }
              className="w-full bg-transparent font-display text-[15px] font-semibold text-[#24225d] outline-none"
            >
              {pz.options.map((opt, idx) => (
                <option key={OPTION_LETTERS[idx]} value={idx}>
                  {OPTION_LETTERS[idx]}  •  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
          <div className="relative h-[116px] w-full max-w-[200px] shrink-0 overflow-hidden rounded-[10px] border border-[#d9e5fd] sm:w-[142px]">
            <img
              src={monasPuzzleImg}
              alt="Gambar rahasia Monas untuk puzzle"
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <p className="font-display text-[16px] font-bold text-[#24225d]">Gambar rahasia</p>
            <p className="mt-1 font-display text-[13px] leading-snug text-[#696a8b]">
              {state.puzzleGridSize === '5 × 4 (20)'
                ? '20 potongan • 5 kolom × 4 baris'
                : '16 potongan • 4 kolom × 4 baris'}
              <br />1 soal untuk setiap potongan.
            </p>
            <button
              type="button"
              onClick={onCyclePuzzleGrid}
              className="mt-2.5 font-display text-[14px] font-bold text-[#2867ff] hover:underline"
            >
              Ganti gambar
            </button>
          </div>
        </div>
      </div>

      <p className="mt-5 font-display text-[13px] leading-relaxed text-[#696a8b]">
        {pz.options.map((opt, i) => `${OPTION_LETTERS[i]}  ${opt}`).join('   •   ')}
      </p>
    </div>
  )
}
