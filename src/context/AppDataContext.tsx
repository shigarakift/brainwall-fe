import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import type {
  McqQuestion,
  MatchingPair,
  PuzzlePieceQuestion,
  ShortAnswerQuestion,
  TrueFalseQuestion,
  WordOrderData,
  WordSearchWord,
} from '@/data/mockPart4'
import {
  INITIAL_ACHIEVEMENT_HISTORY,
  INITIAL_UNLOCKED_BADGE_IDS,
  PORTAL_BADGES,
  computeLevelInfo,
  type AchievementHistoryItem,
} from '@/data/mockPart5'

export interface QuizCustomQuestions {
  mcqList?: McqQuestion[]
  tfList?: TrueFalseQuestion[]
  shortAnswer?: ShortAnswerQuestion
  pairs?: MatchingPair[]
  wordOrder?: WordOrderData
  wordSearchWords?: WordSearchWord[]
  puzzlePieces?: PuzzlePieceQuestion[]
  puzzleGridSize?: string
  timeLimitSec?: number
  correctPts?: number
  wrongPts?: number
  shuffleActive?: boolean
}

export type QuizModeRoute =
  | 'pilihan-ganda'
  | 'benar-salah'
  | 'isian-singkat'
  | 'cocokkan-pasangan'
  | 'susun-kata'
  | 'cari-kata'
  | 'puzzle-gambar'

export interface MaterialExtraBlock {
  id: string
  type: 'Teks' | 'Gambar' | 'Video'
  title: string
  body: string
}

export interface MaterialLessonSection {
  id: string
  code: string
  shortTitle: string
  heading: string
  summary: string
  content: string
  keyPoints: string[]
  calloutTitle: string
  calloutNote: string
  mediaType: 'video' | 'gambar' | 'infografis'
  mediaTitle: string
  mediaDuration: string
  extraBlocks: MaterialExtraBlock[]
}

export type MaterialAccent = 'mint' | 'purple' | 'amber' | 'blue'

export interface MaterialModule {
  id: string
  babLabel: string
  classId: string
  className: string
  subject: string
  status: 'Terbit' | 'Draf'
  title: string
  description: string
  estimatedMinutes: number
  orderMode: 'Sesuai urutan bab' | 'Bebas pilih topik'
  accent: MaterialAccent
  linkedQuizMode: QuizModeRoute
  linkedQuizTitle: string
  updatedAt: string
  sections: MaterialLessonSection[]
}

export interface ManagedQuizItem {
  id: string
  gameCode: string
  category: 'game' | 'class'
  modeId: QuizModeRoute
  modeLabel: string
  title: string
  classId: string
  className: string
  subject: string
  questionCount: number
  durationMinutes: number
  statusText: string
  statusTone: 'draft' | 'live' | 'scheduled' | 'done'
  thumbnailKey:
    | 'multiple-choice'
    | 'true-false'
    | 'short-answer'
    | 'matching'
    | 'word-order'
    | 'word-search'
    | 'image-puzzle'
    | 'class-quiz'
}

export interface AppClassItem {
  id: string
  name: string
  subject: string
  school: string
  teacher: string
  studentCount: number
  inviteCode: string
  joined: boolean
}

export interface MaterialReadingProgress {
  studiedSectionIds: string[]
  bookmarkedSectionIds: string[]
}

interface AppDataContextValue {
  materials: MaterialModule[]
  quizzes: ManagedQuizItem[]
  classes: AppClassItem[]
  readingProgress: Record<string, MaterialReadingProgress>
  studentXp: number
  quizzesCompleted: number
  streakDays: number
  unlockedBadgeIds: string[]
  achievementHistory: AchievementHistoryItem[]
  levelInfo: ReturnType<typeof computeLevelInfo>
  awardXp: (
    amount: number,
    options?: { reason?: string; completedQuiz?: boolean },
  ) => {
    previousXp: number
    newXp: number
    leveledUp: boolean
    newLevel: number
    newlyUnlockedBadges: string[]
  }
  unlockBadge: (badgeId: string) => boolean
  createMaterial: (input: {
    title: string
    description: string
    classId: string
    linkedQuizMode: QuizModeRoute
    accent?: MaterialAccent
  }) => MaterialModule
  updateMaterial: (id: string, patch: Partial<MaterialModule>) => void
  deleteMaterial: (id: string) => void
  duplicateMaterial: (id: string) => MaterialModule | null
  createQuiz: (input: {
    title: string
    modeId: QuizModeRoute
    classId: string
    category: 'game' | 'class'
    questionCount: number
    durationMinutes: number
    isBlank?: boolean
  }) => ManagedQuizItem
  updateQuiz: (id: string, patch: Partial<ManagedQuizItem>) => void
  deleteQuiz: (id: string) => void
  quizQuestions: Record<string, QuizCustomQuestions>
  saveQuizQuestions: (quizId: string, data: QuizCustomQuestions) => void
  createClass: (input: {
    name: string
    subject: string
    school?: string
    teacher?: string
  }) => AppClassItem
  joinClassByCode: (code: string) => { joinedClass: AppClassItem; alreadyJoined: boolean }
  joinByCode: (
    code: string,
  ) =>
    | { kind: 'class'; joinedClass: AppClassItem; alreadyJoined: boolean }
    | { kind: 'quiz'; quiz: ManagedQuizItem; playPath: string }
    | null
  markSectionStudied: (materialId: string, sectionId: string) => void
  toggleSectionBookmark: (materialId: string, sectionId: string) => boolean
  resetDemoData: () => void
}

const STORAGE_KEY = 'brainwall_fe_app_state_v2'

