export interface TeacherGameQuiz {
  id: string
  category: 'game' | 'class'
  modeLabel: string
  title: string
  meta: string
  statusText: string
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

export interface TeacherMaterialChapter {
  id: string
  babLabel: string
  className: string
  status: string
  title: string
  description: string
  meta: string
  accent: 'mint' | 'purple' | 'amber' | 'blue'
  routeId: string
}

export interface MaterialEditorSection {
  id: number
  code: string
  shortTitle: string
  heading: string
  phrase: string
  meaning: string
  audioTitle: string
  audioDuration: string
  tip: string
  illustrationLabel: string
}

export interface QuizTemplateItem {
  id: string
  title: string
  description: string
  subject: 'Matematika' | 'Bahasa' | 'IPA' | 'IPS' | 'Seni & Budaya' | 'Lainnya'
  questions: number
  minutes: number
  gradient: string
  badgeColor: string
  featured?: boolean
  createdAgo?: string
}

export interface AnalyticsActivityRow {
  id: string
  date: string
  title: string
  subject: string
  score: number
  status: 'Selesai' | 'Berlangsung'
  tone: 'blue' | 'mint' | 'purple' | 'pink' | 'teal'
}

export interface ClassQuizSummary {
  id: string
  title: string
  meta: string
  description: string
  className: string
  subject: string
  status: 'Berlangsung' | 'Terjadwal' | 'Selesai'
  submitted: number
  totalStudents: number
  progressLabel: string
  scheduleLabel: string
  averageScore?: number
  openedAt: string
  closedAt: string
  durationMinutes: number
  attemptLimit: string
}

export interface ClassQuizParticipant {
  id: string
  name: string
  initials: string
  note: string
  status: 'Selesai' | 'Mengerjakan' | 'Belum mulai'
  score: string
  submittedAt: string
  avatarTone: string
}

export interface QuestionAnalysisRow {
  number: number
  question: string
  difficulty: 'Mudah' | 'Sedang' | 'Sulit'
  correctPercent: number
  correctCount: string
  category: string
  followUp: 'Sudah dipahami' | 'Bahas kembali' | 'Perlu latihan'
  mostMissedOption: string
}

export const MOCK_TEACHER_QUIZZES: TeacherGameQuiz[] = [
  {
    id: 'pilihan-ganda',
    category: 'game',
    modeLabel: 'MODE GAME',
    title: 'Pilihan ganda',
    meta: 'Jaringan Komputer • 10 soal',
    statusText: 'Draf pribadi',
    thumbnailKey: 'multiple-choice',
  },
  {
    id: 'benar-salah',
    category: 'game',
    modeLabel: 'MODE GAME',
    title: 'Benar atau Salah',
    meta: 'Jaringan Komputer • 10 soal',
    statusText: 'Draf pribadi',
    thumbnailKey: 'true-false',
  },
  {
    id: 'isian-singkat',
    category: 'game',
    modeLabel: 'MODE GAME',
    title: 'Isian singkat',
    meta: 'Jaringan Komputer • 10 soal',
    statusText: 'Draf pribadi',
    thumbnailKey: 'short-answer',
  },
  {
    id: 'cocokkan-pasangan',
    category: 'game',
    modeLabel: 'MODE GAME',
    title: 'Cocokkan Pasangan',
    meta: 'Jaringan Komputer • 3 pasangan',
    statusText: 'Draf pribadi',
    thumbnailKey: 'matching',
  },
  {
    id: 'susun-kata',
    category: 'game',
    modeLabel: 'MODE GAME',
    title: 'Susun Kata',
    meta: 'Jaringan Komputer • 10 soal',
    statusText: 'Draf pribadi',
    thumbnailKey: 'word-order',
  },
  {
    id: 'cari-kata',
    category: 'game',
    modeLabel: 'MODE GAME',
    title: 'Cari Kata',
    meta: 'Jaringan Komputer • 6 kata',
    statusText: 'Draf pribadi',
    thumbnailKey: 'word-search',
  },
  {
    id: 'puzzle-gambar',
    category: 'game',
    modeLabel: 'MODE GAME',
    title: 'Puzzle gambar',
    meta: 'Jaringan Komputer • 20 soal',
    statusText: 'Draf pribadi',
    thumbnailKey: 'image-puzzle',
  },
  {
    id: 'kelas-salam-perkenalan',
    category: 'class',
    modeLabel: 'KUIS KELAS',
    title: 'Salam dan Perkenalan',
    meta: 'Bahasa Jepang • 10 soal • 15 menit',
    statusText: 'Berlangsung • 24 / 32 peserta',
    thumbnailKey: 'class-quiz',
  },
  {
    id: 'kelas-kotoba-dasar',
    category: 'class',
    modeLabel: 'KUIS KELAS',
    title: 'Kotoba • Kosakata Dasar',
    meta: 'Bahasa Jepang • 20 soal • 20 menit',
    statusText: 'Terjadwal • Besok, 08.00',
    thumbnailKey: 'class-quiz',
  },
  {
    id: 'kelas-jikan-waktu',
    category: 'class',
    modeLabel: 'KUIS KELAS',
    title: 'JIKAN • Latihan Waktu',
    meta: 'Bahasa Jepang • 10 soal • 10 menit',
    statusText: 'Selesai • Rata-rata 88',
    thumbnailKey: 'class-quiz',
  },
]

export const MOCK_TEACHER_MATERIALS: TeacherMaterialChapter[] = [
  {
    id: 'kotoba-bab-2',
    babLabel: 'BAB 01',
    className: 'Kelas bahasa jepang',
    status: 'Terbit',
    title: 'Kotoba Irodori Nyuumon • Bab 2',
    description: 'Ungkapan sederhana untuk percakapan sehari-hari.',
    meta: '10 flash card • 15 menit',
    accent: 'mint',
    routeId: 'kotoba-irodori-bab-2',
  },
  {
    id: 'jikan-waktu',
    babLabel: 'BAB 02',
    className: 'Kelas bahasa jepang',
    status: 'Terbit',
    title: 'JIKAN • Mengenal Waktu',
    description: 'Membaca jam dan menyebutkan waktu dengan percaya diri.',
    meta: '10 flash card • 10 menit',
    accent: 'purple',
    routeId: 'jikan-mengenal-waktu',
  },
  {
    id: 'aisatsu-salam',
    babLabel: 'BAB 03',
    className: 'Kelas bahasa jepang',
    status: 'Terbit',
    title: 'Aisatsu • Salam Sehari-hari',
    description: 'Salam pagi, siang, malam, dan perkenalan diri.',
    meta: '8 flash card • 10 menit',
    accent: 'amber',
    routeId: 'aisatsu-salam',
  },
  {
    id: 'angka-bilangan',
    babLabel: 'BAB 04',
    className: 'Kelas bahasa jepang',
    status: 'Terbit',
    title: 'Angka dan Bilangan',
    description: 'Kenali angka dan gunakan dalam percakapan.',
    meta: '12 flash card • 15 menit',
    accent: 'blue',
    routeId: 'angka-bilangan',
  },
]

export const MOCK_EDITOR_SECTIONS: MaterialEditorSection[] = [
  {
    id: 1,
    code: '01',
    shortTitle: 'Salam pagi',
    heading: 'Sapaan Pagi Hari',
    phrase: 'Ohayou gozaimasu — Selamat pagi (sopan)',
    meaning: 'Digunakan kepada guru, senior, atau orang yang lebih tua saat pagi hari hingga pukul 10.00.',
    audioTitle: 'Contoh pelafalan Ohayou gozaimasu',
    audioDuration: 'Video • 01:45',
    tip: 'Ucapkan dengan nada hangat dan sedikit membungkuk.',
    illustrationLabel: 'Ilustrasi sapaan • ohayou.svg',
  },
  {
    id: 2,
    code: '02',
    shortTitle: 'Salam siang',
    heading: 'Sapaan Siang Hari',
    phrase: 'Konnichiwa — Selamat siang / Halo',
    meaning: 'Digunakan mulai menjelang tengah hari hingga matahari terbenam dalam situasi formal maupun kasual.',
    audioTitle: 'Contoh pelafalan Konnichiwa',
    audioDuration: 'Video • 01:20',
    tip: 'Biasanya tidak dipakai kepada anggota keluarga di rumah.',
    illustrationLabel: 'Ilustrasi sapaan • konnichiwa.svg',
  },
  {
    id: 3,
    code: '03',
    shortTitle: 'Salam malam',
    heading: 'Sapaan Malam Hari',
    phrase: 'Konbanwa — Selamat malam',
    meaning: 'Digunakan saat bertemu seseorang di malam hari setelah matahari terbenam.',
    audioTitle: 'Contoh pelafalan Konbanwa',
    audioDuration: 'Video • 01:30',
    tip: 'Bedakan dengan Oyasuminasai yang bermakna selamat tidur/istirahat.',
    illustrationLabel: 'Ilustrasi sapaan • konbanwa.svg',
  },
  {
    id: 4,
    code: '04',
    shortTitle: 'Perkenalan diri',
    heading: 'Memperkenalkan Diri',
    phrase: 'Hajimemashite — Salam kenal',
    meaning: 'Kalimat pembuka saat pertama kali memperkenalkan diri sebelum menyebutkan nama.',
    audioTitle: 'Contoh perkenalan diri lengkap',
    audioDuration: 'Video • 02:10',
    tip: 'Akhiri perkenalan dengan "Yoroshiku onegaishimasu".',
    illustrationLabel: 'Ilustrasi percakapan • jikoshoukai.svg',
  },
  {
    id: 5,
    code: '05',
    shortTitle: 'Menanyakan nama',
    heading: 'Menanyakan Nama Orang Lain',
    phrase: 'O-namae wa nan desu ka? — Siapa nama Anda?',
    meaning: 'Tambahan awalan "O-" membuat pertanyaan terasa sopan saat ditujukan ke lawan bicara baru.',
    audioTitle: 'Dialog tanya jawab nama',
    audioDuration: 'Video • 01:55',
    tip: 'Jangan memakai awalan "O-" saat menyebutkan nama diri sendiri.',
    illustrationLabel: 'Ilustrasi dialog • onamae.svg',
  },
  {
    id: 6,
    code: '06',
    shortTitle: 'Meminta maaf',
    heading: 'Ungkapan Meminta Maaf',
    phrase: 'Sumimasen / Gomen nasai — Permisi / Maaf',
    meaning: 'Sumimasen juga sering digunakan untuk meminta perhatian pelayan atau guru secara sopan.',
    audioTitle: 'Perbedaan Sumimasen vs Gomen nasai',
    audioDuration: 'Video • 02:04',
    tip: 'Gunakan Sumimasen saat di tempat umum atau kelas.',
    illustrationLabel: 'Ilustrasi etika • sumimasen.svg',
  },
  {
    id: 7,
    code: '07',
    shortTitle: 'Meminta tolong',
    heading: 'Meminta Bantuan dengan Sopan',
    phrase: 'Onegaishimasu — Tolong / Mohon bantuannya',
    meaning: 'Dipakai saat meminta tolong seseorang atau saat memesan barang/makanan.',
    audioTitle: 'Pelafalan Onegaishimasu',
    audioDuration: 'Video • 01:40',
    tip: 'Dapat digabungkan dengan kata benda + "o onegaishimasu".',
    illustrationLabel: 'Ilustrasi percakapan • onegaishimasu.svg',
  },
  {
    id: 8,
    code: '08',
    shortTitle: 'Terima kasih',
    heading: 'Ungkapan Terima Kasih',
    phrase: 'Arigatou gozaimasu — Terima kasih (sopan)',
    meaning: 'Gunakan saat berterima kasih kepada guru atau orang yang baru kamu kenal. Untuk teman dekat, ucapkan “Arigatou”.',
    audioTitle: 'Contoh pengucapan',
    audioDuration: 'Video • 02:18',
    tip: 'Saat menerima bantuan, gunakan ungkapan ini sambil sedikit membungkukkan badan.',
    illustrationLabel: 'Ilustrasi percakapan • terima-kasih.svg',
  },
  {
    id: 9,
    code: '09',
    shortTitle: 'Sampai jumpa',
    heading: 'Ucapan Perpisahan',
    phrase: 'Mata ashita / Ja mata — Sampai jumpa besok',
    meaning: 'Cocok diucapkan ke teman sekelas setelah jam pelajaran berakhir.',
    audioTitle: 'Contoh ungkapan perpisahan',
    audioDuration: 'Video • 01:35',
    tip: 'Untuk guru, gunakan "Shitsurei shimasu" saat meninggalkan ruangan.',
    illustrationLabel: 'Ilustrasi kelas • mata-ashita.svg',
  },
  {
    id: 10,
    code: '10',
    shortTitle: 'Latihan percakapan',
    heading: 'Simulasi Dialog Kelas',
    phrase: 'Konbanwa, Mai-san! — Genki desu ka?',
    meaning: 'Rangkaian percakapan gabungan salam pagi/siang/malam, perkenalan, dan ucapan terima kasih.',
    audioTitle: 'Rekaman dialog penuh Bab 2',
    audioDuration: 'Video • 03:05',
    tip: 'Ajak siswa berlatih berpasangan selama 5 menit setelah membaca bagian ini.',
    illustrationLabel: 'Ilustrasi praktik • dialog-bab2.svg',
  },
]

export const MOCK_QUIZ_TEMPLATES: QuizTemplateItem[] = [
  {
    id: 'operasi-hitung-dasar',
    title: 'Operasi Hitung Dasar',
    description: 'Latihan penjumlahan, pengurangan, perkalian, dan pembagian.',
    subject: 'Matematika',
    questions: 10,
    minutes: 15,
    gradient: 'linear-gradient(135deg, #316aff 0%, #6d91ff 100%)',
    badgeColor: '#2d64ff',
    featured: true,
    createdAgo: 'Dibuat 2 jam yang lalu',
  },
  {
    id: 'kata-berimbuhan',
    title: 'Kata Berimbuhan',
    description: 'Kenali kata dasar dan imbuhan dalam bahasa Indonesia.',
    subject: 'Bahasa',
    questions: 10,
    minutes: 17,
    gradient: 'linear-gradient(135deg, #7958ec 0%, #6d91ff 100%)',
    badgeColor: '#7c5cfc',
    featured: true,
    createdAgo: 'Dibuat 5 jam yang lalu',
  },
  {
    id: 'bagian-tumbuhan',
    title: 'Bagian Tumbuhan',
    description: 'Pelajari bagian-bagian tumbuhan dan fungsinya.',
    subject: 'IPA',
    questions: 10,
    minutes: 13,
    gradient: 'linear-gradient(135deg, #20afa7 0%, #6d91ff 100%)',
    badgeColor: '#172977',
    featured: true,
    createdAgo: 'Dibuat 1 hari yang lalu',
  },
  {
    id: 'kenampakan-alam',
    title: 'Kenampakan Alam Indonesia',
    description: 'Mengenal berbagai kenampakan alam di Indonesia.',
    subject: 'IPS',
    questions: 10,
    minutes: 12,
    gradient: 'linear-gradient(135deg, #e5a13e 0%, #6d91ff 100%)',
    badgeColor: '#e8a100',
    featured: true,
    createdAgo: 'Dibuat 1 hari yang lalu',
  },
  {
    id: 'bangun-datar',
    title: 'Bangun Datar',
    description: 'Hitung keliling dan luas persegi, segitiga, serta lingkaran.',
    subject: 'Matematika',
    questions: 10,
    minutes: 13,
    gradient: 'linear-gradient(135deg, #316aff 0%, #6d91ff 100%)',
    badgeColor: '#2d64ff',
  },
  {
    id: 'teks-deskripsi',
    title: 'Teks Deskripsi',
    description: 'Identifikasi ciri kebahasaan dan struktur teks deskripsi.',
    subject: 'Bahasa',
    questions: 6,
    minutes: 3,
    gradient: 'linear-gradient(135deg, #7958ec 0%, #6d91ff 100%)',
    badgeColor: '#7c5cfc',
  },
  {
    id: 'sistem-pencernaan',
    title: 'Sistem Pencernaan',
    description: 'Urutan organ pencernaan manusia serta enzim yang berperan.',
    subject: 'IPA',
    questions: 13,
    minutes: 10,
    gradient: 'linear-gradient(135deg, #20afa7 0%, #6d91ff 100%)',
    badgeColor: '#172977',
  },
  {
    id: 'peta-dan-kompas',
    title: 'Peta dan Kompas',
    description: 'Membaca skala peta, simbol geografis, dan arah mata angin.',
    subject: 'IPS',
    questions: 8,
    minutes: 5,
    gradient: 'linear-gradient(135deg, #e5a13e 0%, #6d91ff 100%)',
    badgeColor: '#e8a100',
  },
]

export const MOCK_ANALYTICS_TREND = [
  { label: '10 Okt', score: 66, completion: 80 },
  { label: '11 Okt', score: 74, completion: 86 },
  { label: '12 Okt', score: 85, completion: 92 },
  { label: '13 Okt', score: 77, completion: 90 },
  { label: '14 Okt', score: 91, completion: 96 },
  { label: '15 Okt', score: 90, completion: 98 },
  { label: '16 Okt', score: 94, completion: 100 },
]

export const MOCK_SUBJECT_PERFORMANCE = [
  { subject: 'Matematika', percent: 92, color: '#2b7fff' },
  { subject: 'IPA', percent: 88, color: '#2ec4b6' },
  { subject: 'Bahasa Indonesia', percent: 84, color: '#ff9f43' },
  { subject: 'Bahasa Inggris', percent: 80, color: '#ff6b81' },
  { subject: 'IPS', percent: 76, color: '#54c8f0' },
]

export const MOCK_ANALYTICS_ACTIVITIES: AnalyticsActivityRow[] = [
  {
    id: 'act-1',
    date: '16 Okt 2025',
    title: 'Operasi Hitung Campuran',
    subject: 'Matematika',
    score: 90,
    status: 'Selesai',
    tone: 'blue',
  },
  {
    id: 'act-2',
    date: '15 Okt 2025',
    title: 'Sistem Pencernaan Manusia',
    subject: 'IPA',
    score: 88,
    status: 'Selesai',
    tone: 'mint',
  },
  {
    id: 'act-3',
    date: '14 Okt 2025',
    title: 'Teks Deskripsi',
    subject: 'Bahasa Indonesia',
    score: 85,
    status: 'Selesai',
    tone: 'purple',
  },
  {
    id: 'act-4',
    date: '13 Okt 2025',
    title: 'Past Tense',
    subject: 'Bahasa Inggris',
    score: 80,
    status: 'Selesai',
    tone: 'pink',
  },
  {
    id: 'act-5',
    date: '12 Okt 2025',
    title: 'Keragaman Budaya Indonesia',
    subject: 'IPS',
    score: 75,
    status: 'Selesai',
    tone: 'teal',
  },
]

export const MOCK_CLASS_QUIZZES: ClassQuizSummary[] = [
  {
    id: 'salam-perkenalan',
    title: 'Salam dan Perkenalan',
    meta: '10 soal • 15 menit • Bahasa Jepang',
    description: 'Salam pagi, perkenalan diri, dan sapaan sehari-hari.',
    className: 'Kelas bahasa jepang',
    subject: 'Bahasa Jepang',
    status: 'Berlangsung',
    submitted: 24,
    totalStudents: 32,
    progressLabel: '75% sudah mengumpulkan',
    scheduleLabel: 'Hari ini, 08.00–15.00',
    averageScore: 82,
    openedAt: 'Hari ini, 08.00',
    closedAt: 'Hari ini, 15.00',
    durationMinutes: 15,
    attemptLimit: '1 kali pengerjaan',
  },
  {
    id: 'kotoba-kosakata',
    title: 'Kotoba • Kosakata Dasar',
    meta: '20 soal • 20 menit • Bahasa Jepang',
    description: 'Latihan kosakata dasar untuk percakapan sehari-hari.',
    className: 'Kelas bahasa jepang',
    subject: 'Bahasa Jepang',
    status: 'Terjadwal',
    submitted: 0,
    totalStudents: 32,
    progressLabel: 'Dibuka sesuai jadwal',
    scheduleLabel: 'Besok, 08.00–09.00',
    openedAt: 'Besok, 08.00',
    closedAt: 'Besok, 09.00',
    durationMinutes: 20,
    attemptLimit: '1 kali pengerjaan',
  },
  {
    id: 'jikan-waktu',
    title: 'JIKAN • Latihan Waktu',
    meta: '10 soal • 10 menit • Bahasa Jepang',
    description: 'Latihan membaca dan menyebutkan waktu.',
    className: 'Kelas bahasa jepang',
    subject: 'Bahasa Jepang',
    status: 'Selesai',
    submitted: 32,
    totalStudents: 32,
    progressLabel: '100% sudah mengumpulkan',
    scheduleLabel: '10 Okt 2025, 10.00',
    averageScore: 88,
    openedAt: '10 Okt 2025, 08.00',
    closedAt: '10 Okt 2025, 10.00',
    durationMinutes: 10,
    attemptLimit: '2 kali pengerjaan',
  },
]

export const MOCK_CLASS_QUIZ_PARTICIPANTS: ClassQuizParticipant[] = [
  {
    id: 'm1',
    name: 'Alya Putri',
    initials: 'AP',
    note: 'Lihat perkembangan →',
    status: 'Selesai',
    score: '90',
    submittedAt: '08.14',
    avatarTone: 'bg-[#e2f7ee] text-[#00836d]',
  },
  {
    id: 'm2',
    name: 'Bima Saputra',
    initials: 'BS',
    note: 'Pengumpulan selesai',
    status: 'Selesai',
    score: '80',
    submittedAt: '08.17',
    avatarTone: 'bg-[#e8f1ff] text-[#246bfd]',
  },
  {
    id: 'm3',
    name: 'Citra Lestari',
    initials: 'CL',
    note: 'Pengumpulan selesai',
    status: 'Selesai',
    score: '70',
    submittedAt: '08.19',
    avatarTone: 'bg-[#f1eaff] text-[#6a44e6]',
  },
  {
    id: 'm4',
    name: 'Dimas Pratama',
    initials: 'DP',
    note: 'Sedang mengerjakan',
    status: 'Mengerjakan',
    score: '—',
    submittedAt: 'Sedang berlangsung',
    avatarTone: 'bg-[#e9f0ff] text-[#2866ff]',
  },
  {
    id: 'm5',
    name: 'Eka Rahma',
    initials: 'ER',
    note: 'Belum mengerjakan',
    status: 'Belum mulai',
    score: '—',
    submittedAt: 'Belum mengumpulkan',
    avatarTone: 'bg-[#f3f4fa] text-[#66739d]',
  },
]

export const MOCK_QUESTION_ANALYSIS: QuestionAnalysisRow[] = [
  {
    number: 1,
    question: 'Ungkapan salam pagi yang sopan dalam bahasa Jepang',
    difficulty: 'Mudah',
    correctPercent: 90,
    correctCount: '22 / 24 murid',
    category: 'Pengetahuan',
    followUp: 'Sudah dipahami',
    mostMissedOption: 'B. Konbanwa (2 murid)',
  },
  {
    number: 2,
    question: 'Urutan memperkenalkan diri menggunakan Hajimemashite',
    difficulty: 'Sedang',
    correctPercent: 78,
    correctCount: '19 / 24 murid',
    category: 'Pemahaman',
    followUp: 'Bahas kembali',
    mostMissedOption: 'C. Sumimasen (4 murid)',
  },
  {
    number: 3,
    question: 'Perbedaan Konbanwa dan Oyasuminasai pada malam hari',
    difficulty: 'Sedang',
    correctPercent: 62,
    correctCount: '15 / 24 murid',
    category: 'Penalaran',
    followUp: 'Perlu latihan',
    mostMissedOption: 'A. Oyasuminasai (7 murid)',
  },
  {
    number: 4,
    question: 'Lengkapi kalimat perpisahan: "Mata ___, besok bertemu lagi"',
    difficulty: 'Mudah',
    correctPercent: 88,
    correctCount: '21 / 24 murid',
    category: 'Pemahaman',
    followUp: 'Sudah dipahami',
    mostMissedOption: 'D. Konnichiwa (2 murid)',
  },
  {
    number: 5,
    question: 'Situasi penggunaan partikel formal "-gozaimasu"',
    difficulty: 'Sedang',
    correctPercent: 70,
    correctCount: '17 / 24 murid',
    category: 'Pengetahuan',
    followUp: 'Bahas kembali',
    mostMissedOption: 'C. Hanya untuk teman dekat (5 murid)',
  },
]
