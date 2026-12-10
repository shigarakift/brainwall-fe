export type QuizGameModeId =
  | 'pilihan-ganda'
  | 'benar-salah'
  | 'isian-singkat'
  | 'cocokkan-pasangan'
  | 'susun-kata'
  | 'cari-kata'
  | 'puzzle-gambar'

export interface QuizModeDefinition {
  id: QuizGameModeId
  shortLabel: string
  editorLabel: string
  previewTitle: string
  helperHint: string
  questionCountLabel: string
  defaultTimeSec: number
  fourthSettingLabel: string
  fourthSettingValue: string
}

export const QUIZ_GAME_MODES: QuizModeDefinition[] = [
  {
    id: 'pilihan-ganda',
    shortLabel: 'Pilihan Ganda',
    editorLabel: 'Pilihan ganda',
    previewTitle: 'Pilihan ganda',
    helperHint: 'Pilih jawaban, asah logika!',
    questionCountLabel: '10 soal',
    defaultTimeSec: 45,
    fourthSettingLabel: 'Acak jawaban',
    fourthSettingValue: 'Aktif',
  },
  {
    id: 'benar-salah',
    shortLabel: 'Benar/Salah',
    editorLabel: 'Benar atau Salah',
    previewTitle: 'Benar atau Salah',
    helperHint: 'Baca, pikirkan, tentukan!',
    questionCountLabel: '10 soal',
    defaultTimeSec: 45,
    fourthSettingLabel: 'Acak jawaban',
    fourthSettingValue: 'Aktif',
  },
  {
    id: 'isian-singkat',
    shortLabel: 'Isian singkat',
    editorLabel: 'Isian singkat',
    previewTitle: 'Isian singkat',
    helperHint: 'Tulis jawaban, asah ingatan!',
    questionCountLabel: '10 soal',
    defaultTimeSec: 45,
    fourthSettingLabel: 'Acak jawaban',
    fourthSettingValue: 'Aktif',
  },
  {
    id: 'cocokkan-pasangan',
    shortLabel: 'Pasangan',
    editorLabel: 'Cocokkan Pasangan',
    previewTitle: 'Cocokkan Pasangan',
    helperHint: 'Hubungkan istilah dan maknanya',
    questionCountLabel: '3 pasangan',
    defaultTimeSec: 45,
    fourthSettingLabel: 'Jumlah potongan',
    fourthSettingValue: '3 pasangan',
  },
  {
    id: 'susun-kata',
    shortLabel: 'Susun kata',
    editorLabel: 'Susun Kata',
    previewTitle: 'Susun Kata',
    helperHint: 'Susun kata, asah logika!',
    questionCountLabel: '10 soal',
    defaultTimeSec: 45,
    fourthSettingLabel: 'Jumlah potongan',
    fourthSettingValue: '20 huruf acak',
  },
  {
    id: 'cari-kata',
    shortLabel: 'Cari kata',
    editorLabel: 'Cari Kata',
    previewTitle: 'Cari Kata',
    helperHint: 'Cari kata, temukan jawabannya!',
    questionCountLabel: '6 kata',
    defaultTimeSec: 45,
    fourthSettingLabel: 'Jumlah potongan',
    fourthSettingValue: '6 kata',
  },
  {
    id: 'puzzle-gambar',
    shortLabel: 'Puzzle gambar',
    editorLabel: 'Puzzle gambar',
    previewTitle: 'Puzzle gambar',
    helperHint: 'Jawab soal, buka potongan gambar!',
    questionCountLabel: '20 soal',
    defaultTimeSec: 45,
    fourthSettingLabel: 'Jumlah potongan',
    fourthSettingValue: '5 × 4 (20)',
  },
]

export function getQuizModeMeta(id: QuizGameModeId): QuizModeDefinition {
  const map: Record<QuizGameModeId, QuizModeDefinition> = {
    'pilihan-ganda': QUIZ_GAME_MODES[0]!,
    'benar-salah': QUIZ_GAME_MODES[1]!,
    'isian-singkat': QUIZ_GAME_MODES[2]!,
    'cocokkan-pasangan': QUIZ_GAME_MODES[3]!,
    'susun-kata': QUIZ_GAME_MODES[4]!,
    'cari-kata': QUIZ_GAME_MODES[5]!,
    'puzzle-gambar': QUIZ_GAME_MODES[6]!,
  }
  return map[id]
}