const INITIAL_CLASSES: AppClassItem[] = [
  {
    id: 'informatika-x',
    name: 'Kelas X Informatika',
    subject: 'Informatika',
    school: 'SMKN 1 Cibinong',
    teacher: 'Andi Pratama',
    studentCount: 32,
    inviteCode: 'INF10A',
    joined: true,
  },
  {
    id: 'ipa-energi',
    name: 'Kelas IX IPA • Energi',
    subject: 'IPA Terpadu',
    school: 'SMKN 1 Cibinong',
    teacher: 'Siti Rahmawati',
    studentCount: 30,
    inviteCode: 'IPA09B',
    joined: true,
  },
  {
    id: 'wawasan-nusantara',
    name: 'Kelas IPS & Wawasan',
    subject: 'IPS & Sejarah',
    school: 'SMKN 1 Cibinong',
    teacher: 'Budi Santoso',
    studentCount: 28,
    inviteCode: 'IPS08C',
    joined: true,
  },
  {
    id: 'bahasa-indonesia',
    name: 'Kelas Bahasa Indonesia',
    subject: 'Bahasa Indonesia',
    school: 'SMKN 1 Cibinong',
    teacher: 'Rina Kusuma',
    studentCount: 34,
    inviteCode: 'IND11D',
    joined: false,
  },
]

