import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import ErrorBoundary from './components/ErrorBoundary'
import Navbar from './components/Navbar'
import LoadingSpinner from './components/LoadingSpinner'
import ProtectedRoute from './components/ProtectedRoute'
import SplashScreen from './components/SplashScreen'
import NotFoundPage from './pages/NotFoundPage'
import { AuthProvider, useAuth } from './context/AuthContext'

const HomePage = lazy(() => import('./pages/HomePage'))
const LyricsDetailPage = lazy(() => import('./pages/LyricsDetailPage'))
const FeaturedPage = lazy(() => import('./pages/FeaturedPage'))
const ArtistPage = lazy(() => import('./pages/ArtistPage'))
const ChartsPage = lazy(() => import('./pages/ChartsPage'))
const LoginPage = lazy(() => import('./pages/LoginPage'))
const SignupPage = lazy(() => import('./pages/SignupPage'))
const AccountPage = lazy(() => import('./pages/AccountPage'))

function AppShell() {
  const { isReady } = useAuth()

  return (
    <BrowserRouter>
      <SplashScreen isReady={isReady} />
      <div className="min-h-screen bg-surface-950 flex flex-col">
        <Navbar />
        <main className="flex-1">
          <Suspense fallback={<LoadingSpinner fullScreen />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/lyrics/:id" element={<LyricsDetailPage />} />
              <Route path="/featured" element={<FeaturedPage />} />
              <Route path="/artists/:id" element={<ArtistPage />} />
              <Route path="/charts" element={<ChartsPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route
                path="/account"
                element={(
                  <ProtectedRoute>
                    <AccountPage />
                  </ProtectedRoute>
                )}
              />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </main>
        <footer className="border-t border-surface-800 py-6 mt-auto">
          <div className="page-container text-center text-surface-500 text-sm">
            <p>
              &copy; {new Date().getFullYear()}{' '}
              <span className="gradient-text font-semibold">Lyrically</span>
              {' '}Music Lyrics Finder
            </p>
          </div>
        </footer>
      </div>
    </BrowserRouter>
  )
}

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </ErrorBoundary>
  )
}

export default App
