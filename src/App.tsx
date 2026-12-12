import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { AppDataProvider } from '@/context/AppDataContext'
import { PreviewProvider } from '@/context/PreviewContext'
import { PreviewNavigator } from '@/components/layout/PreviewNavigator'
import { LandingPage } from '@/pages/LandingPage'
import { LoginPage } from '@/pages/LoginPage'
import { RegisterPage } from '@/pages/RegisterPage'
import { TeacherHomePage } from '@/pages/TeacherHomePage'
import { TeacherDashboardPage } from '@/pages/TeacherDashboardPage'
import { TeacherQuizzesPage } from '@/pages/TeacherQuizzesPage'
import { TeacherMaterialsPage } from '@/pages/TeacherMaterialsPage'
import { TeacherMaterialEditorPage } from '@/pages/TeacherMaterialEditorPage'
import { TeacherTemplatesPage } from '@/pages/TeacherTemplatesPage'
import { TeacherAnalyticsPage } from '@/pages/TeacherAnalyticsPage'
import { TeacherClassQuizzesPage } from '@/pages/TeacherClassQuizzesPage'
import { TeacherClassQuizSchedulePage } from '@/pages/TeacherClassQuizSchedulePage'
import { TeacherClassQuizResultsPage } from '@/pages/TeacherClassQuizResultsPage'
import { TeacherQuizSettingsPage } from '@/pages/TeacherQuizSettingsPage'
import { TeacherQuizEditorPage } from '@/pages/TeacherQuizEditorPage'
import { TeacherQuizPreviewPage } from '@/pages/TeacherQuizPreviewPage'
import { PortalActivitiesPage } from '@/pages/portal/PortalActivitiesPage'
import { PortalAnalyticsPage } from '@/pages/portal/PortalAnalyticsPage'
import { PortalClassesPage } from '@/pages/portal/PortalClassesPage'
import { PortalAchievementsPage } from '@/pages/portal/PortalAchievementsPage'
import { PortalProfilePage } from '@/pages/portal/PortalProfilePage'
import { PortalLeaderboardPage } from '@/pages/portal/PortalLeaderboardPage'
import { StudentHomePage } from '@/pages/portal/StudentHomePage'
import { GameQuizPlayPage } from '@/pages/gameplay/GameQuizPlayPage'
import { GamePuzzleModalPage } from '@/pages/gameplay/GamePuzzleModalPage'
import { GamePuzzleBoardPage } from '@/pages/gameplay/GamePuzzleBoardPage'
import { GameMatchingFeedbackPage } from '@/pages/gameplay/GameMatchingFeedbackPage'
import { GameResultPage } from '@/pages/gameplay/GameResultPage'
import { GameWordSearchPage } from '@/pages/gameplay/GameWordSearchPage'
import { GameTrueFalsePage } from '@/pages/gameplay/GameTrueFalsePage'
import { GamePreviewPage } from '@/pages/gameplay/GamePreviewPage'
import { GameBoardHostPage } from '@/pages/gameplay/GameBoardHostPage'
import { ActivitiesPage } from '@/pages/ActivitiesPage'
import { ClassesPage } from '@/pages/ClassesPage'
import { JoinClassPage } from '@/pages/JoinClassPage'
import { ClassDetailPage } from '@/pages/ClassDetailPage'
import { MaterialPage } from '@/pages/MaterialPage'
import { QuizDetailPage } from '@/pages/QuizDetailPage'
import { NotFoundPage } from '@/pages/NotFoundPage'

const LazyPlayPage = lazy(() =>
  import('@/features/play/PlayPage').then((mod) => ({ default: mod.PlayPage })),
)

function ScrollRevealWatcher() {
  const { pathname } = useLocation()

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed')
            observer.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' },
    )

    const scan = () => {
      const nodes = document.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-revealed)')
      nodes.forEach((el) => {
        const rect = el.getBoundingClientRect()
        if (rect.top < window.innerHeight * 0.96 && rect.bottom > 0) {
          el.classList.add('is-revealed')
        } else {
          observer.observe(el)
        }
      })
    }

    scan()
    const rafId = window.requestAnimationFrame(scan)
    const mo = new MutationObserver(scan)
    mo.observe(document.body, { childList: true, subtree: true })

    return () => {
      window.cancelAnimationFrame(rafId)
      mo.disconnect()
      observer.disconnect()
    }
  }, [pathname])

  return null
}