const INITIAL_MATERIALS: MaterialModule[] = [
  {
    id: 'jaringan-komputer-dasar',
    babLabel: 'BAB 01',
    classId: 'informatika-x',
    className: 'Kelas X Informatika',
    subject: 'Informatika',
    status: 'Terbit',
    title: 'Konsep Jaringan Komputer & IP Address',
    description:
      'Memahami cara perangkat saling terhubung, fungsi router & DNS, hingga dasar pengalamatan IPv4 dan IPv6.',
    estimatedMinutes: 15,
    orderMode: 'Sesuai urutan bab',
    accent: 'blue',
    linkedQuizMode: 'pilihan-ganda',
    linkedQuizTitle: 'Kuis Pilihan Ganda • Jaringan Komputer',
    updatedAt: 'Baru saja',
    sections: [
      {
        id: 'jk-1',
        code: '01',
        shortTitle: 'Pengertian Jaringan',
        heading: 'Apa Itu Jaringan Komputer?',
        summary:
          'Jaringan komputer menghubungkan dua atau lebih perangkat agar dapat bertukar data, berbagi file, dan mengakses layanan secara cepat.',
        content:
          'Dalam kehidupan sehari-hari, jaringan komputer memungkinkan laptop, ponsel, printer, dan server saling berkomunikasi melalui kabel (LAN) maupun gelombang nirkabel (Wi-Fi).\n\nSetiap perangkat yang terhubung memiliki peran masing-masing: ada yang bertindak sebagai client (pengguna layanan) dan ada yang bertindak sebagai server (penyedia data atau aplikasi).',
        keyPoints: [
          'LAN digunakan untuk area terbatas seperti ruang kelas atau laboratorium.',
          'WAN menghubungkan jaringan antar gedung, kota, hingga negara.',
          'Client meminta layanan, sedangkan Server melayani permintaan data.',
        ],
        calloutTitle: 'Poin Utama Ujian',
        calloutNote:
          'Ingat analogi sederhana: Server adalah dapur yang menyiapkan pesanan, sedangkan Client (seperti Browser) adalah pembeli yang menerima sajian data.',
        mediaType: 'infografis',
        mediaTitle: 'Diagram Alur Client–Server di Sekolah',
        mediaDuration: 'Infografis Interaktif • 3 Menit',
        extraBlocks: [],
      },
      {
        id: 'jk-2',
        code: '02',
        shortTitle: 'Router, Switch & DNS',
        heading: 'Peran Router, Switch, dan DNS dalam Internet',
        summary:
          'Mengenal perangkat pengatur lalu lintas data serta sistem penerjemah nama domain menjadi alamat IP.',
        content:
          'Saat kamu mengetik alamat situs seperti brainwall.id di browser, komputer sebenarnya tidak langsung mengenal nama huruf tersebut. Komputer membutuhkan DNS (Domain Name System) untuk menerjemahkan nama domain menjadi deretan angka IP.\n\nSetelah alamat IP tujuan ditemukan, paket data dikirim melewati Switch (dalam jaringan lokal) lalu diarahkan oleh Router menuju jaringan tujuan melalui jalur terbaik.',
        keyPoints: [
          'DNS (Domain Name System): menerjemahkan nama domain menjadi alamat IP.',
          'Router: menentukan rute paket data antar jaringan yang berbeda.',
          'Switch: menghubungkan beberapa perangkat di dalam satu jaringan lokal (LAN).',
        ],
        calloutTitle: 'Tips Cepat Mengingat',
        calloutNote:
          'DNS = Buku Telepon Internet. Router = Penunjuk Arah Persimpangan Jalan.',
        mediaType: 'video',
        mediaTitle: 'Simulasi Perjalanan Paket Data ke Server',
        mediaDuration: 'Video Materi • 02:40',
        extraBlocks: [],
      },
      {
        id: 'jk-3',
        code: '03',
        shortTitle: 'Alamat IPv4 & IPv6',
        heading: 'Mengenal Pengalamatan IPv4 dan IPv6',
        summary:
          'Perbedaan panjang bit, format penulisan, dan alasan dunia beralih dari IPv4 ke IPv6.',
        content:
          'Setiap perangkat di jaringan membutuhkan alamat unik bernama IP Address agar data tidak salah kirim. IPv4 menggunakan panjang 32 bit yang ditulis dalam 4 kelompok angka desimal (contoh: 192.168.1.1).\n\nKarena jumlah perangkat internet terus melonjak, diciptakan IPv6 dengan panjang 128 bit berbasis heksadesimal agar menyediakan triliunan alamat unik baru.',
        keyPoints: [
          'IPv4 memiliki panjang 32 bit dan kapasitas sekitar 4,3 miliar alamat.',
          'IPv6 memiliki panjang 128 bit dengan kapasitas alamat hampir tak terbatas.',
          'Protokol TCP/IP memastikan paket data terkirim lengkap dan berurutan.',
        ],
        calloutTitle: 'Catatan Penting',
        calloutNote:
          'IPv6 sering muncul di soal Benar/Salah dan Pilihan Ganda — pastikan hafal angka 128 bit!',
        mediaType: 'gambar',
        mediaTitle: 'Perbandingan Struktur Bit IPv4 vs IPv6',
        mediaDuration: 'Materi Visual • 4 Menit',
        extraBlocks: [],
      },
      {
        id: 'jk-4',
        code: '04',
        shortTitle: 'Keamanan & HTTP',
        heading: 'Protokol Web HTTP/HTTPS dan Keamanan Dasar',
        summary:
          'Mengapa HTTPS lebih aman daripada HTTP saat siswa mengirim data login atau jawaban kuis.',
        content:
          'HTTP (Hypertext Transfer Protocol) adalah aturan komunikasi utama antara browser dan web server. Versi aman yaitu HTTPS menambahkan lapisan enkripsi SSL/TLS agar data tidak mudah disadap pihak ketiga di tengah jaringan publik.\n\nBiasakan memeriksa ikon gembok di bilah alamat browser sebelum masuk ke platform belajar atau mengisi formulir online.',
        keyPoints: [
          'HTTP mentransmisikan data web secara standar tanpa enkripsi.',
          'HTTPS mengenkripsi pertukaran data antara browser dan server.',
          'Jangan pernah membagikan kata sandi kelas kepada pihak luar.',
        ],
        calloutTitle: 'Praktik Aman di Kelas',
        calloutNote:
          'Setelah memahami keempat sub-materi ini, langsung uji pemahamanmu di Game Quiz Jaringan Komputer!',
        mediaType: 'infografis',
        mediaTitle: 'Checklist Keamanan Akses Web Siswa',
        mediaDuration: 'Ringkasan • 2 Menit',
        extraBlocks: [],
      },
    ],
  },
  {
    id: 'energi-terbarukan',
    babLabel: 'BAB 02',
    classId: 'ipa-energi',
    className: 'Kelas IX IPA • Energi',
    subject: 'IPA Terpadu',
    status: 'Terbit',
    title: 'Penggunaan Energi Terbarukan',
    description:
      'Memahami sumber energi ramah lingkungan seperti surya, angin, dan air serta manfaatnya bagi bumi.',
    estimatedMinutes: 12,
    orderMode: 'Sesuai urutan bab',
    accent: 'mint',
    linkedQuizMode: 'benar-salah',
    linkedQuizTitle: 'Mode Benar atau Salah • Energi Terbarukan',
    updatedAt: 'Kemarin',
    sections: [
      {
        id: 'et-1',
        code: '01',
        shortTitle: 'Pengertian Energi Terbarukan',
        heading: 'Mengapa Kita Membutuhkan Energi Terbarukan?',
        summary:
          'Sumber energi alam yang dapat pulih terus-menerus tanpa mencemari atmosfer secara berlebihan.',
        content:
          'Energi fosil seperti batu bara dan minyak bumi membutuhkan jutaan tahun untuk terbentuk dan menghasilkan emisi karbon saat dibakar.\n\nSebaliknya, energi terbarukan memanfaatkan tenaga matahari, hembusan angin, aliran air, dan panas bumi yang tersedia melimpah di Indonesia.',
        keyPoints: [
          'Tidak akan habis dalam skala waktu manusia.',
          'Emisi gas rumah kaca jauh lebih rendah dibanding energi fosil.',
          'Mengurangi ketergantungan pada bahan bakar impor.',
        ],
        calloutTitle: 'Fakta Menarik',
        calloutNote:
          'Indonesia berada di wilayah khatulistiwa dan cincin api, sehingga sangat kaya potensi surya dan panas bumi (geotermal).',
        mediaType: 'video',
        mediaTitle: 'Cara Kerja Panel Surya Mengubah Cahaya Jadi Listrik',
        mediaDuration: 'Video Pendek • 03:10',
        extraBlocks: [],
      },
      {
        id: 'et-2',
        code: '02',
        shortTitle: 'PLTS, PLTB & PLTA',
        heading: 'Jenis Pembangkit Energi Bersih di Indonesia',
        summary:
          'Mengenal perbedaan cara kerja pembangkit listrik tenaga surya, bayu (angin), dan air.',
        content:
          'PLTS menggunakan sel fotovoltaik untuk menangkap foton matahari. PLTA memanfaatkan energi potensial air bendungan untuk memutar turbin generator.\n\nSementara itu, PLTB (Tenaga Bayu) seperti di Sidrap Sulawesi Selatan memutar kincir raksasa menggunakan energi kinetik angin.',
        keyPoints: [
          'PLTS: Cahaya matahari → arus listrik DC → inverter AC.',
          'PLTA: Aliran air deras memutar turbin.',
          'PLTB: Angin kencang memutar baling-baling generator.',
        ],
        calloutTitle: 'Siap Latihan?',
        calloutNote:
          'Coba mode Benar atau Salah untuk menguji pemahamanmu tentang tiap pembangkit energi!',
        mediaType: 'infografis',
        mediaTitle: 'Peta Sebaran Energi Bersih Nusantara',
        mediaDuration: 'Infografis • 4 Menit',
        extraBlocks: [],
      },
    ],
  },
  {
    id: 'wawasan-nusantara-monas',
    babLabel: 'BAB 03',
    classId: 'wawasan-nusantara',
    className: 'Kelas IPS & Wawasan',
    subject: 'IPS & Sejarah',
    status: 'Terbit',
    title: 'Ikon Nasional & Geografi Indonesia',
    description:
      'Mengenal landmark bersejarah Indonesia termasuk Monumen Nasional (Monas) dan letak strategis kepulauan.',
    estimatedMinutes: 10,
    orderMode: 'Bebas pilih topik',
    accent: 'amber',
    linkedQuizMode: 'puzzle-gambar',
    linkedQuizTitle: 'Puzzle Gambar • Ungkap Landmark Monas',
    updatedAt: '2 hari lalu',
    sections: [
      {
        id: 'wn-1',
        code: '01',
        shortTitle: 'Sejarah Monas',
        heading: 'Monumen Nasional (Monas) di Jakarta',
        summary:
          'Mengenal makna tugu setinggi 132 meter dengan lidah api berlapis emas di pusat Ibu Kota.',
        content:
          'Monumen Nasional atau Monas berlokasi di Lapangan Medan Merdeka, Jakarta Pusat. Pembangunan dimulai pada 17 Agustus 1961 dan dibuka untuk umum pada 1975.\n\nMonumen ini melambangkan semangat perjuangan dan keteguhan rakyat Indonesia dalam meraih kemerdekaan.',
        keyPoints: [
          'Tinggi total tugu Monas mencapai 132 meter.',
          'Puncak tugu dihiasi lidah api berlapis lembaran emas.',
          'Bagian dasar menyimpan Museum Sejarah Nasional.',
        ],
        calloutTitle: 'Tantangan Puzzle',
        calloutNote:
          'Setelah membaca bab ini, buka seluruh 9–20 potongan gambar Monas lewat Game Puzzle Gambar!',
        mediaType: 'gambar',
        mediaTitle: 'Galeri Visual Monas & Pelataran Puncak',
        mediaDuration: 'Galeri Foto • 3 Menit',
        extraBlocks: [],
      },
    ],
  },
  {
    id: 'literasi-kosa-kata',
    babLabel: 'BAB 04',
    classId: 'bahasa-indonesia',
    className: 'Kelas Bahasa Indonesia',
    subject: 'Bahasa Indonesia',
    status: 'Draf',
    title: 'Menyusun Istilah & Kosakata Teknis',
    description:
      'Belajar memahami sinonim, akronim, dan istilah populer dalam literasi digital sekolah.',
    estimatedMinutes: 10,
    orderMode: 'Sesuai urutan bab',
    accent: 'purple',
    linkedQuizMode: 'susun-kata',
    linkedQuizTitle: 'Game Susun Kata & Cari Kata',
    updatedAt: 'Draf baru',
    sections: [
      {
        id: 'lk-1',
        code: '01',
        shortTitle: 'Istilah Digital Baku',
        heading: 'Padanan Kata & Istilah Teknologi dalam Bahasa Indonesia',
        summary:
          'Mengenal padanan istilah populer seperti peramban (browser), peladen (server), dan tautan (link).',
        content:
          'Memahami padanan istilah teknologi membantu siswa menulis laporan dan berdiskusi secara ilmiah.\n\nContohnya: browser disebut peramban, server disebut peladen, upload disebut unggah, dan download disebut unduh.',
        keyPoints: [
          'Browser = Peramban web.',
          'Server = Peladen data.',
          'Link = Tautan.',
        ],
        calloutTitle: 'Draf Revisi Guru',
        calloutNote:
          'Materi ini masih berstatus draf dan siap disempurnakan sebelum diterbitkan ke kelas.',
        mediaType: 'infografis',
        mediaTitle: 'Tabel Padanan Kata Digital Populer',
        mediaDuration: 'Ringkasan • 3 Menit',
        extraBlocks: [],
      },
    ],
  },
]