export function normalizeQuizModeId(raw?: string): QuizGameModeId {
  const found = QUIZ_GAME_MODES.find((m) => m.id === raw)
  return found ? found.id : 'pilihan-ganda'
}

export interface EditorSidebarItem {
  code: string
  title: string
  meta: string
}

export const EDITOR_SIDEBAR_LISTS: Record<QuizGameModeId, EditorSidebarItem[]> = {
  'pilihan-ganda': [
    { code: '01', title: 'Kepanjangan MCP', meta: 'Pilihan ganda' },
    { code: '02', title: 'IPv6 alamat 128 bit', meta: 'Benar atau Salah' },
    { code: '03', title: 'Perangkat penghubung jar...', meta: 'Isian singkat' },
    { code: '04', title: 'Browser • Server • Wi-Fi', meta: '3 pasangan' },
  ],
  'benar-salah': [
    { code: '01', title: 'Alamat IPv6', meta: 'Benar atau Salah' },
    { code: '02', title: 'Fungsi browser', meta: 'Benar atau Salah' },
    { code: '03', title: 'Jaringan nirkabel', meta: 'Benar atau Salah' },
    { code: '04', title: 'Perangkat server', meta: 'Benar atau Salah' },
  ],
  'isian-singkat': [
    { code: '01', title: 'Kepanjangan MCP', meta: 'Multi Control Protocol' },
    { code: '02', title: 'Protokol halaman web', meta: 'HTTP / HTTPS' },
    { code: '03', title: 'Alamat unik perangkat', meta: 'IP Address' },
    { code: '04', title: 'Akses jaringan nirkabel', meta: 'Wi-Fi' },
  ],
  'cocokkan-pasangan': [
    { code: '01', title: 'Browser • Server • Wi-Fi', meta: '3 pasangan aktif' },
    { code: '02', title: 'Protokol & Port', meta: '3 pasangan cadangan' },
  ],
  'susun-kata': [
    { code: '01', title: 'Kepanjangan MCP', meta: 'Multi Control Protocol' },
    { code: '02', title: 'Protokol keamanan web', meta: 'HTTPS SECURE' },
    { code: '03', title: 'Pembagi alamat otomatis', meta: 'DHCP SERVER' },
    { code: '04', title: 'Nama domain ke IP', meta: 'DOMAIN SYSTEM' },
  ],
  'cari-kata': [
    { code: '01', title: 'SERVER', meta: 'Penyedia layanan' },
    { code: '02', title: 'ROUTER', meta: 'Penghubung jaringan' },
    { code: '03', title: 'IPV6', meta: 'Alamat 128 bit' },
    { code: '04', title: 'BROWSER', meta: 'Pembuka web' },
  ],
  'puzzle-gambar': [
    { code: '01', title: 'Potongan 01 • Kepanjangan MCP', meta: 'Kunci: A' },
    { code: '02', title: 'Potongan 02 • Fungsi Router', meta: 'Kunci: B' },
    { code: '03', title: 'Potongan 03 • Alamat IPv4', meta: 'Kunci: C' },
    { code: '04', title: 'Potongan 04 • Pengertian DNS', meta: 'Kunci: A' },
  ],
}

export interface McqQuestion {
  id: number
  promptPrefix: string
  highlightToken?: string
  promptSuffix: string
  plainPrompt: string
  options: [string, string, string, string]
  correctIndex: number
  explanation: string
}

