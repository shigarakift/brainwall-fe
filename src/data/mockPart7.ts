import { LIVE_GAME_QUESTIONS, PUZZLE_MODAL_SAMPLE_QUESTION, type LiveQuizQuestion } from '@/data/mockPart6'

export interface PuzzlePieceQuestion {
  pieceNumber: number
  question: string
  options: [string, string, string, string]
  correctIndex: number
  hintText: string
}

const EXTRA_PUZZLE_BANK: Omit<PuzzlePieceQuestion, 'pieceNumber'>[] = [
  {
    question: PUZZLE_MODAL_SAMPLE_QUESTION.question,
    options: PUZZLE_MODAL_SAMPLE_QUESTION.options,
    correctIndex: PUZZLE_MODAL_SAMPLE_QUESTION.correctIndex,
    hintText: PUZZLE_MODAL_SAMPLE_QUESTION.hintText,
  },
  {
    question: 'Protokol yang menerjemahkan nama domain menjadi alamat IP adalah?',
    options: ['HTTP', 'DNS', 'DHCP', 'FTP'],
    correctIndex: 1,
    hintText: 'Singkatan dari Domain Name System.',
  },
  {
    question: 'Perangkat keras yang menentukan rute paket data antar jaringan berbeda adalah?',
    options: ['Switch', 'Hub', 'Router', 'Repeater'],
    correctIndex: 2,
    hintText: 'Bekerja pada Layer 3 (Network Layer).',
  },
  {
    question: 'Berapa panjang alamat IPv6 dalam satuan bit?',
    options: ['32 bit', '64 bit', '128 bit', '256 bit'],
    correctIndex: 2,
    hintText: 'Empat kali lebih panjang daripada alamat IPv4 (32 bit).',
  },
  {
    question: 'Layanan yang memberikan alamat IP secara otomatis ke klien adalah?',
    options: ['DHCP', 'SMTP', 'SSH', 'SNMP'],
    correctIndex: 0,
    hintText: 'Dynamic Host Configuration Protocol.',
  },
  {
    question: 'Teknologi jaringan lokal tanpa kabel dikenal dengan istilah?',
    options: ['LAN Kabel', 'Wi-Fi', 'Coaxial', 'Token Ring'],
    correctIndex: 1,
    hintText: 'Menggunakan gelombang radio nirkabel.',
  },
  {
    question: 'Port standar protokol HTTPS terenkripsi adalah?',
    options: ['21', '80', '110', '443'],
    correctIndex: 3,
    hintText: 'Port HTTPS berada di atas 400.',
  },
  {
    question: 'Topologi jaringan yang menghubungkan semua node ke satu perangkat pusat adalah?',
    options: ['Bus', 'Ring', 'Star', 'Mesh'],
    correctIndex: 2,
    hintText: 'Berbentuk seperti bintang dengan switch/hub di tengah.',
  },
  {
    question: 'Aplikasi pada perangkat pengguna untuk membuka halaman web disebut?',
    options: ['Compiler', 'Browser', 'Terminal', 'Kernel'],
    correctIndex: 1,
    hintText: 'Contohnya Chrome, Firefox, atau Safari.',
  },
  {
    question: 'Perintah terminal untuk menguji konektivitas ke sebuah host IP adalah?',
    options: ['dir', 'ping', 'chmod', 'mkdir'],
    correctIndex: 1,
    hintText: 'Mengirimkan paket ICMP Echo Request.',
  },
]

export const PUZZLE_QUESTIONS_20: PuzzlePieceQuestion[] = Array.from({ length: 20 }, (_, i) => {
  const base = i === 4 ? EXTRA_PUZZLE_BANK[0]! : EXTRA_PUZZLE_BANK[(i + 1) % EXTRA_PUZZLE_BANK.length]!
  return {
    pieceNumber: i + 1,
    question: base.question,
    options: base.options,
    correctIndex: base.correctIndex,
    hintText: base.hintText,
  }
})

export interface WordSearchCoord {
  row: number
  col: number
}

export interface WordSearchItem {
  id: string
  word: string
  clue: string
  coords: WordSearchCoord[]
}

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

export const WORD_SEARCH_ITEMS: WordSearchItem[] = [
  {
    id: 'server',
    word: 'SERVER',
    clue: 'Komputer atau perangkat yang menyediakan layanan dan sumber daya jaringan.',
    coords: [0, 1, 2, 3, 4, 5].map((col) => ({ row: 0, col })),
  },
  {
    id: 'router',
    word: 'ROUTER',
    clue: 'Perangkat keras yang menghubungkan beberapa jaringan dan meneruskan paket data.',
    coords: [1, 2, 3, 4, 5, 6].map((col) => ({ row: 2, col })),
  },
  {
    id: 'ipv6',
    word: 'IPV6',
    clue: 'Protokol internet generasi baru yang menggunakan alamat sepanjang 128 bit adalah…',
    coords: [1, 2, 3, 4].map((row) => ({ row, col: 8 })),
  },
  {
    id: 'browser',
    word: 'BROWSER',
    clue: 'Aplikasi pada komputer atau ponsel untuk membuka dan menampilkan halaman web.',
    coords: [0, 1, 2, 3, 4, 5, 6].map((col) => ({ row: 4, col })),
  },
  {
    id: 'wifi',
    word: 'WIFI',
    clue: 'Teknologi jaringan lokal tanpa kabel yang memakai gelombang radio.',
    coords: [2, 3, 4, 5].map((col) => ({ row: 6, col })),
  },
  {
    id: 'dns',
    word: 'DNS',
    clue: 'Sistem penamaan yang menerjemahkan nama domain menjadi alamat IP.',
    coords: [6, 7, 8].map((col) => ({ row: 7, col })),
  },
]

