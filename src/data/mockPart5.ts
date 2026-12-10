import act01Img from '@/assets/portal/act-01.png'
import act02Img from '@/assets/portal/act-02.png'
import act03Img from '@/assets/portal/act-03.png'
import act04Img from '@/assets/portal/act-04.png'
import act05Img from '@/assets/portal/act-05.png'
import act06Img from '@/assets/portal/act-06.png'
import act07Img from '@/assets/portal/act-07.png'
import act08Img from '@/assets/portal/act-08.png'
import actBookCoralSvg from '@/assets/portal/icons/act-book-coral.svg'
import actTrophyGreenSvg from '@/assets/portal/icons/act-trophy-green.svg'
import catBahasaIndonesiaSvg from '@/assets/portal/icons/cat-bahasa-indonesia.svg'
import catBahasaInggrisSvg from '@/assets/portal/icons/cat-bahasa-inggris.svg'
import catIpaSvg from '@/assets/portal/icons/cat-ipa.svg'
import catIpsSvg from '@/assets/portal/icons/cat-ips.svg'
import catMatematikaSvg from '@/assets/portal/icons/cat-matematika.svg'
import catOlahragaSvg from '@/assets/portal/icons/cat-olahraga.svg'
import catPengetahuanUmumSvg from '@/assets/portal/icons/cat-pengetahuan-umum.svg'
import catSejarahSvg from '@/assets/portal/icons/cat-sejarah.svg'
import catSeniBudayaSvg from '@/assets/portal/icons/cat-seni-budaya.svg'
import catTeknologiSvg from '@/assets/portal/icons/cat-teknologi.svg'
import gameBattleQuizSvg from '@/assets/portal/icons/game-battle-quiz.svg'
import gameKuisStandarSvg from '@/assets/portal/icons/game-kuis-standar.svg'
import gamePuzzleQuizSvg from '@/assets/portal/icons/game-puzzle-quiz.svg'
import gameShowdownSvg from '@/assets/portal/icons/game-showdown.svg'
import gameSpinAnswerSvg from '@/assets/portal/icons/game-spin-answer.svg'
import kpiCheckSvg from '@/assets/portal/icons/kpi-check.svg'
import kpiPeopleSvg from '@/assets/portal/icons/kpi-people.svg'
import kpiStarSvg from '@/assets/portal/icons/kpi-star.svg'
import kpiTrophySvg from '@/assets/portal/icons/kpi-trophy.svg'
import kpiWaveBlueSvg from '@/assets/portal/icons/kpi-wave-blue.svg'
import kpiWaveGreenSvg from '@/assets/portal/icons/kpi-wave-green.svg'
import kpiWavePurpleSvg from '@/assets/portal/icons/kpi-wave-purple.svg'
import kpiWaveYellowSvg from '@/assets/portal/icons/kpi-wave-yellow.svg'
import recBahasaSvg from '@/assets/portal/icons/rec-bahasa.svg'
import recIpaSvg from '@/assets/portal/icons/rec-ipa.svg'
import recIpsSvg from '@/assets/portal/icons/rec-ips.svg'
import recMatematikaSvg from '@/assets/portal/icons/rec-matematika.svg'
import badgeChampionSvg from '@/assets/portal/badge-champion.svg'
import badgeFastThinkerSvg from '@/assets/portal/badge-fast-thinker.svg'
import badgeFirstQuizSvg from '@/assets/portal/badge-first-quiz.svg'
import badgePerfectScoreSvg from '@/assets/portal/badge-perfect-score.svg'
import badgeQuizExpertSvg from '@/assets/portal/badge-quiz-expert.svg'
import badgeQuizMasterSvg from '@/assets/portal/badge-quiz-master.svg'
import badgeStreakMasterSvg from '@/assets/portal/badge-streak-master.svg'
import badgeTopLearnerSvg from '@/assets/portal/badge-top-learner.svg'

export interface StudentActivityCard {
  id: string
  title: string
  subject: string
  description: string
  duration: string
  rating?: string
  gameType: string
  level: string
  image: string
  featured?: boolean
}