const INITIAL_QUIZZES: ManagedQuizItem[] = [
  {
    id: 'pilihan-ganda',
    gameCode: 'PG401K',
    category: 'game',
    modeId: 'pilihan-ganda',
    modeLabel: 'MODE GAME',
    title: 'Pilihan Ganda',
    classId: 'informatika-x',
    className: 'Kelas X Informatika',
    subject: 'Informatika',
    questionCount: 10,
    durationMinutes: 15,
    statusText: 'Siap dimainkan',
    statusTone: 'live',
    thumbnailKey: 'multiple-choice',
  },
  {
    id: 'benar-salah',
    gameCode: 'BS208M',
    category: 'game',
    modeId: 'benar-salah',
    modeLabel: 'MODE GAME',
    title: 'Benar atau Salah',
    classId: 'ipa-energi',
    className: 'Kelas IX IPA • Energi',
    subject: 'IPA Terpadu',
    questionCount: 10,
    durationMinutes: 10,
    statusText: 'Siap dimainkan',
    statusTone: 'live',
    thumbnailKey: 'true-false',
  },
  {
    id: 'isian-singkat',
    gameCode: 'IS312B',
    category: 'game',
    modeId: 'isian-singkat',
    modeLabel: 'MODE GAME',
    title: 'Isian Singkat',
    classId: 'informatika-x',
    className: 'Kelas X Informatika',
    subject: 'Informatika',
    questionCount: 8,
    durationMinutes: 12,
    statusText: 'Draf pribadi',
    statusTone: 'draft',
    thumbnailKey: 'short-answer',
  },
  {
    id: 'cocokkan-pasangan',
    gameCode: 'CP719N',
    category: 'game',
    modeId: 'cocokkan-pasangan',
    modeLabel: 'MODE GAME',
    title: 'Cocokkan Pasangan',
    classId: 'informatika-x',
    className: 'Kelas X Informatika',
    subject: 'Informatika',
    questionCount: 3,
    durationMinutes: 10,
    statusText: 'Siap dimainkan',
    statusTone: 'live',
    thumbnailKey: 'matching',
  },
  {
    id: 'susun-kata',
    gameCode: 'SK504D',
    category: 'game',
    modeId: 'susun-kata',
    modeLabel: 'MODE GAME',
    title: 'Susun Kata',
    classId: 'bahasa-indonesia',
    className: 'Kelas Bahasa Indonesia',
    subject: 'Bahasa Indonesia',
    questionCount: 10,
    durationMinutes: 12,
    statusText: 'Draf pribadi',
    statusTone: 'draft',
    thumbnailKey: 'word-order',
  },
  {
    id: 'cari-kata',
    gameCode: 'CK622R',
    category: 'game',
    modeId: 'cari-kata',
    modeLabel: 'MODE GAME',
    title: 'Cari Kata',
    classId: 'informatika-x',
    className: 'Kelas X Informatika',
    subject: 'Informatika',
    questionCount: 6,
    durationMinutes: 15,
    statusText: 'Siap dimainkan',
    statusTone: 'live',
    thumbnailKey: 'word-search',
  },
  {
    id: 'puzzle-gambar',
    gameCode: 'PZ905L',
    category: 'game',
    modeId: 'puzzle-gambar',
    modeLabel: 'MODE GAME',
    title: 'Puzzle Gambar',
    classId: 'wawasan-nusantara',
    className: 'Kelas IPS & Wawasan',
    subject: 'IPS & Sejarah',
    questionCount: 20,
    durationMinutes: 20,
    statusText: 'Siap dimainkan',
    statusTone: 'live',
    thumbnailKey: 'image-puzzle',
  },
  {
    id: 'kelas-jaringan-komputer',
    gameCode: 'JK841Q',
    category: 'class',
    modeId: 'pilihan-ganda',
    modeLabel: 'KUIS KELAS',
    title: 'Kuis Jaringan Komputer & IP',
    classId: 'informatika-x',
    className: 'Kelas X Informatika',
    subject: 'Informatika',
    questionCount: 10,
    durationMinutes: 15,
    statusText: 'Berlangsung • 24 / 32 peserta',
    statusTone: 'live',
    thumbnailKey: 'class-quiz',
  },
  {
    id: 'kelas-energi-terbarukan',
    gameCode: 'B7K3F9',
    category: 'class',
    modeId: 'benar-salah',
    modeLabel: 'KUIS KELAS',
    title: 'Penggunaan Energi Terbarukan',
    classId: 'ipa-energi',
    className: 'Kelas IX IPA • Energi',
    subject: 'IPA Terpadu',
    questionCount: 10,
    durationMinutes: 15,
    statusText: 'Aktif • Sesi B7K3F9',
    statusTone: 'live',
    thumbnailKey: 'class-quiz',
  },
  {
    id: 'kelas-puzzle-monas',
    gameCode: 'MN309P',
    category: 'class',
    modeId: 'puzzle-gambar',
    modeLabel: 'KUIS KELAS',
    title: 'Eksplorasi Landmark Monas',
    classId: 'wawasan-nusantara',
    className: 'Kelas IPS & Wawasan',
    subject: 'IPS & Sejarah',
    questionCount: 9,
    durationMinutes: 15,
    statusText: 'Terjadwal • Besok, 08.00',
    statusTone: 'scheduled',
    thumbnailKey: 'class-quiz',
  },
]