export function App() {
  return (
    <BrowserRouter>
      <ScrollRevealWatcher />
      <PreviewProvider>
        <AppDataProvider>
          <Routes>
            <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/activities" element={<ActivitiesPage />} />
          <Route path="/classes" element={<ClassesPage />} />
          <Route path="/classes/:classId" element={<ClassDetailPage />} />
          <Route path="/classes/:classId/materi" element={<MaterialPage />} />
          <Route path="/classes/:classId/materi/:materialId" element={<MaterialPage />} />
          <Route path="/classes/:classId/kuis" element={<QuizDetailPage />} />
          <Route path="/classes/:classId/kuis/:quizId" element={<QuizDetailPage />} />
          <Route path="/join" element={<JoinClassPage />} />
          <Route path="/join/:code" element={<JoinClassPage />} />
          <Route path="/teacher" element={<TeacherHomePage />} />
          <Route path="/teacher/sessions" element={<TeacherDashboardPage />} />
          <Route path="/teacher/sessions/active" element={<TeacherDashboardPage />} />
          <Route path="/teacher/quizzes" element={<TeacherQuizzesPage />} />
          <Route path="/teacher/quizzes/new" element={<TeacherQuizEditorPage />} />
          <Route path="/teacher/quizzes/:mode/edit" element={<TeacherQuizEditorPage />} />
          <Route path="/teacher/quizzes/preview" element={<TeacherQuizPreviewPage />} />
          <Route path="/teacher/quizzes/:mode/preview" element={<TeacherQuizPreviewPage />} />
          <Route path="/teacher/materials" element={<TeacherMaterialsPage />} />
          <Route path="/teacher/materials/edit" element={<TeacherMaterialEditorPage />} />
          <Route path="/teacher/materials/:materialId/edit" element={<TeacherMaterialEditorPage />} />
          <Route path="/teacher/templates" element={<TeacherTemplatesPage />} />
          <Route path="/teacher/analytics" element={<TeacherAnalyticsPage />} />
          <Route path="/teacher/class-quizzes" element={<TeacherClassQuizzesPage />} />
          <Route
            path="/teacher/class-quizzes/:quizId/schedule"
            element={<TeacherClassQuizSchedulePage />}
          />
          <Route
            path="/teacher/class-quizzes/:quizId/results"
            element={<TeacherClassQuizResultsPage />}
          />
          <Route path="/teacher/settings" element={<TeacherQuizSettingsPage />} />
          {/* Part 5: Portal Belajar Siswa & Papan Peringkat */}
          <Route path="/portal" element={<StudentHomePage />} />
          <Route path="/portal/activities" element={<PortalActivitiesPage mode="my" />} />
          <Route path="/portal/explore" element={<PortalActivitiesPage mode="explore" />} />
          <Route path="/portal/analytics" element={<PortalAnalyticsPage />} />
          <Route path="/portal/classes" element={<PortalClassesPage />} />
          <Route path="/portal/achievements" element={<PortalAchievementsPage />} />
          <Route path="/portal/profile" element={<PortalProfilePage />} />
          <Route path="/portal/leaderboard" element={<PortalLeaderboardPage />} />
          {/* Part 6: Live Gameplay, Modal Soal, Feedback & Hasil Permainan */}
          <Route path="/play/quiz" element={<GameQuizPlayPage />} />
          <Route path="/play/puzzle-modal" element={<GamePuzzleModalPage />} />
          <Route path="/play/matching" element={<GameMatchingFeedbackPage />} />
          <Route path="/play/result" element={<GameResultPage />} />
          {/* Part 7: Papan Puzzle 9/20, Cari Kata, Benar/Salah & Pratinjau */}
          <Route path="/play/puzzle" element={<GamePuzzleBoardPage />} />
          <Route path="/play/word-search" element={<GameWordSearchPage />} />
          <Route path="/play/true-false" element={<GameTrueFalsePage />} />
          <Route path="/play/word-order" element={<GameBoardHostPage variant="word-order" />} />
          <Route path="/play/short-answer" element={<GameBoardHostPage variant="short-answer" />} />
          <Route path="/play/preview" element={<GamePreviewPage />} />
          <Route
            path="/play/:sessionId"
            element={
              <Suspense
                fallback={
                  <div className="flex min-h-dvh items-center justify-center bg-surface-landing p-6 text-sm font-semibold text-ink-secondary">
                    Memuat arena permainan...
                  </div>
                }
              >
                <LazyPlayPage />
              </Suspense>
            }
          />
          <Route path="/404" element={<NotFoundPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        <PreviewNavigator />
        </AppDataProvider>
      </PreviewProvider>
    </BrowserRouter>
  )
}

export default App
