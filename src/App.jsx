// App shell: routes + bottom navigation.
//
// HashRouter (URLs like /#/workouts) is used because GitHub Pages can only
// serve static files. With normal URLs, refreshing /workouts would 404.

import { HashRouter, Route, Routes, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import BottomNav from './components/BottomNav'
import ErrorBoundary from './components/ErrorBoundary'
import { useReminders } from './lib/notifications'
import { StoreProvider, useStore } from './store/StoreContext'
import Dashboard from './pages/Dashboard'
import Workouts from './pages/Workouts'
import WorkoutSession from './pages/WorkoutSession'
import SessionDetail from './pages/SessionDetail'
import Nutrition from './pages/Nutrition'
import MealPrep from './pages/MealPrep'
import Habits from './pages/Habits'
import Progress from './pages/Progress'
import Education from './pages/Education'
import Article from './pages/Article'
import Settings from './pages/Settings'
import More from './pages/More'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function Shell() {
  const { pathname } = useLocation()
  const { saveError } = useStore()
  useReminders()

  // Hide the tab bar during a workout so the screen is all about lifting.
  const hideNav = pathname === '/workouts/session'

  return (
    <>
      <ScrollToTop />
      {saveError && (
        <div className="sticky top-0 z-50 bg-red-600 px-4 py-2 text-center text-sm font-medium">
          Storage is full, so recent changes aren't saved. Delete some progress photos in Progress.
        </div>
      )}
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/workouts" element={<Workouts />} />
        <Route path="/workouts/session" element={<WorkoutSession />} />
        <Route path="/workouts/history/:id" element={<SessionDetail />} />
        <Route path="/nutrition" element={<Nutrition />} />
        <Route path="/meal-prep" element={<MealPrep />} />
        <Route path="/habits" element={<Habits />} />
        <Route path="/progress" element={<Progress />} />
        <Route path="/education" element={<Education />} />
        <Route path="/education/:id" element={<Article />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/more" element={<More />} />
        <Route path="*" element={<Dashboard />} />
      </Routes>
      {!hideNav && <BottomNav />}
    </>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <HashRouter>
          <Shell />
        </HashRouter>
      </StoreProvider>
    </ErrorBoundary>
  )
}