export const PORTAL_ACTIVITY_CARDS: StudentActivityCard[] = [
  {
    id: 'act-1',
    title: 'Teka-Teki Bahasa Indonesia',
    subject: 'Bahasa Indonesia',
    description: 'Uji pemahamanmu tentang kosakata dan tata bahasa.',
    duration: '8 menit',
    rating: '4.7 (5.8K)',
    gameType: 'Kuis Standar',
    level: 'Dasar',
    image: act01Img,
    featured: true,
  },
  {
    id: 'act-2',
    title: 'Operasi Hitung Campuran',
    subject: 'Matematika',
    description: 'Latihan soal operasi hitung campuran dengan tingkat kesulitan sedang.',
    duration: '10 menit',
    gameType: 'Battle Quiz',
    level: 'Menengah',
    image: act02Img,
    featured: true,
  },
  {
    id: 'act-3',
    title: 'Sistem Pencernaan Manusia',
    subject: 'IPA',
    description: 'Kenali organ pencernaan dan fungsinya dengan cara yang menyenangkan.',
    duration: '12 menit',
    gameType: 'Showdown',
    level: 'Menengah',
    image: act03Img,
    featured: true,
  },
  {
    id: 'act-4',
    title: 'Simple Present Tense',
    subject: 'Bahasa Inggris',
    description: 'Latihan penggunaan simple present tense dalam kalimat bahasa Inggris.',
    duration: '14 menit',
    gameType: 'Spin & Answer',
    level: 'Dasar',
    image: act04Img,
    featured: true,
  },
  {
    id: 'act-5',
    title: 'Pecahan Sederhana',
    subject: 'Matematika',
    description: 'Kenali dan pahami pecahan sederhana dengan mudah.',
    duration: '13 menit',
    gameType: 'Puzzle Quiz',
    level: 'Dasar',
    image: act05Img,
  },
  {
    id: 'act-6',
    title: 'Gaya dan Gerak',
    subject: 'IPA',
    description: 'Pelajari konsep gaya dan gerak dalam kehidupan sehari-hari.',
    duration: '16 menit',
    gameType: 'Showdown',
    level: 'Menengah',
    image: act06Img,
  },
  {
    id: 'act-7',
    title: 'Negara di Dunia',
    subject: 'IPS',
    description: 'Kenali negara-negara di dunia beserta benderanya.',
    duration: '14 menit',
    gameType: 'Battle Quiz',
    level: 'Dasar',
    image: act07Img,
  },
  {
    id: 'act-8',
    title: 'Unsur Seni Rupa',
    subject: 'Seni Budaya',
    description: 'Kenali unsur dan prinsip seni rupa dengan contoh menarik.',
    duration: '13 menit',
    gameType: 'Puzzle Quiz',
    level: 'Dasar',
    image: act08Img,
  },
]

export const PORTAL_CATEGORIES = [
  { id: 'mat', label: 'Matematika', bg: '#eaf3ff', color: '#246bfd', icon: catMatematikaSvg },
  {
    id: 'ind',
    label: 'Bahasa Indonesia',
    bg: '#def6f0',
    color: '#17b888',
    icon: catBahasaIndonesiaSvg,
  },
  {
    id: 'eng',
    label: 'Bahasa Inggris',
    bg: '#fff4d6',
    color: '#e5a319',
    icon: catBahasaInggrisSvg,
  },
  { id: 'ipa', label: 'IPA', bg: '#fce7ea', color: '#ee5b68', icon: catIpaSvg },
  { id: 'ips', label: 'IPS', bg: '#eaf3ff', color: '#246bfd', icon: catIpsSvg },
  { id: 'sej', label: 'Sejarah', bg: '#fce7ea', color: '#ee5b68', icon: catSejarahSvg },
  { id: 'seni', label: 'Seni Budaya', bg: '#fff4d6', color: '#e5a319', icon: catSeniBudayaSvg },
  { id: 'or', label: 'Olahraga', bg: '#def6f0', color: '#17b888', icon: catOlahragaSvg },
  { id: 'tek', label: 'Teknologi', bg: '#eaf3ff', color: '#246bfd', icon: catTeknologiSvg },
  {
    id: 'umum',
    label: 'Pengetahuan Umum',
    bg: '#fce7ea',
    color: '#ee5b68',
    icon: catPengetahuanUmumSvg,
  },
] as const