const INITIAL_PROGRESS: Record<string, MaterialReadingProgress> = {
  'jaringan-komputer-dasar': {
    studiedSectionIds: ['jk-1', 'jk-2', 'jk-3'],
    bookmarkedSectionIds: ['jk-2'],
  },
  'energi-terbarukan': {
    studiedSectionIds: ['et-1'],
    bookmarkedSectionIds: [],
  },
  'wawasan-nusantara-monas': {
    studiedSectionIds: ['wn-1'],
    bookmarkedSectionIds: [],
  },
}

const MODE_THUMBNAIL_MAP: Record<QuizModeRoute, ManagedQuizItem['thumbnailKey']> = {
  'pilihan-ganda': 'multiple-choice',
  'benar-salah': 'true-false',
  'isian-singkat': 'short-answer',
  'cocokkan-pasangan': 'matching',
  'susun-kata': 'word-order',
  'cari-kata': 'word-search',
  'puzzle-gambar': 'image-puzzle',
}

export const MODE_DISPLAY_LABELS: Record<QuizModeRoute, string> = {
  'pilihan-ganda': 'Pilihan Ganda',
  'benar-salah': 'Benar atau Salah',
  'isian-singkat': 'Isian Singkat',
  'cocokkan-pasangan': 'Cocokkan Pasangan',
  'susun-kata': 'Susun Kata',
  'cari-kata': 'Cari Kata',
  'puzzle-gambar': 'Puzzle Gambar',
}

export const QUIZ_MODE_PLAY_ROUTES: Record<QuizModeRoute, string> = {
  'pilihan-ganda': '/play/quiz',
  'benar-salah': '/play/true-false',
  'isian-singkat': '/play/short-answer',
  'cocokkan-pasangan': '/play/matching',
  'susun-kata': '/play/word-order',
  'cari-kata': '/play/word-search',
  'puzzle-gambar': '/play/puzzle',
}

function generateUniqueGameCode(modeId: QuizModeRoute): string {
  const prefixMap: Record<QuizModeRoute, string> = {
    'pilihan-ganda': 'PG',
    'benar-salah': 'BS',
    'isian-singkat': 'IS',
    'cocokkan-pasangan': 'CP',
    'susun-kata': 'SK',
    'cari-kata': 'CK',
    'puzzle-gambar': 'PZ',
  }
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
  const num = Math.floor(100 + Math.random() * 899)
  const suffix = letters[Math.floor(Math.random() * letters.length)] ?? 'Q'
  return `${prefixMap[modeId]}${num}${suffix}`
}

interface PersistedShape {
  materials: MaterialModule[]
  quizzes: ManagedQuizItem[]
  classes: AppClassItem[]
  quizQuestions: Record<string, QuizCustomQuestions>
  readingProgress: Record<string, MaterialReadingProgress>
  studentXp: number
  quizzesCompleted: number
  streakDays: number
  unlockedBadgeIds: string[]
  achievementHistory: AchievementHistoryItem[]
}

const DEFAULT_STUDENT_XP = 920
const DEFAULT_QUIZZES_COMPLETED = 7
const DEFAULT_STREAK_DAYS = 6

