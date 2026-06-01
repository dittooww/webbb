import { Link, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'

function Navbar() {
  const navigate = useNavigate()
  const { user, isAuthenticated, logout } = useAuth()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'dark'

    const savedTheme = localStorage.getItem('lyrically-theme')
    if (savedTheme === 'light' || savedTheme === 'dark') {
      return savedTheme
    }

    return 'dark'
  })

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('lyrically-theme', theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme((currentTheme) => currentTheme === 'dark' ? 'light' : 'dark')
  }

  const handleLogout = () => {
    logout()
    setMobileMenuOpen(false)
    navigate('/login')
  }

  const focusSearch = () => {
    navigate('/')
    setTimeout(() => {
      document.getElementById('search-input')?.focus()
    }, 100)
  }

  const authLinks = isAuthenticated ? (
    <>
      <Link id="nav-account" to="/account" className="btn-ghost">
        {user?.username}
      </Link>
      <button id="nav-logout" onClick={handleLogout} className="btn-secondary">
        Logout
      </button>
    </>
  ) : (
    <Link id="nav-login" to="/login" className="btn-secondary">
      Login
    </Link>
  )

  return (
    <header className="sticky top-0 z-50 glass border-b border-surface-700/50 shadow-sm shadow-surface-950/20 backdrop-blur-xl">
      <nav className="page-container">
        <div className="flex items-center justify-between h-16">
          <Link
            id="navbar-logo"
            to="/"
            className="flex items-center gap-3 group"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-lg shadow-primary-500/25">
              <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
              </svg>
            </div>
            <span className="font-display font-bold text-xl gradient-text">
              Lyrically
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            <Link id="nav-home" to="/" className="btn-ghost">
              Home
            </Link>
            <Link id="nav-featured" to="/featured" className="btn-ghost">
              Featured
            </Link>
            <Link id="nav-charts" to="/charts" className="btn-ghost">
              Charts
            </Link>
            <button
              id="theme-toggle"
              onClick={toggleTheme}
              className="btn-ghost"
              aria-label="Toggle light and dark theme"
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m8.66-8.66h-1M4.34 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
              {theme === 'dark' ? 'Light' : 'Dark'}
            </button>
            {authLinks}
            <button
              id="nav-search-btn"
              onClick={focusSearch}
              className="btn-primary"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              Find Lyrics
            </button>
          </div>

          <button
            id="mobile-menu-toggle"
            className="md:hidden btn-ghost p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle mobile menu"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden py-3 border-t border-surface-700/50 animate-slide-up">
            <div className="flex flex-col gap-1">
              <Link id="mobile-nav-home" to="/" className="btn-ghost justify-start" onClick={() => setMobileMenuOpen(false)}>
                Home
              </Link>
              <Link id="mobile-nav-featured" to="/featured" className="btn-ghost justify-start" onClick={() => setMobileMenuOpen(false)}>
                Featured
              </Link>
              <Link id="mobile-nav-charts" to="/charts" className="btn-ghost justify-start" onClick={() => setMobileMenuOpen(false)}>
                Charts
              </Link>
              <button
                id="mobile-theme-toggle"
                className="btn-ghost justify-start"
                onClick={() => {
                  toggleTheme()
                  setMobileMenuOpen(false)
                }}
              >
                {theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              </button>
              {isAuthenticated ? (
                <>
                  <Link id="mobile-nav-account" to="/account" className="btn-ghost justify-start" onClick={() => setMobileMenuOpen(false)}>
                    {user?.username}
                  </Link>
                  <button id="mobile-nav-logout" onClick={handleLogout} className="btn-ghost justify-start">
                    Logout
                  </button>
                </>
              ) : (
                <Link id="mobile-nav-login" to="/login" className="btn-ghost justify-start" onClick={() => setMobileMenuOpen(false)}>
                  Login
                </Link>
              )}
              <button
                id="mobile-nav-search"
                className="btn-ghost justify-start"
                onClick={() => {
                  setMobileMenuOpen(false)
                  focusSearch()
                }}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                Find Lyrics
              </button>
            </div>
          </div>
        )}
      </nav>
    </header>
  )
}

export default Navbar