export const PORTAL_GAME_TYPES = [
  {
    id: 'kuis',
    name: 'Kuis Standar',
    desc: 'Pilihan ganda klasik',
    bg: '#246bfc',
    icon: gameKuisStandarSvg,
  },
  {
    id: 'battle',
    name: 'Battle Quiz',
    desc: 'Duel cepat berdua',
    bg: '#f4b942',
    icon: gameBattleQuizSvg,
  },
  {
    id: 'showdown',
    name: 'Showdown',
    desc: 'Kompetisi kelas seru',
    bg: '#1649b8',
    icon: gameShowdownSvg,
  },
  {
    id: 'puzzle',
    name: 'Puzzle Quiz',
    desc: 'Susun dan tebak kata',
    bg: '#17b888',
    icon: gamePuzzleQuizSvg,
  },
  {
    id: 'spin',
    name: 'Spin & Answer',
    desc: 'Putar roda, jawab soal',
    bg: '#ee5b68',
    icon: gameSpinAnswerSvg,
  },
] as const

export const PORTAL_RECOMMENDATIONS = [
  {
    title: 'Matematika Seru!',
    meta: 'Matematika · Mudah',
    color: '#246bfc',
    icon: recMatematikaSvg,
    subject: 'Matematika',
  },
  {
    title: 'Jelajahi Dunia',
    meta: 'IPS · Sedang',
    color: '#17b888',
    icon: recIpsSvg,
    subject: 'IPS',
  },
  {
    title: 'Eksperimen Sains',
    meta: 'IPA · Mudah',
    color: '#f4b942',
    icon: recIpaSvg,
    subject: 'IPA',
  },
  {
    title: 'Teka-Teki Bahasa',
    meta: 'Bahasa Indonesia · Sulit',
    color: '#ee5b68',
    icon: recBahasaSvg,
    subject: 'Bahasa Indonesia',
  },
] as const

export const ANALYTICS_KPI_CARDS = [
  { label: 'Total Kelas', value: '24', badge: '+3', bg: '#276eff', wave: '#dce8ff' },
  { label: 'Total Siswa', value: '142', badge: '+6', bg: '#8036ff', wave: '#ede2ff' },
  { label: 'Rata-rata Nilai', value: '87.4%', badge: '+2.1%', bg: '#29c3a1', wave: '#daf6f0' },
  { label: 'Peringkatmu', value: '#12', badge: '+1', bg: '#ffb836', wave: '#fff0d6' },
] as const

export const CLASSES_KPI_CARDS = [
  {
    label: 'Kehadiran',
    value: '80%',
    badge: '+3%',
    bg: '#276eff',
    icon: kpiPeopleSvg,
    waveImg: kpiWaveBlueSvg,
  },
  {
    label: 'Tugas selesai',
    value: '18/20',
    badge: '+1',
    bg: '#8036ff',
    icon: kpiCheckSvg,
    waveImg: kpiWavePurpleSvg,
  },
  {
    label: 'Rata-rata Nilai',
    value: '87.4%',
    badge: '+2.1%',
    bg: '#29c3a1',
    icon: kpiTrophySvg,
    waveImg: kpiWaveGreenSvg,
  },
  {
    label: 'Aktifitas Belajar',
    value: '24 JAM',
    badge: '+2 jam',
    bg: '#ffb836',
    icon: kpiStarSvg,
    waveImg: kpiWaveYellowSvg,
  },
] as const

export const ANALYTICS_WEEK_DATA: Record<
  '7 Hari' | '30 Hari' | 'Bulan Ini',
  Array<{ day: string; score: number }>