function loadInitialState(): PersistedShape {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedShape>
      if (
        Array.isArray(parsed.materials) &&
        parsed.materials.length > 0 &&
        Array.isArray(parsed.quizzes) &&
        Array.isArray(parsed.classes)
      ) {
        return {
          materials: parsed.materials,
          quizzes: parsed.quizzes.map((q) => ({
            ...q,
            gameCode: q.gameCode || generateUniqueGameCode(q.modeId ?? 'pilihan-ganda'),
          })),
          classes: parsed.classes,
          quizQuestions: parsed.quizQuestions ?? {},
          readingProgress: parsed.readingProgress ?? INITIAL_PROGRESS,
          studentXp: typeof parsed.studentXp === 'number' ? parsed.studentXp : DEFAULT_STUDENT_XP,
          quizzesCompleted:
            typeof parsed.quizzesCompleted === 'number'
              ? parsed.quizzesCompleted
              : DEFAULT_QUIZZES_COMPLETED,
          streakDays:
            typeof parsed.streakDays === 'number' ? parsed.streakDays : DEFAULT_STREAK_DAYS,
          unlockedBadgeIds:
            Array.isArray(parsed.unlockedBadgeIds) && parsed.unlockedBadgeIds.length > 0
              ? parsed.unlockedBadgeIds
              : INITIAL_UNLOCKED_BADGE_IDS,
          achievementHistory:
            Array.isArray(parsed.achievementHistory) && parsed.achievementHistory.length > 0
              ? parsed.achievementHistory
              : INITIAL_ACHIEVEMENT_HISTORY,
        }
      }
    }
  } catch {
    // fallback cleanly to default seed
  }
  return {
    materials: INITIAL_MATERIALS,
    quizzes: INITIAL_QUIZZES,
    classes: INITIAL_CLASSES,
    quizQuestions: {},
    readingProgress: INITIAL_PROGRESS,
    studentXp: DEFAULT_STUDENT_XP,
    quizzesCompleted: DEFAULT_QUIZZES_COMPLETED,
    streakDays: DEFAULT_STREAK_DAYS,
    unlockedBadgeIds: INITIAL_UNLOCKED_BADGE_IDS,
    achievementHistory: INITIAL_ACHIEVEMENT_HISTORY,
  }
}