export const INITIAL_MCQ_QUESTIONS: McqQuestion[] = [
  {
    id: 1,
    promptPrefix: 'Apa kepanjangan dari',
    highlightToken: 'MCP',
    promptSuffix: '?',
    plainPrompt: 'Apa kepanjangan dari MCP?',
    options: [
      'Multi Control Protocol',
      'Main Control Panel',
      'Management Control Protocol',
      'Master Control Program',
    ],
    correctIndex: 0,
    explanation: 'MCP adalah singkatan Multi Control Protocol.',
  },
  {
    id: 2,
    promptPrefix: 'Perangkat yang mengatur rute paket data antar jaringan adalah',
    highlightToken: 'Router',
    promptSuffix: '?',
    plainPrompt: 'Fungsi utama Router dalam jaringan komputer adalah?',
    options: [
      'Menghubungkan dan meneruskan paket antar jaringan',
      'Menyimpan file sistem operasi sementara',
      'Mencetak dokumen secara nirkabel saja',
      'Mengubah sinyal suara menjadi video',
    ],
    correctIndex: 0,
    explanation: 'Router meneruskan paket data berdasarkan tabel routing antar jaringan.',
  },
  {
    id: 3,
    promptPrefix: 'Protokol yang menerjemahkan nama domain menjadi alamat IP adalah',
    highlightToken: 'DNS',
    promptSuffix: '.',
    plainPrompt: 'Protokol penerjemah domain ke IP disebut DNS.',
    options: [
      'Domain Name System',
      'Data Network Service',
      'Dynamic Node Server',
      'Digital Naming Standard',
    ],
    correctIndex: 0,
    explanation: 'DNS (Domain Name System) memetakan domain ke alamat IP.',
  },
  {
    id: 4,
    promptPrefix: 'Apa kepanjangan dari',
    highlightToken: 'MCP',
    promptSuffix: '?',
    plainPrompt: 'Apa kepanjangan dari MCP?',
    options: [
      'Multi Control Protocol',
      'Main Control Panel',
      'Management Control Protocol',
      'Master Control Program',
    ],
    correctIndex: 0,
    explanation: 'MCP adalah singkatan Multi Control Protocol.',
  },
]

export interface TrueFalseQuestion {
  id: number
  statement: string
  answer: boolean
  explanation: string
}

export const INITIAL_TRUE_FALSE_QUESTIONS: TrueFalseQuestion[] = [
  {
    id: 1,
    statement: 'IPv6 menggunakan\nalamat sepanjang 128 bit.',
    answer: true,
    explanation: 'IPv6 memiliki panjang alamat 128 bit.',
  },
  {
    id: 2,
    statement: 'HTTP bekerja pada port standar 80\ntanpa enkripsi TLS.',
    answer: true,
    explanation: 'HTTP menggunakan port 80 sedangkan HTTPS memakai port 443.',
  },
  {
    id: 3,
    statement: 'Switch hanya meneruskan paket\nberdasarkan alamat IP publik.',
    answer: false,
    explanation: 'Switch Layer 2 meneruskan frame berdasarkan alamat MAC.',
  },
  {
    id: 4,
    statement: 'IPv6 menggunakan\nalamat sepanjang 128 bit.',
    answer: true,
    explanation: 'IPv6 memiliki panjang alamat 128 bit.',
  },
]

export interface ShortAnswerQuestion {
  id: number
  question: string
  highlightToken?: string
  primaryAnswer: string
  alternativeAnswer: string
  ignoreCase: boolean
  maxChars: number
}

export const INITIAL_SHORT_ANSWER: ShortAnswerQuestion = {
  id: 1,
  question: 'Apa kepanjangan dari MCP?',
  highlightToken: 'MCP',
  primaryAnswer: 'Multi Control Protocol',
  alternativeAnswer: 'multi control protocol',
  ignoreCase: true,
  maxChars: 100,
}

export interface PlayableShortAnswerItem {
  id: number
  prompt: string
  highlightToken?: string
  suffix?: string
  acceptableAnswers: string[]
  displayAnswer: string
}

