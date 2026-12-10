export interface TestimonialItem {
  id: string
  initials: string
  avatarBg: string
  name: string
  role: string
  quote: string
  tag: string
}

export interface FaqItem {
  id: string
  question: string
  answer: string
}

export interface SessionParticipant {
  no: number
  name: string
  status: 'Mengerjakan' | 'Selesai' | 'Belum bergabung'
  score: string
  startedAt: string
}

export interface SampleQuestion {
  no: number
  question: string
  options: string[]
  correctIndex: number
}

export const LANDING_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'nadia',
    initials: 'NA',
    avatarBg: 'bg-[#edf3ff]',
    name: 'Nadia A.',
    role: 'Siswa SMA',
    quote:
      '“Biasanya cepat bosan pas latihan soal. Di Brainwall, kuis dan poinnya bikin aku pengin coba lagi sampai paham.”',
    tag: 'Kuis interaktif',
  },
  {
    id: 'rafi',
    initials: 'RF',
    avatarBg: 'bg-[#eaf8f6]',
    name: 'Rafi F.',
    role: 'Siswa SMP',
    quote:
      '“Naik level sambil belajar itu seru! Leaderboard bikin aku dan teman-teman saling menyemangati.”',
    tag: 'Poin & leaderboard',
  },
  {
    id: 'dina',
    initials: 'DP',
    avatarBg: 'bg-[#fff6e5]',
    name: 'Dina P.',
    role: 'Guru',
    quote:
      '“Kuis interaktif bikin latihan di kelas terasa lebih hidup. Siswa jadi lebih antusias ikut menjawab.”',
    tag: 'Belajar di kelas',
  },
  {
    id: 'alya',
    initials: 'AK',
    avatarBg: 'bg-[#edf3ff]',
    name: 'Alya K.',
    role: 'Mahasiswa',
    quote:
      '“Modul materi yang terstruktur membantu aku paham konsep penting sebelum masuk ke tantangan gamenya.”',
    tag: 'Materi Terstruktur',
  },
  {
    id: 'bima',
    initials: 'BP',
    avatarBg: 'bg-[#eaf8f6]',
    name: 'Bima P.',
    role: 'Siswa SMA',
    quote:
      '“Dari dashboard, aku bisa lihat progres dan tahu bagian mana yang perlu kulatih lagi. Belajar jadi lebih terarah.”',
    tag: 'Pantau progres',
  },
  {
    id: 'sari',
    initials: 'SM',
    avatarBg: 'bg-[#fff6e5]',
    name: 'Sari M.',
    role: 'Pembelajar mandiri',
    quote:
      '“Materi dan kuisnya bikin aku lebih konsisten latihan. Rasanya menyenangkan saat bisa melewati tantangan baru.”',
    tag: 'Belajar fleksibel',
  },
]

export const LANDING_FAQS: FaqItem[] = [
  {
    id: 'what-is',
    question: 'Apa itu Brainwall dan untuk siapa platform ini?',
    answer:
      'Brainwall adalah platform pembelajaran interaktif yang menggabungkan materi, kuis, dan gamifikasi. Cocok untuk siswa, guru, dan siapa saja yang ingin belajar dengan cara yang lebih seru.',
  },
  {
    id: 'how-to-start',
    question: 'Bagaimana cara mulai belajar di Brainwall?',
    answer:
      'Siswa bisa langsung gabung ke sesi kelas menggunakan kode 6 karakter atau tautan dari guru, sedangkan guru cukup mendaftar akun gratis untuk membuat kuis dan membuka sesi kelas.',
  },
  {
    id: 'why-fun',
    question: 'Apa yang membuat belajar di Brainwall terasa seru?',
    answer:
      'Satu set materi bisa dimainkan dalam berbagai mode game interaktif lengkap dengan poin, umpan balik instan, dan papan peringkat yang mendorong semangat belajar.',
  },
  {
    id: 'track-progress',
    question: 'Bagaimana cara melihat perkembangan belajar saya?',
    answer:
      'Guru dapat memantau progres siswa secara real-time di dasbor sesi aktif dan mengunduh laporan hasil, sementara siswa dapat melihat skor serta peringkat setelah menyelesaikan aktivitas.',
  },
  {
    id: 'materi-vs-quiz',
    question: 'Apa dua fitur utama di dalam platform Brainwall?',
    answer:
      'Brainwall memiliki dua wadah utama yang saling terhubung: (1) Wadah Materi Pembelajaran untuk membaca modul, rangkuman, poin kunci, dan media belajar per bab, serta (2) Wadah Game Quiz Soal dengan 7 mode permainan interaktif lengkap dengan poin dan papan peringkat.',
  },
]