> = {
  '7 Hari': [
    { day: 'Sen', score: 50 },
    { day: 'Sel', score: 68 },
    { day: 'Rab', score: 81 },
    { day: 'Kam', score: 72 },
    { day: 'Jum', score: 83 },
    { day: 'Sab', score: 76 },
    { day: 'Min', score: 84 },
  ],
  '30 Hari': [
    { day: 'Sen', score: 68 },
    { day: 'Sel', score: 75 },
    { day: 'Rab', score: 81 },
    { day: 'Kam', score: 84 },
    { day: 'Jum', score: 87 },
    { day: 'Sab', score: 89 },
    { day: 'Min', score: 94 },
  ],
  'Bulan Ini': [
    { day: 'Sen', score: 72 },
    { day: 'Sel', score: 78 },
    { day: 'Rab', score: 80 },
    { day: 'Kam', score: 85 },
    { day: 'Jum', score: 86 },
    { day: 'Sab', score: 90 },
    { day: 'Min', score: 92 },
  ],
}

export const ANALYTICS_ANNOUNCEMENTS = [
  {
    title: 'Tugas Dinilai',
    text: 'Quiz Matematika 7A telah dinilai oleh sistem.',
    time: '2 jam yang lalu',
    dotColor: '#0870ff',
    type: 'info' as const,
  },
  {
    title: 'Pengingat',
    text: 'Jangan lupa membuat kuis untuk kelas 8B.',
    time: '1 hari yang lalu',
    dotColor: '#ffaf24',
    type: 'warn' as const,
  },
  {
    title: 'Peringatan',
    text: 'Harap segera mengerjakan kuis di kelas 8B.',
    time: '1 hari yang lalu',
    dotColor: '#ff3456',
    type: 'danger' as const,
  },
] as const

export const SUBJECT_PERFORMANCE = [
  { subject: 'Matematika', pct: 92, color: '#286bff' },
  { subject: 'IPA', pct: 88, color: '#59c3c8' },
  { subject: 'Bahasa Indonesia', pct: 84, color: '#ffb332' },
  { subject: 'Bahasa Inggris', pct: 80, color: '#a45bff' },
  { subject: 'IPS', pct: 76, color: '#ff68ae' },
] as const

export const ACTIVITY_PERFORMANCE_LIST = [
  {
    title: 'Operasi Hitung Campuran',
    meta: 'Matematika • 12 Nov 2025',
    perf: 90,
    avg: '90',
    delta: '+4%',
    up: true,
    iconBg: '#e4efff',
  },
  {
    title: 'Sistem Pencernaan Manusia',
    meta: 'IPA • 14 Nov 2025',
    perf: 88,
    avg: '88',
    delta: '+3%',
    up: true,
    iconBg: '#ddf7ee',
  },
  {
    title: 'Teks Deskripsi',
    meta: 'Bahasa Indonesia • 15 Nov 2025',
    perf: 82,
    avg: '82',
    delta: '-2%',
    up: false,
    iconBg: '#ffe6e3',
  },
] as const

export const CLASSES_ACTIVITY_PERFORMANCE_LIST = [
  {
    title: 'Operasi Hitung Campuran',
    meta: 'Matematika • 15 menit yang lalu',
    perf: 90,
    avg: '92%',
    delta: '+8%',
    up: true,
    iconBg: 'linear-gradient(135deg, #dde9ff 0%, #c8dbff 100%)',
    iconType: 'flag' as const,
  },
  {
    title: 'Sistem Pencernaan Manusia',
    meta: 'IPA • 1 jam yang lalu',
    perf: 88,
    avg: '94%',
    delta: '+4%',
    up: true,
    iconBg: '#ddf6ee',
    iconSvg: actTrophyGreenSvg,
    iconType: 'svg' as const,
  },
  {
    title: 'Teks Deskripsi',
    meta: 'Bahasa Indonesia • 2 jam yang lalu',
    perf: 82,
    avg: '70%',
    delta: '-8%',
    up: false,
    iconBg: '#ffe6e3',
    iconSvg: actBookCoralSvg,
    iconType: 'svg' as const,
  },
] as const

export const PORTAL_ACTIVE_CLASSES = [
  { name: 'Matematika', teacher: 'Bu Rina', pct: 75, color: '#428fff' },
  { name: 'IPA', teacher: 'Bu Rina', pct: 65, color: '#29c3a1' },
  { name: 'Bahasa Indonesia', teacher: 'Bu Rina', pct: 80, color: '#a064ff' },
  { name: 'Bahasa Inggris', teacher: 'Bu Rina', pct: 70, color: '#ffb34b' },
] as const