export const SHORT_ANSWER_QUESTIONS_10: PlayableShortAnswerItem[] = [
  {
    id: 1,
    prompt: 'Apa kepanjangan dari',
    highlightToken: 'MCP',
    suffix: '?',
    acceptableAnswers: ['multi control protocol'],
    displayAnswer: 'Multi Control Protocol',
  },
  {
    id: 2,
    prompt: 'Port standar protokol',
    highlightToken: 'HTTPS',
    suffix: 'terenkripsi adalah angka?',
    acceptableAnswers: ['443', 'port 443'],
    displayAnswer: '443',
  },
  {
    id: 3,
    prompt: 'Sistem penerjemah nama domain menjadi alamat IP disebut',
    highlightToken: 'Singkatan',
    suffix: '?',
    acceptableAnswers: ['dns', 'domain name system'],
    displayAnswer: 'DNS',
  },
  {
    id: 4,
    prompt: 'Panjang alamat IPv6 dalam satuan bit adalah',
    highlightToken: 'IPv6',
    suffix: 'bit?',
    acceptableAnswers: ['128', '128 bit'],
    displayAnswer: '128',
  },
  {
    id: 5,
    prompt: 'Perangkat keras yang menentukan rute paket data antar jaringan adalah',
    highlightToken: 'Layer 3',
    suffix: '?',
    acceptableAnswers: ['router'],
    displayAnswer: 'Router',
  },
  {
    id: 6,
    prompt: 'Layanan pemberi alamat IP secara otomatis ke perangkat klien adalah',
    highlightToken: 'IP Otomatis',
    suffix: '?',
    acceptableAnswers: ['dhcp', 'dynamic host configuration protocol'],
    displayAnswer: 'DHCP',
  },
  {
    id: 7,
    prompt: 'Teknologi jaringan lokal tanpa kabel lebih dikenal dengan nama',
    highlightToken: 'Nirkabel',
    suffix: '?',
    acceptableAnswers: ['wifi', 'wi-fi', 'wi fi'],
    displayAnswer: 'Wi-Fi',
  },
  {
    id: 8,
    prompt: 'Aplikasi di perangkat pengguna untuk membuka halaman web adalah',
    highlightToken: 'Web',
    suffix: '?',
    acceptableAnswers: ['browser', 'web browser', 'peramban'],
    displayAnswer: 'Browser',
  },
  {
    id: 9,
    prompt: 'Di kota mana Monumen Nasional (Monas) berada',
    highlightToken: 'Monas',
    suffix: '?',
    acceptableAnswers: ['jakarta', 'dki jakarta', 'jakarta pusat'],
    displayAnswer: 'Jakarta',
  },
  {
    id: 10,
    prompt: 'Sumber energi terbarukan yang memanfaatkan sinar matahari adalah panel',
    highlightToken: 'Energi',
    suffix: '?',
    acceptableAnswers: ['surya', 'panel surya', 'matahari'],
    displayAnswer: 'Surya',
  },
]

export interface MatchingPair {
  id: string
  term: string
  meaning: string
}

export const INITIAL_MATCHING_PAIRS: MatchingPair[] = [
  { id: '1', term: 'Browser', meaning: 'Aplikasi untuk membuka\nhalaman web.' },
  { id: '2', term: 'Server', meaning: 'Perangkat yang menyediakan\nlayanan jaringan.' },
  { id: '3', term: 'Wi-Fi', meaning: 'Akses jaringan tanpa kabel.' },
]

export const MATCHING_RIGHT_ORDER_IDS = ['2', '3', '1'] // A: Server def, B: Wi-Fi def, C: Browser def

export interface MatchingRound {
  id: string
  topic: string
  pairs: MatchingPair[]
  rightOrderIds: string[]
}

export const MATCHING_ROUNDS: MatchingRound[] = [
  {
    id: 'round-1',
    topic: 'Jaringan Dasar',
    pairs: INITIAL_MATCHING_PAIRS,
    rightOrderIds: ['2', '3', '1'],
  },
  {
    id: 'round-2',
    topic: 'Protokol & Layanan Web',
    pairs: [
      { id: '1', term: 'DNS', meaning: 'Menerjemahkan nama domain\nmenjadi alamat IP.' },
      { id: '2', term: 'HTTPS', meaning: 'Protokol web terenkripsi\npada port standar 443.' },
      { id: '3', term: 'Router', meaning: 'Mengatur rute paket data\nantar dua jaringan berbeda.' },
    ],
    rightOrderIds: ['3', '1', '2'],
  },
  {
    id: 'round-3',
    topic: 'Energi Terbarukan',
    pairs: [
      { id: '1', term: 'Panel Surya', meaning: 'Mengubah energi cahaya matahari\nmenjadi energi listrik.' },
      { id: '2', term: 'Turbin Angin', meaning: 'Memanfaatkan gerak udara\nuntuk memutar generator.' },
      { id: '3', term: 'Biomassa', meaning: 'Sumber energi terbarukan dari\nbahan organik dan tumbuhan.' },
    ],
    rightOrderIds: ['2', '3', '1'],
  },
]

export interface WordOrderData {
  prompt: string
  highlightToken: string
  answer: string
  hint: string
  tiles: string[]
}

