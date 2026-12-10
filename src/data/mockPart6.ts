export interface LiveQuizQuestion {
  number: number
  question: string
  options: [string, string, string, string]
  correctIndex: number
  explanation: string
}

export const LIVE_GAME_QUESTIONS: LiveQuizQuestion[] = [
  {
    number: 1,
    question: 'Apa ungkapan yang tepat untuk mengucapkan selamat pagi secara sopan dalam bahasa Jepang?',
    options: [
      'Ohayou gozaimasu (おはようございます)',
      'Konbanwa (こんばんは)',
      'Sayounara (さようなら)',
      'Oyasuminasai (おやすみなさい)',
    ],
    correctIndex: 0,
    explanation: 'Ohayou gozaimasu adalah sapaan pagi yang sopan untuk guru dan orang lain.',
  },
  {
    number: 2,
    question: 'Protokol yang menerjemahkan nama domain menjadi alamat IP adalah?',
    options: ['HTTP', 'DNS', 'DHCP', 'FTP'],
    correctIndex: 1,
    explanation: 'DNS (Domain Name System) menerjemahkan nama domain menjadi alamat IP.',
  },
  {
    number: 3,
    question: 'Perangkat keras yang menghubungkan dua jaringan berbeda dan menentukan rute paket data adalah?',
    options: ['Switch', 'Hub', 'Router', 'Repeater'],
    correctIndex: 2,
    explanation: 'Router bekerja pada Layer 3 untuk meneruskan paket antar jaringan.',
  },
  {
    number: 4,
    question: 'Berapa panjang alamat IPv6 dalam satuan bit?',
    options: ['32 bit', '64 bit', '128 bit', '256 bit'],
    correctIndex: 2,
    explanation: 'IPv6 menggunakan alamat sepanjang 128 bit.',
  },
  {
    number: 5,
    question: 'Monumen Nasional (Monas) terletak di kota mana?',
    options: ['Surabaya', 'Jakarta', 'Bandung', 'Medan'],
    correctIndex: 1,
    explanation: 'Monumen Nasional berada di Jakarta Pusat.',
  },
  {
    number: 6,
    question: 'Layanan yang memberikan alamat IP secara otomatis ke perangkat klien adalah?',
    options: ['DHCP', 'SMTP', 'SSH', 'SNMP'],
    correctIndex: 0,
    explanation: 'DHCP (Dynamic Host Configuration Protocol) mengalokasikan IP otomatis.',
  },
  {
    number: 7,
    question: 'Jaringan lokal nirkabel dikenal dengan istilah?',
    options: ['LAN Kabel', 'Wi-Fi', 'Coaxial', 'Token Ring'],
    correctIndex: 1,
    explanation: 'Wi-Fi adalah teknologi jaringan lokal tanpa kabel.',
  },
  {
    number: 8,
    question: 'Port standar protokol HTTPS terenkripsi adalah?',
    options: ['21', '80', '110', '443'],
    correctIndex: 3,
    explanation: 'HTTPS berjalan di port 443 dengan enkripsi TLS.',
  },
  {
    number: 9,
    question: 'Kepanjangan dari MCP dalam materi jaringan adalah?',
    options: [
      'Multi Control Protocol',
      'Main Control Panel',
      'Management Control Protocol',
      'Master Control Program',
    ],
    correctIndex: 0,
    explanation: 'MCP adalah singkatan dari Multi Control Protocol.',
  },
  {
    number: 10,
    question: 'Aplikasi pada perangkat pengguna untuk membuka halaman web disebut?',
    options: ['Compiler', 'Browser', 'Terminal', 'Kernel'],
    correctIndex: 1,
    explanation: 'Browser digunakan untuk membuka dan menampilkan halaman web.',
  },
]

export const PUZZLE_MODAL_SAMPLE_QUESTION = {
  pieceNumber: 5,
  totalPieces: 9,
  question: 'Monumen Nasional (Monas)\nterletak di kota mana?',
  options: ['Surabaya', 'Jakarta', 'Bandung', 'Medan'] as [string, string, string, string],
  correctIndex: 1,
  hintText: 'Monas berada di ibu kota Provinsi DKI di Pulau Jawa bagian barat.',
}

export interface MascotDialogCardSpec {
  id: 'confirm-exit' | 'game-done' | 'info' | 'tips' | 'error' | 'success'
  title: string
  message: string
  primaryLabel: string
  secondaryLabel?: string
  tone: 'blue' | 'mint' | 'coral' | 'amber'
}

export const MASCOT_DIALOG_SPECS: MascotDialogCardSpec[] = [
  {
    id: 'confirm-exit',
    title: 'Yakin ingin keluar?',
    message: 'Perubahan yang belum disimpan akan hilang.',
    primaryLabel: 'Keluar',
    secondaryLabel: 'Batal',
    tone: 'blue',
  },
  {
    id: 'game-done',
    title: 'Permainan Selesai',
    message: 'Terima Kasih sudah bermain bersama Brainwall!',
    primaryLabel: 'Kembali',
    tone: 'blue',
  },
  {
    id: 'info',
    title: 'Informasi',
    message: 'Kuis telah selesai dan hasilnya telah di simpan',
    primaryLabel: 'Oke',
    tone: 'blue',
  },
  {
    id: 'tips',
    title: 'Tips !',
    message: 'Pastikan kamu membaca pertanyaan dengan teliti ya!',
    primaryLabel: 'Oke',
    tone: 'amber',
  },
  {
    id: 'error',
    title: 'Terjadi Kesalahan!',
    message: 'Silahkan coba lagi nanti',
    primaryLabel: 'Coba lagi',
    tone: 'coral',
  },
  {
    id: 'success',
    title: 'Berhasil',
    message: 'Pengaturan berhasil di simpan',
    primaryLabel: 'Lanjutkan',
    tone: 'mint',
  },
]

export const DEFAULT_GAME_RESULT_SUMMARY = {
  modeTitle: 'Benar atau Salah • Jaringan Komputer',
  durationLabel: '02:18',
  finalScore: 70,
  correctCount: 8,
  wrongCount: 2,
  accuracyPct: 80,
  totalQuestions: 10,
  encouragementTitle: 'Usaha yang keren!',
  encouragementSub: 'Terus belajar, pecahkan rekor berikutnya.',
}
