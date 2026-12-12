import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Pencil, QrCode, Sparkles, Trash2 } from 'lucide-react'
import { TeacherLayout } from '@/components/layout/TeacherLayout'
import { ShareCodeQrModal, type ShareCodeTarget } from '@/components/shared/ShareCodeQrModal'
import {
  IconEditorClipboard,
  IconEditorSettingsGear,
  IconEditorTryGame,
  IconSetCheckMint,
  IconSetClock,
  IconSetCrossCoral,
  IconSetLock,
  IconSetShuffle,
} from '@/components/teacher/FigmaIcons'
import {
  EditorDetailPanel,
  type EditorState,
} from '@/components/teacher/quiz-editor/EditorDetailPanel'
import { ModeIcon } from '@/components/teacher/quiz-editor/ModeIcon'
import { MODE_DISPLAY_LABELS, useAppData } from '@/context/AppDataContext'
import { usePreview } from '@/context/PreviewContext'
import {
  EDITOR_SIDEBAR_LISTS,
  INITIAL_MATCHING_PAIRS,
  INITIAL_MCQ_QUESTIONS,
  INITIAL_PUZZLE_PIECES,
  INITIAL_SHORT_ANSWER,
  INITIAL_TRUE_FALSE_QUESTIONS,
  INITIAL_WORD_ORDER,
  INITIAL_WORD_SEARCH_WORDS,
  QUIZ_GAME_MODES,
  type QuizGameModeId,
  getQuizModeMeta,
  normalizeQuizModeId,
} from '@/data/mockPart4'

const BLANK_MCQ_STARTER = [
  {
    id: 1,
    promptPrefix: '',
    highlightToken: '',
    promptSuffix: '',
    plainPrompt: '',
    options: ['', '', '', ''] as [string, string, string, string],
    correctIndex: 0,
    explanation: '',
  },
]

const BLANK_TF_STARTER = [
  {
    id: 1,
    statement: '',
    answer: true,
    explanation: '',
  },
]

const BLANK_SHORT_STARTER = {
  id: 1,
  question: '',
  highlightToken: '',
  primaryAnswer: '',
  alternativeAnswer: '',
  ignoreCase: true,
  maxChars: 100,
}

const BLANK_PAIRS_STARTER = [
  { id: '1', term: '', meaning: '' },
  { id: '2', term: '', meaning: '' },
]

const BLANK_WORD_ORDER_STARTER = {
  prompt: '',
  highlightToken: '',
  answer: '',
  hint: '',
  tiles: [],
}

const BLANK_WORD_SEARCH_STARTER = [
  {
    word: '',
    question: '',
    coords: [
      [0, 0],
      [0, 1],
    ] as [number, number][],
  },
]

const BLANK_PUZZLE_STARTER = [
  {
    pieceNumber: 1,
    question: '',
    options: ['', '', '', ''] as [string, string, string, string],
    correctIndex: 0,
  },
]