const DECOY_LETTERS = 'AEIOURSTLNCDMPBKGY'

export function generateWordOrderTiles(answer: string, totalTiles = 20): string[] {
  const letters = answer.replace(/[^A-Za-z0-9]/g, '').toUpperCase().split('')
  const pool = [...letters]
  let idx = 0
  while (pool.length < totalTiles) {
    pool.push(DECOY_LETTERS[idx % DECOY_LETTERS.length]!)
    idx += 1
  }
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const tmp = pool[i]!
    pool[i] = pool[j]!
    pool[j] = tmp
  }
  return pool
}

export const INITIAL_WORD_ORDER: WordOrderData = {
  prompt: 'Apa kepanjangan dari MCP?',
  highlightToken: 'MCP',
  answer: 'MULTI CONTROL PROTOCOL',
  hint: 'Protokol untuk mengendalikan banyak perangkat.',
  tiles: [
    'O', 'T', 'U', 'L', 'C', 'R', 'M', 'O', 'P', 'I',
    'L', 'N', 'O', 'T', 'R', 'C', 'O', 'L', 'I', 'T',
  ],
}

export const WORD_ORDER_QUESTIONS_10: WordOrderData[] = [
  {
    prompt: 'Apa kepanjangan dari',
    highlightToken: 'MCP',
    answer: 'MULTI CONTROL PROTOCOL',
    hint: 'Protokol untuk mengendalikan banyak perangkat secara bersamaan.',
    tiles: [],
  },
  {
    prompt: 'Apa kepanjangan dari sistem',
    highlightToken: 'DNS',
    answer: 'DOMAIN NAME SYSTEM',
    hint: 'Buku telepon internet yang mengubah nama domain menjadi alamat IP.',
    tiles: [],
  },
  {
    prompt: 'Apa kepanjangan dari jaringan',
    highlightToken: 'LAN',
    answer: 'LOCAL AREA NETWORK',
    hint: 'Jaringan komputer untuk area lokal seperti sekolah atau laboratorium.',
    tiles: [],
  },
  {
    prompt: 'Perangkat pengatur rute paket data pada',
    highlightToken: 'Layer 3',
    answer: 'ROUTER',
    hint: 'Bekerja meneruskan paket data menuju alamat jaringan tujuan.',
    tiles: [],
  },
  {
    prompt: 'Apa kepanjangan dari jaringan area luas',
    highlightToken: 'WAN',
    answer: 'WIDE AREA NETWORK',
    hint: 'Menghubungkan jaringan antarkota hingga antarnegara.',
    tiles: [],
  },
  {
    prompt: 'Aplikasi di perangkat untuk membuka halaman',
    highlightToken: 'Web',
    answer: 'BROWSER',
    hint: 'Contohnya Chrome, Firefox, atau Safari.',
    tiles: [],
  },
  {
    prompt: 'Apa kepanjangan dari memori sementara',
    highlightToken: 'RAM',
    answer: 'RANDOM ACCESS MEMORY',
    hint: 'Menyimpan data aplikasi sementara saat komputer berjalan.',
    tiles: [],
  },
  {
    prompt: 'Sistem penyaring lalu lintas keamanan',
    highlightToken: 'Jaringan',
    answer: 'FIREWALL',
    hint: 'Membatasi akses keluar-masuk jaringan yang tidak diizinkan.',
    tiles: [],
  },
  {
    prompt: 'Alat pengubah cahaya matahari menjadi listrik',
    highlightToken: 'Energi Surya',
    answer: 'PANEL SURYA',
    hint: 'Sumber energi bersih terbarukan yang sering dipasang di atap.',
    tiles: [],
  },
  {
    prompt: 'Proses tumbuhan hijau membuat makanan dengan cahaya',
    highlightToken: 'Biologi',
    answer: 'FOTOSINTESIS',
    hint: 'Berlangsung di daun dengan bantuan klorofil dan sinar matahari.',
    tiles: [],
  },
]

export interface WordSearchWord {
  word: string
  question: string
  coords: Array<[number, number]> // [rowIndex (0-based), colIndex (0-based)]
}