const AppDataContext = createContext<AppDataContextValue | null>(null)

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedShape>(() => loadInitialState())

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // ignore quota/private mode storage errors
    }
  }, [state])

  const createMaterial = useCallback(
    (input: {
      title: string
      description: string
      classId: string
      linkedQuizMode: QuizModeRoute
      accent?: MaterialAccent
    }) => {
      const targetClass =
        state.classes.find((c) => c.id === input.classId) ?? state.classes[0]!
      const nextIndex = state.materials.length + 1
      const slugBase = input.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
      const id = `${slugBase || 'materi'}-${Date.now().toString(36)}`
      const created: MaterialModule = {
        id,
        babLabel: `BAB ${String(nextIndex).padStart(2, '0')}`,
        classId: targetClass.id,
        className: targetClass.name,
        subject: targetClass.subject,
        status: 'Draf',
        title: input.title.trim() || `Materi Pembelajaran ${nextIndex}`,
        description:
          input.description.trim() ||
          'Modul pembelajaran terstruktur siap disusun dan dibagikan ke kelas.',
        estimatedMinutes: 15,
        orderMode: 'Sesuai urutan bab',
        accent: input.accent ?? (['blue', 'mint', 'amber', 'purple'][nextIndex % 4] as MaterialAccent),
        linkedQuizMode: input.linkedQuizMode,
        linkedQuizTitle: `Game ${MODE_DISPLAY_LABELS[input.linkedQuizMode]} • ${targetClass.subject}`,
        updatedAt: 'Baru dibuat',
        sections: [
          {
            id: `${id}-sec-1`,
            code: '01',
            shortTitle: 'Konsep Dasar',
            heading: `Pengantar ${input.title.trim() || 'Materi Baru'}`,
            summary: 'Tuliskan ringkasan singkat agar murid memahami tujuan utama materi ini.',
            content:
              'Masukkan penjelasan utama materi pembelajaran di sini secara terstruktur.\n\nKamu dapat menambahkan poin-poin penting, gambar ilustrasi, maupun video pendukung agar siswa mudah memahami konsep sebelum mengerjakan Game Quiz.',
            keyPoints: [
              'Poin penting pertama dari materi yang dipelajari.',
              'Contoh penerapan nyata dalam kehidupan atau pelajaran.',
            ],
            calloutTitle: 'Catatan Belajar',
            calloutNote: 'Pelajari materi ini perlahan lalu lanjutkan ke Game Quiz terkait.',
            mediaType: 'infografis',
            mediaTitle: 'Ilustrasi Pendukung Sub-Materi 01',
            mediaDuration: 'Materi Visual • 3 Menit',
            extraBlocks: [],
          },
        ],
      }
      setState((prev) => ({
        ...prev,
        materials: [created, ...prev.materials],
      }))
      return created
    },
    [state.classes, state.materials.length],
  )

  const updateMaterial = useCallback((id: string, patch: Partial<MaterialModule>) => {
    setState((prev) => ({
      ...prev,
      materials: prev.materials.map((m) =>
        m.id === id ? { ...m, ...patch, updatedAt: 'Baru saja disimpan' } : m,
      ),
    }))
  }, [])

  const deleteMaterial = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      materials: prev.materials.filter((m) => m.id !== id),
    }))
  }, [])

  const duplicateMaterial = useCallback(
    (id: string) => {
      const source = state.materials.find((m) => m.id === id)
      if (!source) return null
      const cloneId = `${source.id}-copy-${Date.now().toString(36)}`
      const clone: MaterialModule = {
        ...source,
        id: cloneId,
        babLabel: `BAB ${String(state.materials.length + 1).padStart(2, '0')}`,
        title: `${source.title} (Salinan)`,
        status: 'Draf',
        updatedAt: 'Baru diduplikat',
        sections: source.sections.map((s, idx) => ({
          ...s,
          id: `${cloneId}-sec-${idx + 1}`,
          keyPoints: [...s.keyPoints],
          extraBlocks: s.extraBlocks.map((b) => ({ ...b })),
        })),
      }
      setState((prev) => ({
        ...prev,
        materials: [clone, ...prev.materials],
      }))
      return clone
    },
    [state.materials],
  )

  const createQuiz = useCallback(
    (input: {
      title: string
      modeId: QuizModeRoute
      classId: string
      category: 'game' | 'class'
      questionCount: number
      durationMinutes: number
      isBlank?: boolean
    }) => {
      const targetClass =
        state.classes.find((c) => c.id === input.classId) ?? state.classes[0]!
      const gameCode = generateUniqueGameCode(input.modeId)
      const created: ManagedQuizItem = {
        id: `quiz-${input.modeId}-${Date.now().toString(36)}`,
        gameCode,
        category: input.category,
        modeId: input.modeId,
        modeLabel: input.category === 'class' ? 'KUIS KELAS' : 'MODE GAME',
        title: input.title.trim() || `Kuis ${MODE_DISPLAY_LABELS[input.modeId]}`,
        classId: targetClass.id,
        className: targetClass.name,
        subject: targetClass.subject,
        questionCount: input.isBlank ? 1 : input.questionCount,
        durationMinutes: input.durationMinutes,
        statusText: input.isBlank
          ? 'Draf • Susun soal dulu'
          : input.category === 'class'
            ? `Aktif • Kode ${gameCode}`
            : `Kode ${gameCode}`,
        statusTone: input.isBlank ? 'draft' : input.category === 'class' ? 'live' : 'draft',
        thumbnailKey:
          input.category === 'class' ? 'class-quiz' : MODE_THUMBNAIL_MAP[input.modeId],
      }
      setState((prev) => ({
        ...prev,
        quizzes: [created, ...prev.quizzes],
      }))
      return created
    },
    [state.classes],
  )

  const saveQuizQuestions = useCallback((quizId: string, data: QuizCustomQuestions) => {
    setState((prev) => ({
      ...prev,
      quizQuestions: {
        ...(prev.quizQuestions ?? {}),
        [quizId]: data,
      },
    }))
  }, [])

  const updateQuiz = useCallback((id: string, patch: Partial<ManagedQuizItem>) => {
    setState((prev) => ({
      ...prev,
      quizzes: prev.quizzes.map((q) => (q.id === id ? { ...q, ...patch } : q)),
    }))
  }, [])

  const deleteQuiz = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      quizzes: prev.quizzes.filter((q) => q.id !== id),
    }))
  }, [])

  const joinClassByCode = useCallback(
    (rawCode: string) => {
      const clean = rawCode.trim().toUpperCase()
      const found = state.classes.find((c) => c.inviteCode.toUpperCase() === clean)
      const target = found ?? state.classes[0]!
      const alreadyJoined = target.joined
      if (!alreadyJoined) {
        setState((prev) => ({
          ...prev,
          classes: prev.classes.map((c) =>
            c.id === target.id ? { ...c, joined: true, studentCount: c.studentCount + 1 } : c,
          ),
        }))
      }
      return { joinedClass: { ...target, joined: true }, alreadyJoined }
    },
    [state.classes],
  )

  const joinByCode = useCallback(
    (rawCode: string) => {
      const clean = rawCode.trim().toUpperCase()
      if (!clean) return null

      const matchedQuiz = state.quizzes.find((q) => q.gameCode.toUpperCase() === clean)
      if (matchedQuiz) {
        const baseRoute = QUIZ_MODE_PLAY_ROUTES[matchedQuiz.modeId] ?? '/play/quiz'
        return {
          kind: 'quiz' as const,
          quiz: matchedQuiz,
          playPath: `${baseRoute}?quizId=${matchedQuiz.id}`,
        }
      }

      const matchedClass = state.classes.find((c) => c.inviteCode.toUpperCase() === clean)
      if (matchedClass) {
        const alreadyJoined = matchedClass.joined
        if (!alreadyJoined) {
          setState((prev) => ({
            ...prev,
            classes: prev.classes.map((c) =>
              c.id === matchedClass.id
                ? { ...c, joined: true, studentCount: c.studentCount + 1 }
                : c,
            ),
          }))
        }
        return {
          kind: 'class' as const,
          joinedClass: { ...matchedClass, joined: true },
          alreadyJoined,
        }
      }

      return null
    },
    [state.classes, state.quizzes],
  )

  const createClass = useCallback(
    (input: { name: string; subject: string; school?: string; teacher?: string }) => {
      const slug = input.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
      const prefix = input.subject.slice(0, 3).toUpperCase().replace(/[^A-Z]/g, 'K') || 'KLS'
      const inviteCode = `${prefix}${Math.floor(10 + Math.random() * 89)}A`
      const created: AppClassItem = {
        id: `${slug || 'kelas'}-${Date.now().toString(36).slice(-4)}`,
        name: input.name.trim(),
        subject: input.subject.trim() || 'Umum',
        school: input.school?.trim() || 'SMKN 1 Cibinong',
        teacher: input.teacher?.trim() || 'Andi Pratama',
        studentCount: 1,
        inviteCode,
        joined: true,
      }
      setState((prev) => ({
        ...prev,
        classes: [created, ...prev.classes],
      }))
      return created
    },
    [],
  )

  const markSectionStudied = useCallback((materialId: string, sectionId: string) => {
    setState((prev) => {
      const current = prev.readingProgress[materialId] ?? {
        studiedSectionIds: [],
        bookmarkedSectionIds: [],
      }
      if (current.studiedSectionIds.includes(sectionId)) return prev
      return {
        ...prev,
        readingProgress: {
          ...prev.readingProgress,
          [materialId]: {
            ...current,
            studiedSectionIds: [...current.studiedSectionIds, sectionId],
          },
        },
      }
    })
  }, [])

  const toggleSectionBookmark = useCallback((materialId: string, sectionId: string) => {
    let added = false
    setState((prev) => {
      const current = prev.readingProgress[materialId] ?? {
        studiedSectionIds: [],
        bookmarkedSectionIds: [],
      }
      const exists = current.bookmarkedSectionIds.includes(sectionId)
      added = !exists
      return {
        ...prev,
        readingProgress: {
          ...prev.readingProgress,
          [materialId]: {
            ...current,
            bookmarkedSectionIds: exists
              ? current.bookmarkedSectionIds.filter((id) => id !== sectionId)
              : [...current.bookmarkedSectionIds, sectionId],
          },
        },
      }
    })
    return added
  }, [])

  const awardXp = useCallback(
    (amount: number, options?: { reason?: string; completedQuiz?: boolean }) => {
      const delta = Math.max(0, Math.round(amount))
      let summary = {
        previousXp: state.studentXp,
        newXp: state.studentXp + delta,
        leveledUp: false,
        newLevel: computeLevelInfo(state.studentXp + delta).level,
        newlyUnlockedBadges: [] as string[],
      }

      setState((prev) => {
        const prevXp = prev.studentXp
        const nextXp = prevXp + delta
        const prevLv = computeLevelInfo(prevXp).level
        const nextLvInfo = computeLevelInfo(nextXp)
        const leveledUp = nextLvInfo.level > prevLv

        const nextUnlocked = [...prev.unlockedBadgeIds]
        const addedHistory: AchievementHistoryItem[] = []
        const newlyUnlockedBadges: string[] = []

        for (const badge of PORTAL_BADGES) {
          if (!nextUnlocked.includes(badge.id) && nextXp >= badge.requiredXp) {
            nextUnlocked.push(badge.id)
            newlyUnlockedBadges.push(badge.title)
            addedHistory.unshift({
              id: `hist-${badge.id}-${Date.now()}`,
              title: badge.title,
              detail: `Badge terbuka • Mencapai ${nextXp.toLocaleString('id-ID')} XP`,
              dotColor: '#10b981',
              badgeSvg: badge.svg,
            })
          }
        }

        if (leveledUp) {
          addedHistory.unshift({
            id: `hist-lv-${nextLvInfo.level}-${Date.now()}`,
            title: `Naik ke Level ${nextLvInfo.level}`,
            detail: `${nextLvInfo.title} • ${options?.reason || 'Progres belajar aktif'}`,
            dotColor: '#246bfd',
            badgeSvg: PORTAL_BADGES[5]?.svg ?? PORTAL_BADGES[0]!.svg,
          })
        }

        summary = {
          previousXp: prevXp,
          newXp: nextXp,
          leveledUp,
          newLevel: nextLvInfo.level,
          newlyUnlockedBadges,
        }

        return {
          ...prev,
          studentXp: nextXp,
          quizzesCompleted: prev.quizzesCompleted + (options?.completedQuiz ? 1 : 0),
          unlockedBadgeIds: nextUnlocked,
          achievementHistory: [...addedHistory, ...prev.achievementHistory].slice(0, 10),
        }
      })

      return summary
    },
    [state.studentXp],
  )

  const unlockBadge = useCallback((badgeId: string) => {
    const spec = PORTAL_BADGES.find((b) => b.id === badgeId)
    if (!spec) return false
    let unlockedNow = false
    setState((prev) => {
      if (prev.unlockedBadgeIds.includes(badgeId)) return prev
      unlockedNow = true
      const nextXp = Math.max(prev.studentXp, spec.requiredXp)
      const histItem: AchievementHistoryItem = {
        id: `hist-${spec.id}-${Date.now()}`,
        title: spec.title,
        detail: `Badge terbuka • ${spec.requirementLabel}`,
        dotColor: '#10b981',
        badgeSvg: spec.svg,
      }
      return {
        ...prev,
        studentXp: nextXp,
        unlockedBadgeIds: [...prev.unlockedBadgeIds, badgeId],
        achievementHistory: [histItem, ...prev.achievementHistory].slice(0, 10),
      }
    })
    return unlockedNow
  }, [])

  const resetDemoData = useCallback(() => {
    const fresh: PersistedShape = {
      materials: INITIAL_MATERIALS,
      quizzes: INITIAL_QUIZZES,
      classes: INITIAL_CLASSES,
      quizQuestions: {},
      readingProgress: INITIAL_PROGRESS,
      studentXp: DEFAULT_STUDENT_XP,
      quizzesCompleted: DEFAULT_QUIZZES_COMPLETED,
      streakDays: DEFAULT_STREAK_DAYS,
      unlockedBadgeIds: INITIAL_UNLOCKED_BADGE_IDS,
      achievementHistory: INITIAL_ACHIEVEMENT_HISTORY,
    }
    setState(fresh)
  }, [])

  const levelInfo = computeLevelInfo(state.studentXp)

  return (
    <AppDataContext.Provider
      value={{
        materials: state.materials,
        quizzes: state.quizzes,
        classes: state.classes,
        readingProgress: state.readingProgress,
        studentXp: state.studentXp,
        quizzesCompleted: state.quizzesCompleted,
        streakDays: state.streakDays,
        unlockedBadgeIds: state.unlockedBadgeIds,
        achievementHistory: state.achievementHistory,
        levelInfo,
        awardXp,
        unlockBadge,
        createMaterial,
        updateMaterial,
        deleteMaterial,
        duplicateMaterial,
        createQuiz,
        updateQuiz,
        deleteQuiz,
        quizQuestions: state.quizQuestions ?? {},
        saveQuizQuestions,
        createClass,
        joinClassByCode,
        joinByCode,
        markSectionStudied,
        toggleSectionBookmark,
        resetDemoData,
      }}
    >
      {children}
    </AppDataContext.Provider>
  )
}

export function useAppData() {
  const ctx = useContext(AppDataContext)
  if (!ctx) {
    throw new Error('useAppData must be used inside AppDataProvider')
  }
  return ctx
}
