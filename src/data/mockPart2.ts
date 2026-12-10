export type ActivityKind = 'Materi' | 'Kuis'

export interface StudentActivityItem {
  id: string
  kind: ActivityKind
  titleLines: string[]
  className: string
  metaText: string
  progressPercent: number
  completed: boolean
  ctaLabel: string
  targetPath: string
}

export interface StudentClassItem {
  id: string
  name: string
  school: string
  teacher: string
  studentCount: number
  inviteCode: string
}

export interface ClassMaterialItem {
  id: string
  titleLines: string[]
  metaText: string
  statusText: string
  progressPercent: number
  started: boolean
}

export interface ClassQuizItem {
  id: string
  title: string
  metaText: string
  inProgress: boolean
}

export interface FlashCardItem {
  no: string
  menuTitle: string
  cardTitle: string
  subtitle: string
  phrase: string
  meaning: string
  usageNote: string
}

export interface StudentQuizQuestion {
  no: number
  typeLabel: string
  prompt: string
  options: string[]
  correctIndex: number
}

export const MOCK_STUDENT_ACTIVITIES: StudentActivityItem[] = [
  {
    id: 'kotoba-bab-2',
    kind: 'Materi',
    titleLines: ['Kotoba Irodori Nyuumon', 'Bab 2'],
    className: 'Kelas bahasa jepang',
    metaText: '8 dari 10 flash card dipelajari',
    progressPercent: 80,
    completed: false,
    ctaLabel: 'Lanjut belajar',
    targetPath: '/classes/bahasa-jepang/materi/kotoba-bab-2',
  },
  {
    id: 'salam-perkenalan',
    kind: 'Kuis',
    titleLines: ['Salam dan Perkenalan'],
    className: 'Kelas bahasa jepang',
    metaText: '10 soal • 15 menit',
    progressPercent: 30,
    completed: false,
    ctaLabel: 'Lanjutkan kuis',
    targetPath: '/classes/bahasa-jepang/kuis/salam-perkenalan',
  },
  {
    id: 'jikan-waktu',
    kind: 'Materi',
    titleLines: ['JIKAN • Mengenal Waktu'],
    className: 'Kelas bahasa jepang',
    metaText: '2 flash card tersisa',
    progressPercent: 80,
    completed: false,
    ctaLabel: 'Lanjut belajar',
    targetPath: '/classes/bahasa-jepang/materi/jikan-waktu',
  },
  {
    id: 'daily-conversation',
    kind: 'Kuis',
    titleLines: ['Daily Conversation'],
    className: 'Kelas bahasa inggris',
    metaText: 'Selesai • Nilai 90/100',
    progressPercent: 100,
    completed: true,
    ctaLabel: 'Lihat hasil',
    targetPath: '/classes/bahasa-inggris/kuis/salam-perkenalan',
  },
]

export const MOCK_STUDENT_CLASSES: StudentClassItem[] = [
  {
    id: 'bahasa-jepang',
    name: 'Kelas bahasa jepang',
    school: 'SMKN 1 Cibinong',
    teacher: 'Mai munah',
    studentCount: 32,
    inviteCode: 'JPN02A',
  },
  {
    id: 'bahasa-rusia',
    name: 'Kelas bahasa rusia',
    school: 'SMKN 1 Cibinong',
    teacher: 'Bu siti',
    studentCount: 28,
    inviteCode: 'RUS10B',
  },
  {
    id: 'bahasa-jerman',
    name: 'Kelas bahasa jerman',
    school: 'SMKN 1 Cibinong',
    teacher: 'Mak Alone',
    studentCount: 30,
    inviteCode: 'DEU04C',
  },
  {
    id: 'bahasa-china',
    name: 'Kelas bahasa China',
    school: 'SMKN 1 Cibinong',
    teacher: 'Mak Ainunih',
    studentCount: 34,
    inviteCode: 'CHN08D',
  },
  {
    id: 'bahasa-inggris',
    name: 'Kelas bahasa inggris',
    school: 'SMKN 1 Cibinong',
    teacher: 'Pak Aritsu',
    studentCount: 36,
    inviteCode: 'B7K3F9',
  },
  {
    id: 'bahasa-thailand',
    name: 'Kelas bahasa thailand',
    school: 'SMKN 1 Cibinong',
    teacher: 'Mak Asuilah',
    studentCount: 27,
    inviteCode: 'THA05E',
  },
]