export interface LevelTierSpec {
  level: number
  title: string
  minXp: number
  nextLevelXp: number
}

export const BRAINWALL_LEVEL_TIERS: LevelTierSpec[] = [
  { level: 1, title: 'Pemula', minXp: 0, nextLevelXp: 200 },
  { level: 2, title: 'Penjelajah', minXp: 200, nextLevelXp: 450 },
  { level: 3, title: 'Pelajar Aktif', minXp: 450, nextLevelXp: 750 },
  { level: 4, title: 'Pemikir Cepat', minXp: 750, nextLevelXp: 1100 },
  { level: 5, title: 'Pembelajar Hebat', minXp: 1100, nextLevelXp: 1500 },
  { level: 6, title: 'Penantang Andal', minXp: 1500, nextLevelXp: 1950 },
  { level: 7, title: 'Bintang Kelas', minXp: 1950, nextLevelXp: 2500 },
  { level: 8, title: 'Achiever', minXp: 2500, nextLevelXp: 3100 },
  { level: 9, title: 'Master Kuis', minXp: 3100, nextLevelXp: 3800 },
  { level: 10, title: 'Legenda Brainwall', minXp: 3800, nextLevelXp: 4800 },
]

export function computeLevelInfo(xp: number) {
  const safeXp = Math.max(0, Math.round(xp))
  let tierIdx = 0
  for (let i = BRAINWALL_LEVEL_TIERS.length - 1; i >= 0; i--) {
    if (safeXp >= BRAINWALL_LEVEL_TIERS[i]!.minXp) {
      tierIdx = i
      break
    }
  }
  const current = BRAINWALL_LEVEL_TIERS[tierIdx]!
  const nextTier = BRAINWALL_LEVEL_TIERS[tierIdx + 1]
  const span = Math.max(1, current.nextLevelXp - current.minXp)
  const xpInLevel = Math.max(0, safeXp - current.minXp)
  const remainingToNext = Math.max(0, current.nextLevelXp - safeXp)
  const progressPct = Math.min(100, Math.round((xpInLevel / span) * 100))
  const afterLevelUpSpan = nextTier ? nextTier.nextLevelXp - nextTier.minXp : 1000

  return {
    level: current.level,
    title: current.title,
    xp: safeXp,
    minXp: current.minXp,
    nextLevelXp: current.nextLevelXp,
    nextLevelTitle: nextTier?.title ?? 'Maksimal',
    xpInLevel,
    levelSpanXp: span,
    remainingToNext,
    afterLevelUpNeed: afterLevelUpSpan,
    progressPct,
    isMaxLevel: !nextTier,
  }
}

export interface PortalBadgeSpec {
  id: string
  title: string
  svg: string
  requiredXp: number
  requirementLabel: string
  howToComplete: string
  defaultUnlocked: boolean
}

export const INITIAL_UNLOCKED_BADGE_IDS = ['first-quiz', 'fast-thinker', 'quiz-master']