export interface TrueFalseQuestion {
  number: number
  statement: string
  isTrue: boolean
  explanation: string
}

export const LIVE_TF_QUESTIONS: TrueFalseQuestion[] = [
  {
    number: 1,
    statement: 'Server bertugas menyediakan layanan atau data bagi perangkat klien di jaringan.',
    isTrue: true,
    explanation: 'Benar! Server melayani permintaan sumber daya dan layanan dari klien.',
  },
  {
    number: 2,
    statement: 'DNS berfungsi mengubah alamat IP numerik menjadi alamat MAC fisik pada kartu jaringan.',
    isTrue: false,
    explanation: 'Salah. DNS menerjemahkan nama domain menjadi alamat IP; ARP yang memetakan IP ke MAC.',
  },
  {
    number: 3,
    statement: 'Router bekerja pada Layer 3 model OSI untuk menentukan rute pengiriman paket.',
    isTrue: true,
    explanation: 'Benar! Router merutekan paket antar jaringan pada Network Layer (Layer 3).',
  },
  {
    number: 4,
    statement: 'IPv6 menggunakan\nalamat sepanjang 128 bit.',
    isTrue: true,
    explanation: 'Benar! IPv6 memakai 128-bit addressing untuk kapasitas alamat yang sangat luas.',
  },
  {
    number: 5,
    statement: 'Protokol HTTP secara bawaan menggunakan port 443 dengan enkripsi TLS penuh.',
    isTrue: false,
    explanation: 'Salah. HTTP memakai port 80 tanpa enkripsi; HTTPS yang memakai port 443.',
  },
  {
    number: 6,
    statement: 'DHCP memungkinkan perangkat klien memperoleh alamat IP secara otomatis.',
    isTrue: true,
    explanation: 'Benar! DHCP mendistribusikan konfigurasi IP, subnet, dan gateway otomatis.',
  },
  {
    number: 7,
    statement: 'Topologi Star tidak membutuhkan perangkat penghubung terpusat seperti switch.',
    isTrue: false,
    explanation: 'Salah. Topologi Star justru terhubung ke satu perangkat pusat (switch/hub).',
  },
  {
    number: 8,
    statement: 'Wi-Fi memungkinkan perangkat terhubung ke jaringan lokal tanpa kabel.',
    isTrue: true,
    explanation: 'Benar! Wi-Fi menggunakan standar IEEE 802.11 berbasis gelombang radio.',
  },
  {
    number: 9,
    statement: 'Perintah ping menggunakan paket ICMP untuk mengecek konektivitas ke host.',
    isTrue: true,
    explanation: 'Benar! ping mengirim ICMP Echo Request dan mengukur waktu respons.',
  },
  {
    number: 10,
    statement: 'Browser hanya bisa membuka file lokal dan tidak mendukung protokol HTTP.',
    isTrue: false,
    explanation: 'Salah. Browser memang dirancang untuk mengakses halaman web via HTTP/HTTPS.',
  },
]

export const PREVIEW_QUIZ_QUESTIONS: LiveQuizQuestion[] = [
  {
    number: 1,
    question: 'Apa kepanjangan dari MCP?',
    options: [
      'Multi Control Protocol',
      'Main Control Panel',
      'Management Control Protocol',
      'Master Control Program',
    ],
    correctIndex: 0,
    explanation: 'MCP adalah Multi Control Protocol dalam konteks latihan Jaringan Komputer ini.',
  },
  ...LIVE_GAME_QUESTIONS.slice(1).map((q, idx) => ({
    ...q,
    number: idx + 2,
  })),
]

export interface AchievementUnlockedSpec {
  id: string
  badgeTitle: string
  subtitle: string
  xpReward: string
  actionLabel?: string
}

export const ACHIEVEMENT_UNLOCKED_PRESETS: AchievementUnlockedSpec[] = [
  {
    id: 'streak-master',
    badgeTitle: 'Achievement Unlocked!',
    subtitle: 'Kamu membuka badge "Fast Thinker" setelah menyelesaikan tantangan tepat waktu.',
    xpReward: '+50 XP Bonus',
    actionLabel: 'Lihat Pencapaian',
  },
  {
    id: 'puzzle-solver',
    badgeTitle: 'Pencapaian Terbuka!',
    subtitle: 'Semua potongan Monas berhasil dibuka! Kamu meraih gelar Penjelajah Gambar.',
    xpReward: '+75 XP Bonus',
    actionLabel: 'Klaim Reward',
  },
  {
    id: 'word-hunter',
    badgeTitle: 'Pemburu Kata Hebat!',
    subtitle: 'Seluruh 6 istilah Jaringan Komputer ditemukan tanpa kehabisan petunjuk.',
    xpReward: '+60 XP Bonus',
    actionLabel: 'Lanjutkan',
  },
]