export function TeacherQuizEditorPage() {
  const { mode: rawMode } = useParams<{ mode?: string }>()
  const [searchParams] = useSearchParams()
  const quizId = searchParams.get('quizId')
  const isFreshParam = searchParams.get('fresh') === '1'
  const navigate = useNavigate()
  const { showToast } = usePreview()
  const { quizzes, classes, quizQuestions, createQuiz, updateQuiz, saveQuizQuestions } = useAppData()

  const activeMode = normalizeQuizModeId(rawMode)
  const modeMeta = getQuizModeMeta(activeMode)
  const existingQuiz = quizId ? quizzes.find((q) => q.id === quizId) : undefined
  const savedForQuiz = quizId ? quizQuestions?.[quizId] : undefined
  const startBlank =
    isFreshParam ||
    (!!existingQuiz && existingQuiz.statusTone === 'draft' && existingQuiz.questionCount <= 1 && !savedForQuiz)

  const [quizTitle, setQuizTitle] = useState(existingQuiz?.title ?? 'Kuis Baru')
  const [selectedQuestionIdx, setSelectedQuestionIdx] = useState(0)

  const [timeLimitSec, setTimeLimitSec] = useState(savedForQuiz?.timeLimitSec ?? 45)
  const [correctPts, setCorrectPts] = useState(savedForQuiz?.correctPts ?? 10)
  const [wrongPts, setWrongPts] = useState(savedForQuiz?.wrongPts ?? -5)
  const [shuffleActive, setShuffleActive] = useState(savedForQuiz?.shuffleActive ?? true)
  const [puzzleGridSize, setPuzzleGridSize] = useState(savedForQuiz?.puzzleGridSize ?? '5 × 4 (20)')
  const [visibility, setVisibility] = useState<'Draf pribadi' | 'Siap terbit'>(
    existingQuiz?.statusTone === 'live' ? 'Siap terbit' : 'Draf pribadi',
  )
  const [shareTarget, setShareTarget] = useState<ShareCodeTarget | null>(null)

  const [mcqList, setMcqList] = useState(
    () => savedForQuiz?.mcqList ?? (startBlank ? BLANK_MCQ_STARTER : INITIAL_MCQ_QUESTIONS),
  )
  const [tfList, setTfList] = useState(
    () => savedForQuiz?.tfList ?? (startBlank ? BLANK_TF_STARTER : INITIAL_TRUE_FALSE_QUESTIONS),
  )
  const [shortAnswer, setShortAnswer] = useState(
    () => savedForQuiz?.shortAnswer ?? (startBlank ? BLANK_SHORT_STARTER : INITIAL_SHORT_ANSWER),
  )
  const [pairs, setPairs] = useState(
    () => savedForQuiz?.pairs ?? (startBlank ? BLANK_PAIRS_STARTER : INITIAL_MATCHING_PAIRS),
  )
  const [wordOrder, setWordOrder] = useState(
    () => savedForQuiz?.wordOrder ?? (startBlank ? BLANK_WORD_ORDER_STARTER : INITIAL_WORD_ORDER),
  )
  const [wordSearchWords, setWordSearchWords] = useState(
    () => savedForQuiz?.wordSearchWords ?? (startBlank ? BLANK_WORD_SEARCH_STARTER : INITIAL_WORD_SEARCH_WORDS),
  )
  const [puzzlePieces, setPuzzlePieces] = useState(
    () => savedForQuiz?.puzzlePieces ?? (startBlank ? BLANK_PUZZLE_STARTER : INITIAL_PUZZLE_PIECES),
  )

  useEffect(() => {
    const saved = quizId ? quizQuestions?.[quizId] : undefined
    const shouldBlank =
      isFreshParam ||
      (!!existingQuiz && existingQuiz.statusTone === 'draft' && existingQuiz.questionCount <= 1 && !saved)
    if (existingQuiz) {
      setQuizTitle(existingQuiz.title)
      setVisibility(existingQuiz.statusTone === 'live' ? 'Siap terbit' : 'Draf pribadi')
      if (existingQuiz.modeId === 'puzzle-gambar') {
        setPuzzleGridSize(
          saved?.puzzleGridSize ?? (existingQuiz.questionCount === 9 ? '3 × 3 (9)' : '5 × 4 (20)'),
        )
      }
    }
    if (saved) {
      if (saved.mcqList) setMcqList(saved.mcqList)
      if (saved.tfList) setTfList(saved.tfList)
      if (saved.shortAnswer) setShortAnswer(saved.shortAnswer)
      if (saved.pairs) setPairs(saved.pairs)
      if (saved.wordOrder) setWordOrder(saved.wordOrder)
      if (saved.wordSearchWords) setWordSearchWords(saved.wordSearchWords)
      if (saved.puzzlePieces) setPuzzlePieces(saved.puzzlePieces)
      if (typeof saved.timeLimitSec === 'number') setTimeLimitSec(saved.timeLimitSec)
      if (typeof saved.correctPts === 'number') setCorrectPts(saved.correctPts)
      if (typeof saved.wrongPts === 'number') setWrongPts(saved.wrongPts)
      if (typeof saved.shuffleActive === 'boolean') setShuffleActive(saved.shuffleActive)
    } else if (shouldBlank) {
      setMcqList(BLANK_MCQ_STARTER)
      setTfList(BLANK_TF_STARTER)
      setShortAnswer(BLANK_SHORT_STARTER)
      setPairs(BLANK_PAIRS_STARTER)
      setWordOrder(BLANK_WORD_ORDER_STARTER)
      setWordSearchWords(BLANK_WORD_SEARCH_STARTER)
      setPuzzlePieces(BLANK_PUZZLE_STARTER)
    }
    setSelectedQuestionIdx(0)
  }, [quizId, isFreshParam])

  useEffect(() => {
    setSelectedQuestionIdx(0)
  }, [activeMode])

  const sidebarItems =
    activeMode === 'pilihan-ganda'
      ? mcqList.map((q, idx) => ({
          code: String(idx + 1).padStart(2, '0'),
          title:
            q.plainPrompt?.trim() ||
            `${q.promptPrefix} ${q.highlightToken ?? ''}`.trim() ||
            `Soal ${idx + 1} (belum diisi)`,
          meta: '4 opsi • Skor +10',
        }))
      : activeMode === 'benar-salah'
        ? tfList.map((q, idx) => ({
            code: String(idx + 1).padStart(2, '0'),
            title: q.statement?.trim() || `Pernyataan ${idx + 1} (belum diisi)`,
            meta: q.answer ? 'Kunci: Benar' : 'Kunci: Salah',
          }))
        : activeMode === 'cari-kata'
          ? wordSearchWords.map((w, idx) => ({
              code: String(idx + 1).padStart(2, '0'),
              title: w.word?.trim() ? `Kata: ${w.word}` : `Kata ${idx + 1} (belum diisi)`,
              meta: w.question?.trim() || 'Isi petunjuk kata',
            }))
          : activeMode === 'puzzle-gambar'
            ? puzzlePieces.map((p) => ({
                code: String(p.pieceNumber).padStart(2, '0'),
                title: `Potongan ${String(p.pieceNumber).padStart(2, '0')}`,
                meta: p.question?.trim() || 'Tulis pertanyaan potongan',
              }))
            : EDITOR_SIDEBAR_LISTS[activeMode]
  const safeIdx = Math.min(selectedQuestionIdx, Math.max(0, sidebarItems.length - 1))

  const editorState: EditorState = {
    mcq: mcqList[safeIdx] ?? INITIAL_MCQ_QUESTIONS[0]!,
    trueFalse: tfList[safeIdx] ?? INITIAL_TRUE_FALSE_QUESTIONS[0]!,
    shortAnswer,
    pairs,
    wordOrder,
    wordSearchWord: wordSearchWords[safeIdx] ?? INITIAL_WORD_SEARCH_WORDS[0]!,
    allWordSearchLabels: wordSearchWords.map((w) => w.word),
    puzzlePiece: puzzlePieces[safeIdx] ?? INITIAL_PUZZLE_PIECES[0]!,
    puzzleGridSize,
  }

  const handleModeSwitch = (targetMode: QuizGameModeId) => {
    navigate(
      quizId
        ? `/teacher/quizzes/${targetMode}/edit?quizId=${quizId}`
        : `/teacher/quizzes/${targetMode}/edit`,
    )
  }

  const handleLoadSampleQuestions = () => {
    setMcqList(INITIAL_MCQ_QUESTIONS)
    setTfList(INITIAL_TRUE_FALSE_QUESTIONS)
    setShortAnswer(INITIAL_SHORT_ANSWER)
    setPairs(INITIAL_MATCHING_PAIRS)
    setWordOrder(INITIAL_WORD_ORDER)
    setWordSearchWords(INITIAL_WORD_SEARCH_WORDS)
    setPuzzlePieces(INITIAL_PUZZLE_PIECES)
    setSelectedQuestionIdx(0)
    showToast('Contoh soal dimuat — kamu bebas mengedit isinya.')
  }

  const handleDeleteItem = (idxToDelete: number) => {
    if (activeMode === 'pilihan-ganda' && mcqList.length > 1) {
      setMcqList((prev) => prev.filter((_, i) => i !== idxToDelete))
      setSelectedQuestionIdx((prev) => Math.max(0, prev >= idxToDelete ? prev - 1 : prev))
      showToast('Soal dihapus.')
      return
    }
    if (activeMode === 'benar-salah' && tfList.length > 1) {
      setTfList((prev) => prev.filter((_, i) => i !== idxToDelete))
      setSelectedQuestionIdx((prev) => Math.max(0, prev >= idxToDelete ? prev - 1 : prev))
      showToast('Soal dihapus.')
      return
    }
    if (activeMode === 'cari-kata' && wordSearchWords.length > 1) {
      setWordSearchWords((prev) => prev.filter((_, i) => i !== idxToDelete))
      setSelectedQuestionIdx((prev) => Math.max(0, prev >= idxToDelete ? prev - 1 : prev))
      showToast('Kata target dihapus.')
      return
    }
    if (activeMode === 'puzzle-gambar' && puzzlePieces.length > 1) {
      setPuzzlePieces((prev) =>
        prev
          .filter((_, i) => i !== idxToDelete)
          .map((p, i) => ({ ...p, pieceNumber: i + 1 })),
      )
      setSelectedQuestionIdx((prev) => Math.max(0, prev >= idxToDelete ? prev - 1 : prev))
      showToast('Potongan puzzle dihapus.')
    }
  }

  const canDeleteListItems =
    (activeMode === 'pilihan-ganda' && mcqList.length > 1) ||
    (activeMode === 'benar-salah' && tfList.length > 1) ||
    (activeMode === 'cari-kata' && wordSearchWords.length > 1) ||
    (activeMode === 'puzzle-gambar' && puzzlePieces.length > 1)

  const handleAddItem = () => {
    if (activeMode === 'pilihan-ganda') {
      const nextNo = mcqList.length + 1
      setMcqList((prev) => [
        ...prev,
        {
          id: Date.now(),
          promptPrefix: '',
          highlightToken: '',
          promptSuffix: '',
          plainPrompt: '',
          options: ['', '', '', ''],
          correctIndex: 0,
          explanation: '',
        },
      ])
      setSelectedQuestionIdx(mcqList.length)
      showToast(`Soal #${nextNo} ditambahkan — silakan ketik pertanyaannya.`)
      return
    }
    if (activeMode === 'benar-salah') {
      const nextNo = tfList.length + 1
      setTfList((prev) => [
        ...prev,
        {
          id: Date.now(),
          statement: '',
          answer: true,
          explanation: '',
        },
      ])
      setSelectedQuestionIdx(tfList.length)
      showToast(`Soal Benar/Salah #${nextNo} ditambahkan.`)
      return
    }
    if (activeMode === 'cocokkan-pasangan') {
      const nextNo = pairs.length + 1
      setPairs((prev) => [
        ...prev,
        {
          id: String(nextNo),
          term: `Istilah #${nextNo}`,
          meaning: `Penjelasan singkat pasangan #${nextNo}.`,
        },
      ])
      showToast(`Pasangan #${nextNo} ditambahkan ke daftar.`)
      return
    }
    if (activeMode === 'cari-kata') {
      const nextNo = wordSearchWords.length + 1
      setWordSearchWords((prev) => [
        ...prev,
        {
          word: `KATA${nextNo}`,
          question: `Petunjuk kata target #${nextNo}.`,
          coords: [
            [0, 0],
            [0, 1],
          ],
        },
      ])
      setSelectedQuestionIdx(wordSearchWords.length)
      showToast(`Target kata #${nextNo} ditambahkan.`)
      return
    }
    if (activeMode === 'puzzle-gambar') {
      const nextPieceNo = puzzlePieces.length + 1
      setPuzzlePieces((prev) => [
        ...prev,
        {
          pieceNumber: nextPieceNo,
          question: `[Potongan ${nextPieceNo}] Pertanyaan untuk membuka potongan gambar ini?`,
          options: ['Pilihan A', 'Pilihan B', 'Pilihan C', 'Pilihan D'],
          correctIndex: 0,
        },
      ])
      setSelectedQuestionIdx(puzzlePieces.length)
      showToast(`Potongan puzzle #${nextPieceNo} ditambahkan.`)
      return
    }
    showToast(`Item siap disunting langsung pada panel editor ${modeMeta.editorLabel}.`)
  }

  const persistQuiz = (publishNow: boolean) => {
    const cleanTitle = quizTitle.trim() || 'Quiz Game Tanpa Judul'
    const isLive = publishNow || visibility === 'Siap terbit'
    if (publishNow) {
      setVisibility('Siap terbit')
    }
    const qCount =
      activeMode === 'pilihan-ganda'
        ? mcqList.length
        : activeMode === 'benar-salah'
          ? tfList.length
          : activeMode === 'cari-kata'
            ? wordSearchWords.length
            : activeMode === 'cocokkan-pasangan'
              ? pairs.length
              : activeMode === 'puzzle-gambar'
                ? puzzlePieces.length
                : 10
    const durationMinutes = Math.max(5, Math.round((timeLimitSec * Math.max(1, qCount)) / 60))

    const payload = {
      mcqList,
      tfList,
      shortAnswer,
      pairs,
      wordOrder,
      wordSearchWords,
      puzzlePieces,
      puzzleGridSize,
      timeLimitSec,
      correctPts,
      wrongPts,
      shuffleActive,
    }

    if (existingQuiz) {
      saveQuizQuestions(existingQuiz.id, payload)
      updateQuiz(existingQuiz.id, {
        title: cleanTitle,
        modeId: activeMode,
        questionCount: qCount,
        durationMinutes,
        statusText: isLive ? 'Siap dimainkan' : 'Draf • Disimpan baru saja',
        statusTone: isLive ? 'live' : 'draft',
      })
      if (publishNow) {
        showToast(`Kuis "${cleanTitle}" selesai & siap dibagikan! Kode: ${existingQuiz.gameCode}`)
        setShareTarget({
          kind: 'quiz',
          code: existingQuiz.gameCode,
          title: cleanTitle,
          subtitle: `${MODE_DISPLAY_LABELS[activeMode]} • ${existingQuiz.className}`,
          joinPath: `/join/${existingQuiz.gameCode}`,
          simulatePath: `/join/${existingQuiz.gameCode}`,
        })
      } else {
        showToast(`Soal "${cleanTitle}" disimpan ke Kuis Saya.`)
      }
      return
    }

    const created = createQuiz({
      title: cleanTitle,
      modeId: activeMode,
      classId: classes[0]?.id ?? 'informatika-x',
      category: 'game',
      questionCount: qCount,
      durationMinutes,
    })
    saveQuizQuestions(created.id, payload)
    if (publishNow) {
      updateQuiz(created.id, {
        statusText: 'Siap dimainkan',
        statusTone: 'live',
      })
      showToast(`Kuis "${created.title}" selesai! Kode game: ${created.gameCode}`)
      navigate(`/teacher/quizzes/${activeMode}/edit?quizId=${created.id}`, { replace: true })
      setShareTarget({
        kind: 'quiz',
        code: created.gameCode,
        title: created.title,
        subtitle: `${MODE_DISPLAY_LABELS[activeMode]} • ${created.className}`,
        joinPath: `/join/${created.gameCode}`,
        simulatePath: `/join/${created.gameCode}`,
      })
      return
    }
    showToast(`Kuis "${created.title}" disimpan (${modeMeta.editorLabel})`)
    navigate(`/teacher/quizzes/${activeMode}/edit?quizId=${created.id}`, { replace: true })
  }

  const handleSaveDraft = () => persistQuiz(false)
  const handlePublishAndShare = () => persistQuiz(true)

  const previewPath = `/teacher/quizzes/${activeMode}/preview${quizId ? `?quizId=${quizId}` : ''}`
  const isModeLocked = Boolean(quizId || rawMode)
  const visibleModes = isModeLocked
    ? QUIZ_GAME_MODES.filter((m) => m.id === activeMode)
    : QUIZ_GAME_MODES

  const chevronDown = (
    <svg viewBox="0 0 12 8" className="h-[6px] w-[10px] shrink-0 text-[#8290ab]" fill="none" aria-hidden="true">
      <path d="M1.5 1.5L6 6L10.5 1.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )

  const fourthValue =
    activeMode === 'cocokkan-pasangan'
      ? `${pairs.length} pasangan`
      : activeMode === 'puzzle-gambar'
        ? puzzleGridSize
        : activeMode === 'pilihan-ganda' ||
            activeMode === 'benar-salah' ||
            activeMode === 'isian-singkat'
          ? shuffleActive
            ? 'Aktif'
            : 'Nonaktif'
          : modeMeta.fourthSettingValue

  return (
    <TeacherLayout breadcrumb="Ruang guru  /  Kuis Saya  /  Buat kuis">
      <div className="mx-auto w-full min-w-0 max-w-[1320px]">
        {/* Top Action Row */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Link
              to="/teacher/quizzes"
              className="inline-flex items-center gap-1 font-display text-[13px] font-bold text-[#2867ff] hover:underline"
            >
              <span>‹</span>
              <span>Kembali ke Kuis Saya</span>
            </Link>
            <h1 className="mt-1.5 font-display text-[28px] font-bold leading-tight text-[#24225d] sm:text-[32px]">
              Susun Soal &amp; Pengaturan
            </h1>
          </div>

          <div className="grid w-full grid-cols-2 gap-2.5 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-3">
            <button
              type="button"
              onClick={handleSaveDraft}
              className="inline-flex h-[44px] items-center justify-center gap-2 rounded-[10px] bg-[#eef2ff] px-4 font-display text-[13.5px] font-bold text-[#2867ff] transition-colors hover:bg-[#dfe7ff] sm:px-5 sm:text-[14px]"
            >
              <IconEditorClipboard className="size-[17px] shrink-0 [&_path]:stroke-[#2867ff]" />
              <span>Simpan draf</span>
            </button>
            <Link
              to={previewPath}
              className="inline-flex h-[44px] items-center justify-center gap-2 rounded-[10px] border border-[#cad8fb] bg-white px-4 font-display text-[13.5px] font-bold text-[#102678] transition-colors hover:bg-[#f4f7ff] sm:px-5 sm:text-[14px]"
            >
              <IconEditorTryGame className="size-[18px] shrink-0 text-[#2867ff]" />
              <span>Coba game</span>
            </Link>
            <button
              type="button"
              onClick={handlePublishAndShare}
              className="col-span-2 inline-flex h-[44px] items-center justify-center gap-2 rounded-[10px] bg-[#2867ff] px-5 font-display text-[14px] font-bold text-white shadow-[0_6px_16px_rgba(40,103,255,0.24)] transition-colors hover:bg-[#1e54db] sm:col-span-1"
            >
              <QrCode className="size-[18px] shrink-0" />
              <span>Selesai &amp; Bagikan Kode</span>
            </button>
          </div>
        </div>

        {/* Friendly 3-Step Flow Strip */}
        <div className="mt-4 flex flex-col gap-2 rounded-[12px] border border-[#dce7ff] bg-white p-3.5 font-display text-[12.5px] font-bold text-[#4a5d85] sm:flex-row sm:flex-wrap sm:items-center sm:px-4 sm:py-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#eef4ff] px-2.5 py-1 text-[#2867ff]">
            <span>1. Tulis &amp; Tambah Soal</span>
          </span>
          <span aria-hidden="true" className="hidden text-[#a5b8de] sm:inline">→</span>
          <span className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#f4f7ff] px-2.5 py-1 text-[#24225d]">
            <span>2. Atur Waktu &amp; Poin</span>
          </span>
          <span aria-hidden="true" className="hidden text-[#a5b8de] sm:inline">→</span>
          <span className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#e6f8f1] px-2.5 py-1 text-[#0d805b]">
            <span>3. Klik &quot;Selesai &amp; Bagikan Kode&quot; untuk Kode QR</span>
          </span>
        </div>

        {/* Quiz Identity Banner */}
        <div className="mt-5 flex flex-col gap-3 rounded-[12px] border border-[#e4dfff] bg-[#f0edff] p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-5 sm:py-4">
          <div className="flex w-full min-w-0 items-center gap-3.5 sm:flex-1">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-white shadow-[0_2px_6px_rgba(113,97,204,0.08)]">
              <IconEditorClipboard className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <label
                htmlFor="quiz-editor-title-input"
                className="flex items-center gap-1.5 font-display text-[12px] font-semibold text-[#696a8b]"
              >
                <span>Judul kuis (dapat langsung diedit)</span>
                <Pencil className="size-3 shrink-0 text-[#2867ff]" />
              </label>
              <input
                id="quiz-editor-title-input"
                type="text"
                value={quizTitle}
                onChange={(e) => setQuizTitle(e.target.value)}
                placeholder="Ketik judul kuis di sini..."
                className="mt-1 h-[40px] w-full max-w-xl rounded-[9px] border border-[#d7d0fa] bg-white px-3 font-display text-[16px] font-bold text-[#24225d] outline-none transition-colors focus:border-[#2867ff] focus:ring-2 focus:ring-[#2867ff]/20 sm:text-[18px]"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              setVisibility((prev) => (prev === 'Draf pribadi' ? 'Siap terbit' : 'Draf pribadi'))
            }
            className="inline-flex h-[32px] shrink-0 self-start items-center rounded-full border border-[#e3e6f6] bg-white px-4 font-display text-[12px] font-semibold text-[#626b8b] shadow-[0_2px_6px_rgba(36,34,93,0.04)] transition-colors hover:border-[#2867ff] hover:text-[#2867ff] sm:self-center"
          >
            {visibility === 'Draf pribadi'
              ? 'Draf • Hanya terlihat olehmu'
              : 'Siap terbit • Tampil ke kelas'}
          </button>
        </div>

        {/* Mode Game Terpilih / Switcher Bar */}
        <section className="mt-4 rounded-[12px] bg-white px-4 py-3.5 shadow-[0_4px_14px_rgba(36,34,93,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-display text-[11px] font-bold tracking-[0.06em] text-[#696a8b]">
              {isModeLocked ? 'MODE GAME TERPILIH' : 'MODE GAME'}
            </p>
            {isModeLocked && (
              <span className="font-display text-[11.5px] font-semibold text-[#2867ff]">
                Fokus menyusun soal untuk mode {modeMeta.editorLabel}
              </span>
            )}
          </div>
          <div
            className={`mt-2.5 grid gap-2.5 ${
              isModeLocked ? 'grid-cols-1 sm:max-w-[260px]' : 'grid-cols-2 sm:grid-cols-4 lg:grid-cols-7'
            }`}
          >
            {visibleModes.map((m) => {
              const selected = m.id === activeMode
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    if (!isModeLocked) handleModeSwitch(m.id)
                  }}
                  className={`flex h-[44px] items-center justify-center gap-2 rounded-[10px] border px-3 font-display text-[13px] font-bold transition-all ${
                    selected
                      ? 'border-[#2867ff] bg-[#eef2ff] text-[#2867ff]'
                      : 'border-[#e6ebf7] bg-white text-[#24225d] hover:border-[#b7ccf9] hover:bg-[#f7f9ff]'
                  } ${isModeLocked ? 'cursor-default' : ''}`}
                >
                  <ModeIcon mode={m.id} className="size-4 shrink-0" />
                  <span className="truncate">{m.shortLabel}</span>
                </button>
              )
            })}
          </div>
        </section>

        {/* 3-Column Editor Workspace */}
        <div className="mt-5 grid grid-cols-1 items-start gap-4 lg:grid-cols-[232px_minmax(0,1fr)_312px]">
          {/* Left Column: Daftar soal (internal scroll + pinned + Tambah soal) */}
          <aside className="flex min-w-0 max-h-[580px] flex-col rounded-[14px] border border-[#e4e8f1] bg-white p-4 shadow-[0_4px_14px_rgba(36,34,93,0.04)] lg:sticky lg:top-5 lg:max-h-[calc(100dvh-180px)]">
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="flex shrink-0 items-center justify-between gap-2">
                <h2 className="font-display text-[20px] font-bold text-[#24225d]">Daftar soal</h2>
                <button
                  type="button"
                  onClick={handleLoadSampleQuestions}
                  title="Isi dengan contoh soal siap pakai"
                  className="inline-flex items-center gap-1 rounded-[7px] bg-[#f2f6ff] px-2 py-1 font-display text-[11px] font-bold text-[#2867ff] hover:bg-[#e1ebff]"
                >
                  <Sparkles className="size-3" />
                  <span>Contoh</span>
                </button>
              </div>

              <div className="mt-4 min-h-0 flex-1 space-y-2.5 overflow-y-auto pr-1.5">
                {sidebarItems.map((item, idx) => {
                  const isActive = idx === safeIdx
                  return (
                    <div
                      key={`${item.code}-${idx}`}
                      className={`group relative flex items-center gap-1 rounded-[10px] border transition-colors ${
                        isActive
                          ? 'border-[#c9d8ff] bg-[#eef3ff]'
                          : 'border-[#eef0f6] bg-[#f8f9fd] hover:bg-[#f2f4ff]'
                      }`}
                    >
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute left-1.5 top-2.5 h-[41px] w-[3px] rounded-full bg-[#2867ff]"
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => setSelectedQuestionIdx(idx)}
                        className="min-w-0 flex-1 px-3 py-2.5 text-left"
                      >
                        <div className="flex items-center gap-2 pl-2">
                          <span
                            className={`font-display text-[11px] font-bold ${
                              isActive ? 'text-[#2867ff]' : 'text-[#696a8b]'
                            }`}
                          >
                            {item.code}
                          </span>
                          <span
                            className={`truncate font-display text-[13px] font-bold ${
                              isActive ? 'text-[#2867ff]' : 'text-[#24225d]'
                            }`}
                          >
                            {item.title}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate pl-7 font-display text-[11px] font-medium text-[#696a8b]">
                          {item.meta}
                        </p>
                      </button>
                      {canDeleteListItems && (
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(idx)}
                          aria-label={`Hapus soal ${item.code}`}
                          title="Hapus soal ini"
                          className="mr-1.5 hidden size-7 shrink-0 items-center justify-center rounded-md text-[#94a3b8] hover:bg-[#ffeef2] hover:text-[#e11d48] group-hover:flex"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={handleAddItem}
              className="mt-4 flex h-[44px] w-full shrink-0 items-center justify-center rounded-[10px] bg-[#eef2ff] font-display text-[13px] font-bold text-[#2867ff] transition-colors hover:bg-[#e1e8ff]"
            >
              + Tambah soal
            </button>
          </aside>

          {/* Center Column: Detail soal */}
          <section className="min-w-0 rounded-[14px] bg-white p-4 shadow-[0_4px_14px_rgba(36,34,93,0.04)] sm:p-6 lg:max-h-[calc(100dvh-180px)] lg:overflow-y-auto">
            <EditorDetailPanel
              mode={activeMode}
              activeIndex={safeIdx}
              state={editorState}
              onChangeMcq={(next) =>
                setMcqList((prev) => prev.map((q, i) => (i === safeIdx ? next : q)))
              }
              onChangeTrueFalse={(next) =>
                setTfList((prev) => prev.map((q, i) => (i === safeIdx ? next : q)))
              }
              onChangeShortAnswer={setShortAnswer}
              onChangePairs={setPairs}
              onChangeWordOrder={setWordOrder}
              onChangeWordSearchWord={(next) =>
                setWordSearchWords((prev) => prev.map((w, i) => (i === safeIdx ? next : w)))
              }
              onChangePuzzlePiece={(next) =>
                setPuzzlePieces((prev) => prev.map((p, i) => (i === safeIdx ? next : p)))
              }
              onCyclePuzzleGrid={() =>
                setPuzzleGridSize((prev) => (prev === '5 × 4 (20)' ? '4 × 4 (16)' : '5 × 4 (20)'))
              }
            />
          </section>

          {/* Right Column: Pengaturan game */}
          <aside className="min-w-0 space-y-4 rounded-[14px] border border-[#e4e8f1] bg-white p-4 shadow-[0_4px_14px_rgba(36,34,93,0.04)] lg:sticky lg:top-5 lg:max-h-[calc(100dvh-180px)] lg:overflow-y-auto">
            <div>
              <div className="flex items-center gap-2.5 border-b border-[#e9edf5] pb-3.5">
                <IconEditorSettingsGear className="size-5 shrink-0" />
                <h2 className="font-display text-[18px] font-bold text-[#24225d]">
                  Pengaturan game
                </h2>
              </div>

              <div className="mt-3.5 space-y-2.5">
                <button
                  type="button"
                  onClick={() => setTimeLimitSec((s) => (s === 45 ? 60 : s === 60 ? 30 : 45))}
                  className="flex w-full items-center justify-between rounded-[10px] bg-[#f6f8fc] px-3 py-2 text-left transition-colors hover:bg-[#edf2fc]"
                >
                  <div className="flex items-center gap-3">
                    <IconSetClock className="size-5 shrink-0" />
                    <div>
                      <p className="font-display text-[11px] font-medium text-[#69758e]">
                        Waktu per soal
                      </p>
                      <p className="font-display text-[14px] font-bold text-[#253354]">
                        {timeLimitSec} detik
                      </p>
                    </div>
                  </div>
                  {chevronDown}
                </button>

                <button
                  type="button"
                  onClick={() => setCorrectPts((p) => (p === 10 ? 20 : 10))}
                  className="flex w-full items-center justify-between rounded-[10px] bg-[#f0faf6] px-3 py-2 text-left transition-colors hover:bg-[#e3f7ef]"
                >
                  <div className="flex items-center gap-3">
                    <IconSetCheckMint className="size-5 shrink-0" />
                    <div>
                      <p className="font-display text-[11px] font-medium text-[#69758e]">
                        Jawaban benar
                      </p>
                      <p className="font-display text-[14px] font-bold text-[#138568]">
                        +{correctPts} poin
                      </p>
                    </div>
                  </div>
                  {chevronDown}
                </button>

                <button
                  type="button"
                  onClick={() => setWrongPts((p) => (p === -5 ? 0 : -5))}
                  className="flex w-full items-center justify-between rounded-[10px] bg-[#fff5f6] px-3 py-2 text-left transition-colors hover:bg-[#ffebee]"
                >
                  <div className="flex items-center gap-3">
                    <IconSetCrossCoral className="size-5 shrink-0" />
                    <div>
                      <p className="font-display text-[11px] font-medium text-[#69758e]">
                        Jawaban salah
                      </p>
                      <p className="font-display text-[14px] font-bold text-[#c84b65]">
                        {wrongPts === 0 ? '0 poin' : `−${Math.abs(wrongPts)} poin`}
                      </p>
                    </div>
                  </div>
                  {chevronDown}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (activeMode === 'puzzle-gambar') {
                      setPuzzleGridSize((prev) =>
                        prev.includes('9') ? '5 × 4 (20)' : '3 × 3 (9)',
                      )
                    } else {
                      setShuffleActive((v) => !v)
                    }
                  }}
                  className="flex w-full items-center justify-between rounded-[10px] bg-[#f6f8fc] px-3 py-2 text-left transition-colors hover:bg-[#edf2fc]"
                >
                  <div className="flex items-center gap-3">
                    <IconSetShuffle className="size-5 shrink-0" />
                    <div>
                      <p className="font-display text-[11px] font-medium text-[#69758e]">
                        {modeMeta.fourthSettingLabel}
                      </p>
                      <p className="font-display text-[14px] font-bold text-[#253354]">
                        {fourthValue}
                      </p>
                    </div>
                  </div>
                  {activeMode === 'pilihan-ganda' ||
                  activeMode === 'benar-salah' ||
                  activeMode === 'isian-singkat' ? (
                    <span
                      aria-hidden="true"
                      className={`relative inline-flex h-[20px] w-[36px] shrink-0 items-center rounded-full transition-colors ${
                        shuffleActive ? 'bg-[#18af88]' : 'bg-[#cbd5e1]'
                      }`}
                    >
                      <span
                        className={`size-[14px] rounded-full bg-white shadow transition-transform ${
                          shuffleActive ? 'translate-x-[19px]' : 'translate-x-[3px]'
                        }`}
                      />
                    </span>
                  ) : (
                    chevronDown
                  )}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setVisibility((v) => (v === 'Draf pribadi' ? 'Siap terbit' : 'Draf pribadi'))
                  }
                  className="flex w-full items-center justify-between rounded-[10px] bg-[#f6f8fc] px-3 py-2 text-left transition-colors hover:bg-[#edf2fc]"
                >
                  <div className="flex items-center gap-3">
                    <IconSetLock className="size-5 shrink-0" />
                    <div>
                      <p className="font-display text-[11px] font-medium text-[#69758e]">
                        Visibilitas
                      </p>
                      <p className="font-display text-[14px] font-bold text-[#253354]">
                        {visibility}
                      </p>
                    </div>
                  </div>
                  {chevronDown}
                </button>
              </div>
            </div>

            <div className="mt-4 rounded-[12px] bg-[#eef3ff] p-3.5">
              <div className="flex items-center gap-2">
                <IconEditorTryGame className="size-[17px] shrink-0 text-[#2867ff]" />
                <p className="font-display text-[14px] font-bold text-[#24448c]">
                  Pratinjau layar penuh
                </p>
              </div>
              <p className="mt-1 font-display text-[12px] leading-relaxed text-[#5f7193]">
                Coba tampilan game asli tanpa menerbitkan kuis.
              </p>
              <Link
                to={previewPath}
                className="mt-3 flex h-[38px] w-full items-center justify-center gap-2 rounded-[10px] bg-[#2867ff] font-display text-[13px] font-bold text-white shadow-[0_4px_12px_rgba(40,103,255,0.22)] transition-colors hover:bg-[#1e54db]"
              >
                <IconEditorTryGame className="size-[16px]" />
                <span>Buka pratinjau</span>
              </Link>
            </div>
          </aside>
        </div>

        {/* Footer Auto-save Status Row */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 pb-4 font-display text-[12px] font-medium text-[#696a8b]">
          <span>Tersimpan otomatis • Baru saja</span>
          <span>Langkah berikutnya: terbitkan kuis untuk mendapatkan Kode Game &amp; QR.</span>
        </div>
      </div>

      <ShareCodeQrModal target={shareTarget} onClose={() => setShareTarget(null)} />
    </TeacherLayout>
  )
}
