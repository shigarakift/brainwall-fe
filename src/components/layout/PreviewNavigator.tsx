import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Compass, ChevronDown, ChevronUp } from 'lucide-react'

const PREVIEW_ROUTES = [
  { label: '1. Beranda / Landing', path: '/' },
  { label: '2. Masuk / Login', path: '/login' },
  { label: '2b. Daftar Akun', path: '/register' },
  { label: '3. Beranda Dashboard Guru', path: '/teacher' },
  { label: '3b. Sesi Kelas Live Guru', path: '/teacher/sessions' },
  { label: '4. Aktivitas (Part 2)', path: '/activities' },
  { label: '5. Kelas Anda (Part 2)', path: '/classes' },
  { label: '6. Gabung Kelas (Part 2)', path: '/join' },
  { label: '7. Isi Kelas (Part 2)', path: '/classes/informatika-x' },
  { label: '8. Materi Belajar Terstruktur (Part 2)', path: '/classes/informatika-x/materi' },
  { label: '9. Kuis Siswa (Part 2)', path: '/classes/informatika-x/kuis' },
  { label: '10. Kuis Saya (Part 3)', path: '/teacher/quizzes' },
  { label: '11. Materi Saya (Part 3)', path: '/teacher/materials' },
  { label: '12. Editor Materi (Part 3)', path: '/teacher/materials/edit' },
  { label: '13. Template (Part 3)', path: '/teacher/templates' },
  { label: '14. Hasil & Analitik (Part 3)', path: '/teacher/analytics' },
  { label: '15. Kuis Kelas (Part 3)', path: '/teacher/class-quizzes' },
  {
    label: '16. Atur Pelaksanaan (Part 3)',
    path: '/teacher/class-quizzes/kelas-jaringan-komputer/schedule',
  },
  {
    label: '17. Detail Hasil & Analisis (Part 3)',
    path: '/teacher/class-quizzes/kelas-jaringan-komputer/results',
  },
  { label: '18. Pengaturan Kuis (Part 3)', path: '/teacher/settings' },
  { label: '19. Editor Kuis — 7 Game (Part 4)', path: '/teacher/quizzes/pilihan-ganda/edit' },
  { label: '20. Editor Puzzle Gambar (Part 4)', path: '/teacher/quizzes/puzzle-gambar/edit' },
  { label: '21. Pratinjau Draf — Pilihan Ganda (Part 4)', path: '/teacher/quizzes/pilihan-ganda/preview' },
  { label: '22. Pratinjau Draf — Puzzle Gambar (Part 4)', path: '/teacher/quizzes/puzzle-gambar/preview' },
  { label: '22b. Beranda Dashboard Murid', path: '/portal' },
  { label: '23. Aktivitas Saya (Part 5)', path: '/portal/activities' },
  { label: '24. Jelajahi Aktivitas (Part 5)', path: '/portal/explore' },
  { label: '25. Kelas Saya (Part 5)', path: '/portal/classes' },
  { label: '26. Pencapaian & Badge (Part 5)', path: '/portal/achievements' },
  { label: '27. Analitik Siswa (Part 5)', path: '/portal/analytics' },
  { label: '28. Profil Saya (Part 5)', path: '/portal/profile' },
  { label: '29. Papan Peringkat (Part 5)', path: '/portal/leaderboard' },
  { label: '30. Mode Quiz & Navigasi Soal (Part 6)', path: '/play/quiz' },
  { label: '31. Modal Soal Puzzle (Part 6)', path: '/play/puzzle-modal' },
  { label: '32. Pasangan Benar/Salah (Part 6)', path: '/play/matching' },
  { label: '33. Hasil Permainan & Dialog (Part 6)', path: '/play/result' },
  { label: '34. Papan Puzzle 9 & 20 Soal (Part 7)', path: '/play/puzzle' },
  { label: '35. Mode Cari Kata / Word Search (Part 7)', path: '/play/word-search' },
  { label: '36. Mode Benar atau Salah (Part 7)', path: '/play/true-false' },
  { label: '37. Mode Susun Kata (Part 7)', path: '/play/word-order' },
  { label: '38. Mode Isian Singkat (Part 7)', path: '/play/short-answer' },
  { label: '39. Pratinjau Permainan Siswa (Part 7)', path: '/play/preview' },
  { label: '40. Halaman 404', path: '/404' },
]

export function PreviewNavigator() {
  const [open, setOpen] = useState(false)
  const location = useLocation()

  return (
    <div className="fixed bottom-4 right-4 z-40">
      {open ? (
        <div className="w-[272px] rounded-lg border border-brand-border bg-surface p-3 shadow-lg">
          <div className="flex items-center justify-between border-b border-border-subtle pb-2">
            <div className="flex items-center gap-2 text-xs font-bold text-ink">
              <Compass className="size-4 text-brand" />
              <span>Preview Flow • Part 1–7</span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup navigator preview"
              className="rounded p-1 text-ink-muted hover:bg-brand-tint hover:text-brand"
            >
              <ChevronDown className="size-4" />
            </button>
          </div>

          <div className="mt-2 flex max-h-[60dvh] flex-col gap-1 overflow-y-auto">
            {PREVIEW_ROUTES.map((route) => {
              const isActive = location.pathname === route.path
              return (
                <Link
                  key={route.path}
                  to={route.path}
                  onClick={() => setOpen(false)}
                  className={`rounded-sm px-2.5 py-2 text-xs font-bold transition-colors ${
                    isActive
                      ? 'bg-brand text-white'
                      : 'text-ink-secondary hover:bg-brand-tint hover:text-brand'
                  }`}
                >
                  {route.label}
                </Link>
              )
            })}
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 rounded-full border border-brand-border bg-surface/95 px-3.5 py-2 text-xs font-bold text-ink shadow-md backdrop-blur transition-all hover:border-brand hover:text-brand"
        >
          <Compass className="size-4 text-brand" />
          <span>Preview Part 1–7</span>
          <ChevronUp className="size-3.5 text-ink-muted" />
        </button>
      )}
    </div>
  )
}