export const PORTAL_BADGES: PortalBadgeSpec[] = [
  {
    id: 'first-quiz',
    title: 'First Quiz',
    svg: badgeFirstQuizSvg,
    requiredXp: 100,
    requirementLabel: 'Minimal 100 XP',
    howToComplete: 'Selesaikan minimal 1 game quiz interaktif di Brainwall untuk meraih badge pertamamu.',
    defaultUnlocked: true,
  },
  {
    id: 'fast-thinker',
    title: 'Fast Thinker',
    svg: badgeFastThinkerSvg,
    requiredXp: 350,
    requirementLabel: 'Minimal 350 XP',
    howToComplete: 'Kumpulkan total 350 XP dan jawab soal dengan sigap sebelum timer permainan habis.',
    defaultUnlocked: true,
  },
  {
    id: 'quiz-master',
    title: 'Quiz Master',
    svg: badgeQuizMasterSvg,
    requiredXp: 700,
    requirementLabel: 'Minimal 700 XP',
    howToComplete: 'Raih 700 XP dengan memainkan beragam mode permainan Brainwall.',
    defaultUnlocked: true,
  },
  {
    id: 'streak-master',
    title: 'Streak Master',
    svg: badgeStreakMasterSvg,
    requiredXp: 1100,
    requirementLabel: 'Minimal 1.100 XP',
    howToComplete: 'Kumpulkan total 1.100 XP dan selesaikan game quiz atau materi secara rutin.',
    defaultUnlocked: false,
  },
  {
    id: 'perfect-score',
    title: 'Perfect Score',
    svg: badgePerfectScoreSvg,
    requiredXp: 1450,
    requirementLabel: 'Minimal 1.450 XP',
    howToComplete: 'Capai 1.450 XP dan selesaikan game quiz dengan akurasi jawaban di atas 80%.',
    defaultUnlocked: false,
  },
  {
    id: 'champion',
    title: 'Champion',
    svg: badgeChampionSvg,
    requiredXp: 1850,
    requirementLabel: 'Minimal 1.850 XP',
    howToComplete: 'Tembus total 1.850 XP agar masuk jajaran peringkat teratas di kelasmu.',
    defaultUnlocked: false,
  },
  {
    id: 'quiz-expert',
    title: 'Quiz Expert',
    svg: badgeQuizExpertSvg,
    requiredXp: 2300,
    requirementLabel: 'Minimal 2.300 XP',
    howToComplete: 'Kumpulkan 2.300 XP dari hasil penyelesaian game quiz dan materi pembelajaran.',
    defaultUnlocked: false,
  },
  {
    id: 'top-learner',
    title: 'Top Learner',
    svg: badgeTopLearnerSvg,
    requiredXp: 2800,
    requirementLabel: 'Minimal 2.800 XP',
    howToComplete: 'Capai 2.800 XP untuk melengkapi seluruh koleksi badge prestasi Brainwall.',
    defaultUnlocked: false,
  },
]

export const PORTAL_BADGE_COLLECTION = PORTAL_BADGES.map((b) => ({
  title: b.title,
  svg: b.svg,
  unlocked: b.defaultUnlocked,
}))

export interface AchievementHistoryItem {
  id: string
  title: string
  detail: string
  dotColor: string
  badgeSvg: string
}

export const INITIAL_ACHIEVEMENT_HISTORY: AchievementHistoryItem[] = [
  {
    id: 'hist-first-quiz',
    title: 'First Quiz',
    detail: 'Badge diperoleh • Capai 100 XP',
    dotColor: '#90b4ff',
    badgeSvg: badgeFirstQuizSvg,
  },
  {
    id: 'hist-fast-thinker',
    title: 'Fast Thinker',
    detail: 'Badge diperoleh • Capai 350 XP',
    dotColor: '#3777ff',
    badgeSvg: badgeFastThinkerSvg,
  },
  {
    id: 'hist-quiz-master',
    title: 'Quiz Master',
    detail: 'Badge diperoleh • Capai 700 XP',
    dotColor: '#3777ff',
    badgeSvg: badgeQuizMasterSvg,
  },
  {
    id: 'hist-level-4',
    title: 'Naik ke Level 4',
    detail: 'Pemikir Cepat • Melewati 750 XP',
    dotColor: '#c4d1ff',
    badgeSvg: badgeChampionSvg,
  },
]

export const ACHIEVEMENT_HISTORY = INITIAL_ACHIEVEMENT_HISTORY

export interface LeaderboardEntry {
  id: string
  rank: number
  initials: string
  name: string
  className: string
  score: string
  xpValue: number
  avg: string
  avgPct: number
  quizzesCompleted: number
  streakDays: number
  badgeCount: number
  scope: 'Kelas Saya' | 'Teman'
  subject: string
  period: 'Mingguan' | 'Bulanan'
  avatarBg: string
  isCurrentUser?: boolean
}