export const MOCK_CLASS_MATERIALS: ClassMaterialItem[] = [
  {
    id: 'kotoba-bab-2',
    titleLines: ['Kotoba Irodori Nyuumon', 'Bab 2'],
    metaText: '10 flash card • 15 menit',
    statusText: '8 dari 10 dipelajari',
    progressPercent: 80,
    started: true,
  },
  {
    id: 'jikan-waktu',
    titleLines: ['JIKAN • Mengenal Waktu'],
    metaText: '10 flash card • 10 menit',
    statusText: '2 flash card tersisa',
    progressPercent: 80,
    started: true,
  },
  {
    id: 'aisatsu-salam',
    titleLines: ['Aisatsu • Salam Sehari-hari'],
    metaText: '8 flash card • 10 menit',
    statusText: 'Belum dipelajari',
    progressPercent: 2,
    started: false,
  },
  {
    id: 'angka-bilangan',
    titleLines: ['Angka dan Bilangan'],
    metaText: '12 flash card • 15 menit',
    statusText: 'Belum dipelajari',
    progressPercent: 2,
    started: false,
  },
]

export const MOCK_CLASS_QUIZZES: ClassQuizItem[] = [
  {
    id: 'salam-perkenalan',
    title: 'Salam dan Perkenalan',
    metaText: '10 soal • 15 menit',
    inProgress: true,
  },
  {
    id: 'kotoba-dasar',
    title: 'Kotoba • Kosakata Dasar',
    metaText: '20 soal • 20 menit',
    inProgress: false,
  },
  {
    id: 'jikan-latihan',
    title: 'JIKAN • Latihan Waktu',
    metaText: '10 soal • 10 menit',
    inProgress: false,
  },
]

export const MOCK_FLASH_CARDS: FlashCardItem[] = [
  {
    no: '01',
    menuTitle: 'Salam pagi',
    cardTitle: 'Sapaan Pagi Hari',
    subtitle: 'Ungkapan standar saat menyapa guru atau teman pada pagi hari.',
    phrase: 'Ohayou gozaimasu',
    meaning: 'Selamat pagi (sopan)',
    usageNote:
      'Gunakan “Ohayou gozaimasu” kepada guru dan orang yang lebih tua. Untuk teman akrab, cukup ucapkan “Ohayou”.',
  },
  {
    no: '02',
    menuTitle: 'Salam siang',
    cardTitle: 'Sapaan Siang Hari',
    subtitle: 'Digunakan mulai menjelang siang hingga sore hari.',
    phrase: 'Konnichiwa',
    meaning: 'Selamat siang / Halo',
    usageNote:
      'Merupakan sapaan paling umum di siang hari dan dapat dipakai untuk siapa saja dalam situasi formal maupun santai.',
  },
  {
    no: '03',
    menuTitle: 'Salam malam',
    cardTitle: 'Sapaan Malam Hari',
    subtitle: 'Dipakai ketika bertemu seseorang pada petang atau malam hari.',
    phrase: 'Konbanwa',
    meaning: 'Selamat malam',
    usageNote:
      'Jangan tertukar dengan “Oyasuminasai”. “Konbanwa” dipakai saat bertemu, bukan saat hendak berpisah atau tidur.',
  },
  {
    no: '04',
    menuTitle: 'Perkenalan diri',
    cardTitle: 'Memperkenalkan Diri',
    subtitle: 'Kalimat pembuka sebelum menyebutkan nama dan asal.',
    phrase: 'Hajimemashite',
    meaning: 'Salam kenal (pertama kali bertemu)',
    usageNote:
      'Ucapkan di awal perkenalan pertama kali, lalu akhiri perkenalan dengan “Yoroshiku onegaishimasu”.',
  },
  {
    no: '05',
    menuTitle: 'Menanyakan nama',
    cardTitle: 'Menanyakan Nama Orang Lain',
    subtitle: 'Cara sopan menanyakan nama lawan bicara.',
    phrase: 'Onamae wa nan desu ka?',
    meaning: 'Siapakah nama Anda?',
    usageNote:
      'Tambahan awalan “O-” pada “namae” membuat pertanyaan terdengar sopan saat berbicara dengan orang baru.',
  },
  {
    no: '06',
    menuTitle: 'Meminta maaf',
    cardTitle: 'Ungkapan Permintaan Maaf',
    subtitle: 'Digunakan saat melakukan kesalahan atau menyela pembicaraan.',
    phrase: 'Sumimasen',
    meaning: 'Maaf / Permisi',
    usageNote:
      'Selain untuk meminta maaf ringan, “Sumimasen” juga sering dipakai untuk memanggil pelayan atau bertanya arah.',
  },
  {
    no: '07',
    menuTitle: 'Meminta tolong',
    cardTitle: 'Meminta Bantuan dengan Sopan',
    subtitle: 'Ungkapan halus ketika memohon bantuan kepada orang lain.',
    phrase: 'Onegaishimasu',
    meaning: 'Tolong / Mohon bantuannya',
    usageNote:
      'Biasa diletakkan di akhir permintaan atau setelah menyebutkan benda yang ingin dipesan atau dibantu.',
  },
  {
    no: '08',
    menuTitle: 'Terima kasih',
    cardTitle: 'Ungkapan Terima Kasih',
    subtitle: 'Ungkapan yang bisa kamu gunakan untuk menghargai bantuan orang lain.',
    phrase: 'Arigatou gozaimasu',
    meaning: 'Terima kasih (sopan)',
    usageNote:
      'Gunakan saat berterima kasih kepada guru atau orang yang baru kamu kenal.\nUntuk teman dekat, kamu bisa mengucapkan “Arigatou”.',
  },
  {
    no: '09',
    menuTitle: 'Sampai jumpa',
    cardTitle: 'Berpamitan dengan Teman',
    subtitle: 'Digunakan saat berpisah setelah kegiatan belajar selesai.',
    phrase: 'Mata ashita',
    meaning: 'Sampai jumpa besok',
    usageNote:
      'Untuk situasi formal dengan guru, kamu bisa mengucapkan “Shitsurei shimasu” atau “Sayounara”.',
  },
  {
    no: '10',
    menuTitle: 'Latihan percakapan',
    cardTitle: 'Penutup Sapaan Lengkap',
    subtitle: 'Gabungkan salam pembuka, perkenalan singkat, dan ucapan terima kasih.',
    phrase: 'Yoroshiku onegaishimasu',
    meaning: 'Senang berkenalan / Mohon kerja samanya',
    usageNote:
      'Diucapkan sebagai penutup perkenalan maupun saat memulai kerja sama baru di kelas.',
  },
]