export const FOOTER_COLUMNS = [
  {
    title: 'Matematika',
    links: [
      'Aljabar',
      'Probabilitas dan Statistik',
      'Aritmatika dan Teori Bilangan',
      'Trigonometri',
      'Kalkulus',
      'Geometri',
    ],
  },
  {
    title: 'Pengetahuan Alam',
    links: ['Fisika', 'Kimia', 'Biologi', 'Satuan dan Pengukuran'],
  },
  {
    title: 'Ilmu Sosial',
    links: ['Sejarah', 'Geografi', 'Ekonomi', 'Kewarganegaraan'],
  },
  {
    title: 'Dukungan',
    links: [
      'Cara mulai belajar',
      'Pusat bantuan',
      'Pertanyaan umum',
      'Tentang Brainwall',
      'Hubungi kami',
    ],
  },
]

export const MOCK_SESSION_PARTICIPANTS: SessionParticipant[] = [
  { no: 1, name: 'Budi Santoso', status: 'Mengerjakan', score: '-', startedAt: '10:24' },
  { no: 2, name: 'Siti Nurhaliza', status: 'Mengerjakan', score: '-', startedAt: '10:26' },
  { no: 3, name: 'Rina Amelia', status: 'Selesai', score: '90%', startedAt: '10:28' },
  { no: 4, name: 'Dimas Setiawan', status: 'Mengerjakan', score: '-', startedAt: '10:30' },
  { no: 5, name: 'Ayu Lestari', status: 'Belum bergabung', score: '-', startedAt: '-' },
  { no: 6, name: 'Fajar Ramadhan', status: 'Mengerjakan', score: '-', startedAt: '10:31' },
  { no: 7, name: 'Nadia Kusuma', status: 'Belum bergabung', score: '-', startedAt: '-' },
  { no: 8, name: 'Galih Pratama', status: 'Mengerjakan', score: '-', startedAt: '10:32' },
  { no: 9, name: 'Putri Maharani', status: 'Belum bergabung', score: '-', startedAt: '-' },
  { no: 10, name: 'Rafi Hidayat', status: 'Belum bergabung', score: '-', startedAt: '-' },
]

export const MOCK_SAMPLE_QUESTIONS: SampleQuestion[] = [
  {
    no: 1,
    question: 'Sumber energi manakah yang termasuk energi terbarukan ramah lingkungan?',
    options: ['Batu bara', 'Energi surya (matahari)', 'Minyak bumi', 'Gas alam'],
    correctIndex: 1,
  },
  {
    no: 2,
    question: 'Alat yang digunakan untuk mengubah energi angin menjadi energi listrik adalah...',
    options: ['Panel surya', 'Turbin angin', 'Akumulator', 'Transformator'],
    correctIndex: 1,
  },
  {
    no: 3,
    question: 'Keuntungan utama penggunaan Pembangkit Listrik Tenaga Air (PLTA) adalah...',
    options: [
      'Menghasilkan emisi karbon tinggi',
      'Sumber air terus berputar dalam siklus hidrologi',
      'Memerlukan bahan bakar fosil',
      'Hanya bekerja di malam hari',
    ],
    correctIndex: 1,
  },
]