export const LEADERBOARD_ENTRIES: LeaderboardEntry[] = [
  {
    id: 'lb-andi',
    rank: 1,
    initials: 'AP',
    name: 'Andi Pratama',
    className: 'Kelas X Informatika',
    score: '1.250',
    xpValue: 1250,
    avg: '95%',
    avgPct: 95,
    quizzesCompleted: 14,
    streakDays: 9,
    badgeCount: 4,
    scope: 'Kelas Saya',
    subject: 'Informatika',
    period: 'Mingguan',
    avatarBg: '#7fb2f0',
  },
  {
    id: 'lb-siti',
    rank: 2,
    initials: 'SA',
    name: 'Siti Aulia',
    className: 'Kelas IX IPA • Energi',
    score: '1.120',
    xpValue: 1120,
    avg: '88%',
    avgPct: 88,
    quizzesCompleted: 11,
    streakDays: 7,
    badgeCount: 4,
    scope: 'Teman',
    subject: 'IPA',
    period: 'Mingguan',
    avatarBg: '#f5a8c0',
  },
  {
    id: 'lb-budi',
    rank: 3,
    initials: 'BS',
    name: 'Budi Santoso',
    className: 'Kelas X Informatika',
    score: '980',
    xpValue: 980,
    avg: '82%',
    avgPct: 82,
    quizzesCompleted: 9,
    streakDays: 5,
    badgeCount: 3,
    scope: 'Kelas Saya',
    subject: 'Bahasa Indonesia',
    period: 'Mingguan',
    avatarBg: '#7fd1c0',
  },
  {
    id: 'lb-rina',
    rank: 4,
    initials: 'RA',
    name: 'Rina Amelia',
    className: 'Kelas IX IPA • Energi',
    score: '860',
    xpValue: 860,
    avg: '79%',
    avgPct: 79,
    quizzesCompleted: 8,
    streakDays: 4,
    badgeCount: 3,
    scope: 'Teman',
    subject: 'Matematika',
    period: 'Bulanan',
    avatarBg: '#f5b97f',
  },
  {
    id: 'lb-dimas',
    rank: 5,
    initials: 'DS',
    name: 'Dimas Setiawan',
    className: 'Kelas X Informatika',
    score: '790',
    xpValue: 790,
    avg: '75%',
    avgPct: 75,
    quizzesCompleted: 7,
    streakDays: 4,
    badgeCount: 3,
    scope: 'Kelas Saya',
    subject: 'IPA',
    period: 'Bulanan',
    avatarBg: '#b79ced',
  },
  {
    id: 'lb-rizky',
    rank: 6,
    initials: 'RM',
    name: 'Rizky Maulana',
    className: 'Kelas IPS & Wawasan',
    score: '740',
    xpValue: 740,
    avg: '71%',
    avgPct: 71,
    quizzesCompleted: 6,
    streakDays: 3,
    badgeCount: 2,
    scope: 'Teman',
    subject: 'Matematika',
    period: 'Mingguan',
    avatarBg: '#93d68f',
  },
  {
    id: 'lb-putri',
    rank: 7,
    initials: 'PL',
    name: 'Putri Lestari',
    className: 'Kelas Bahasa Indonesia',
    score: '680',
    xpValue: 680,
    avg: '68%',
    avgPct: 68,
    quizzesCompleted: 5,
    streakDays: 3,
    badgeCount: 2,
    scope: 'Kelas Saya',
    subject: 'Bahasa Indonesia',
    period: 'Bulanan',
    avatarBg: '#f08f8f',
  },
  {
    id: 'lb-fajar',
    rank: 8,
    initials: 'FN',
    name: 'Fajar Nugroho',
    className: 'Kelas X Informatika',
    score: '620',
    xpValue: 620,
    avg: '64%',
    avgPct: 64,
    quizzesCompleted: 5,
    streakDays: 2,
    badgeCount: 2,
    scope: 'Teman',
    subject: 'IPA',
    period: 'Bulanan',
    avatarBg: '#8fa8f5',
  },
]

export const TOP_3_SUBJECTS = [
  { name: 'Matematika Dasar', rankLabel: '#1', pct: '98%' },
  { name: 'IPA - Sistem Pencernaan', rankLabel: '#2', pct: '92%' },
  { name: 'Bahasa Indonesia', rankLabel: '#3', pct: '88%' },
] as const