// Exact 9x8 grid matching Figma nodes 5584..5727
export const WORD_SEARCH_GRID: string[][] = [
  ['S', 'E', 'R', 'V', 'E', 'R', 'K', 'A', 'D'],
  ['A', 'B', 'C', 'D', 'M', 'N', 'O', 'Q', 'I'],
  ['K', 'R', 'O', 'U', 'T', 'E', 'R', 'S', 'P'],
  ['Q', 'A', 'Z', 'W', 'S', 'X', 'E', 'D', 'V'],
  ['B', 'R', 'O', 'W', 'S', 'E', 'R', 'F', '6'],
  ['P', 'O', 'I', 'U', 'Y', 'T', 'R', 'E', 'W'],
  ['A', 'B', 'W', 'I', 'F', 'I', 'Q', 'A', 'Z'],
  ['P', 'L', 'M', 'O', 'K', 'J', 'D', 'N', 'S'],
]

export const INITIAL_WORD_SEARCH_WORDS: WordSearchWord[] = [
  {
    word: 'SERVER',
    question: 'Perangkat yang menyediakan layanan jaringan.',
    coords: [
      [0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [0, 5],
    ],
  },
  {
    word: 'ROUTER',
    question: 'Perangkat yang menghubungkan dan mengarahkan lalu lintas antar jaringan.',
    coords: [
      [2, 1], [2, 2], [2, 3], [2, 4], [2, 5], [2, 6],
    ],
  },
  {
    word: 'IPV6',
    question: 'Protokol internet generasi baru yang menggunakan alamat 128 bit.',
    coords: [
      [1, 8], [2, 8], [3, 8], [4, 8],
    ],
  },
  {
    word: 'BROWSER',
    question: 'Aplikasi pada perangkat pengguna untuk membuka dan menampilkan halaman web.',
    coords: [
      [4, 0], [4, 1], [4, 2], [4, 3], [4, 4], [4, 5], [4, 6],
    ],
  },
  {
    word: 'WIFI',
    question: 'Teknologi akses jaringan lokal secara nirkabel menggunakan gelombang radio.',
    coords: [
      [6, 2], [6, 3], [6, 4], [6, 5],
    ],
  },
  {
    word: 'DNS',
    question: 'Sistem penamaan yang menerjemahkan nama domain menjadi alamat IP.',
    coords: [
      [7, 6], [7, 7], [7, 8],
    ],
  },
]

export interface PuzzlePieceQuestion {
  pieceNumber: number
  question: string
  options: [string, string, string, string]
  correctIndex: number
  initiallyOpen?: boolean
}

const PUZZLE_BANK: Array<{ question: string; options: [string, string, string, string]; correctIndex: number }> = [
  {
    question: 'Apa kepanjangan dari MCP?',
    options: ['Multi Control Protocol', 'Main Control Panel', 'Management Control Protocol', 'Master Control Program'],
    correctIndex: 0,
  },
  {
    question: 'Perangkat keras yang meneruskan paket data antar dua jaringan berbeda disebut?',
    options: ['Switch', 'Router', 'Repeater', 'Hub'],
    correctIndex: 1,
  },
  {
    question: 'Berapa panjang alamat IPv4 dalam satuan bit?',
    options: ['16 bit', '64 bit', '32 bit', '128 bit'],
    correctIndex: 2,
  },
  {
    question: 'Layanan penerjemah nama domain seperti brainwall.id menjadi alamat IP adalah?',
    options: ['DNS', 'FTP', 'SMTP', 'DHCP'],
    correctIndex: 0,
  },
  {
    question: 'Protokol yang memberikan alamat IP otomatis ke perangkat klien adalah?',
    options: ['HTTP', 'DHCP', 'SSH', 'SNMP'],
    correctIndex: 1,
  },
]

export const INITIAL_PUZZLE_PIECES: PuzzlePieceQuestion[] = Array.from({ length: 20 }, (_, i) => {
  const pieceNumber = i + 1
  const template = PUZZLE_BANK[i % PUZZLE_BANK.length]!
  return {
    pieceNumber,
    question:
      pieceNumber === 1
        ? 'Apa kepanjangan dari MCP?'
        : `[Potongan ${pieceNumber}] ${template.question}`,
    options: [...template.options] as [string, string, string, string],
    correctIndex: template.correctIndex,
    initiallyOpen: pieceNumber === 3 || pieceNumber === 8 || pieceNumber === 16,
  }
})