export const MOCK_QUIZ_QUESTIONS: StudentQuizQuestion[] = [
  {
    no: 1,
    typeLabel: 'Pilihan ganda',
    prompt: 'Apa arti dari ungkapan “Hajimemashite” saat memperkenalkan diri?',
    options: ['Sampai jumpa lagi', 'Salam kenal', 'Terima kasih banyak', 'Selamat tidur'],
    correctIndex: 1,
  },
  {
    no: 2,
    typeLabel: 'Pilihan ganda',
    prompt: 'Sapaan apa yang diucapkan saat bertemu teman pada siang hari?',
    options: ['Ohayou', 'Konbanwa', 'Konnichiwa', 'Oyasuminasai'],
    correctIndex: 2,
  },
  {
    no: 3,
    typeLabel: 'Pilihan ganda',
    prompt:
      'Apa ungkapan yang tepat untuk mengucapkan\n“Selamat pagi” secara sopan dalam bahasa Jepang?',
    options: ['Ohayou gozaimasu', 'Konbanwa', 'Oyasuminasai', 'Sayounara'],
    correctIndex: 0,
  },
  {
    no: 4,
    typeLabel: 'Pilihan ganda',
    prompt: 'Manakah ungkapan terima kasih yang sopan kepada guru?',
    options: ['Sumimasen', 'Arigatou gozaimasu', 'Sayounara', 'Konnichiwa'],
    correctIndex: 1,
  },
  {
    no: 5,
    typeLabel: 'Pilihan ganda',
    prompt: 'Ungkapan yang tepat saat menyela pembicaraan atau mengatakan “Permisi” adalah...',
    options: ['Sumimasen', 'Mata ashita', 'Ohayou', 'Konbanwa'],
    correctIndex: 0,
  },
  {
    no: 6,
    typeLabel: 'Pilihan ganda',
    prompt: 'Apa arti dari kata “Sensei” dalam percakapan kelas?',
    options: ['Murid baru', 'Guru / Pengajar', 'Buku catatan', 'Ruang kelas'],
    correctIndex: 1,
  },
  {
    no: 7,
    typeLabel: 'Pilihan ganda',
    prompt: 'Jika ingin berpamitan dan bertemu lagi keesokan hari, kita mengucapkan...',
    options: ['Mata ashita', 'Hajimemashite', 'Onamae wa', 'Ohayou'],
    correctIndex: 0,
  },
  {
    no: 8,
    typeLabel: 'Pilihan ganda',
    prompt: 'Apa sapaan yang tepat saat bertemu di malam hari?',
    options: ['Konnichiwa', 'Konbanwa', 'Arigatou', 'Onegaishimasu'],
    correctIndex: 1,
  },
  {
    no: 9,
    typeLabel: 'Pilihan ganda',
    prompt: 'Kalimat “Yoroshiku onegaishimasu” paling sering diucapkan ketika...',
    options: [
      'Menutup perkenalan diri',
      'Menanyakan jam',
      'Membeli makanan di kantin',
      'Meminta izin pulang cepat',
    ],
    correctIndex: 0,
  },
  {
    no: 10,
    typeLabel: 'Pilihan ganda',
    prompt: 'Manakah ucapan sebelum tidur dalam bahasa Jepang?',
    options: ['Ohayou gozaimasu', 'Konnichiwa', 'Oyasuminasai', 'Sumimasen'],
    correctIndex: 2,
  },
]
