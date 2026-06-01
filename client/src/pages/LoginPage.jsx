import { useLocation, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

function LoginPage({ initialMode }) {
  const { login, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mode, setMode] = useState(initialMode || (location.pathname === '/signup' ? 'signup' : 'login'))
  const [loginForm, setLoginForm] = useState({ identifier: '', password: '' })
  const [signupForm, setSignupForm] = useState({ username: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const from = location.state?.from?.pathname || '/account'
  const isSignup = mode === 'signup'

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      if (isSignup) {
        await register(signupForm)
      } else {
        await login(loginForm)
      }
      navigate(from, { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="page-container py-12">
      <div className="max-w-md mx-auto card p-6 md:p-8">
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-surface-800 p-1 mb-6">
          <button
            type="button"
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${!isSignup ? 'bg-primary-600 text-white' : 'text-surface-400 hover:text-surface-100'}`}
            onClick={() => { setMode('login'); setError('') }}
          >
            Log in
          </button>
          <button
            type="button"
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${isSignup ? 'bg-primary-600 text-white' : 'text-surface-400 hover:text-surface-100'}`}
            onClick={() => { setMode('signup'); setError('') }}
          >
            Sign up
          </button>
        </div>

        <h1 className="section-title text-3xl mb-2">{isSignup ? 'Create account' : 'Welcome back'}</h1>
        <p className="text-surface-400 text-sm mb-6">
          {isSignup ? 'Choose a username and start saving favorite lyrics.' : 'Use your email or username to continue.'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignup ? (
            <>
              <label className="block">
                <span className="text-sm text-surface-300 mb-2 block">Username</span>
                <input
                  className="input-field"
                  value={signupForm.username}
                  autoComplete="username"
                  pattern="[A-Za-z0-9_-]{3,20}"
                  minLength={3}
                  maxLength={20}
                  onChange={(event) => setSignupForm((current) => ({ ...current, username: event.target.value }))}
                  required
                />
              </label>
              <label className="block">
                <span className="text-sm text-surface-300 mb-2 block">Email</span>
                <input
                  className="input-field"
                  type="email"
                  value={signupForm.email}
                  autoComplete="email"
                  onChange={(event) => setSignupForm((current) => ({ ...current, email: event.target.value }))}
                  required
                />
              </label>
            </>
          ) : (
            <label className="block">
              <span className="text-sm text-surface-300 mb-2 block">Email or username</span>
              <input
                className="input-field"
                value={loginForm.identifier}
                autoComplete="username"
                onChange={(event) => setLoginForm((current) => ({ ...current, identifier: event.target.value }))}
                required
              />
            </label>
          )}

          <label className="block">
            <span className="text-sm text-surface-300 mb-2 block">Password</span>
            <input
              className="input-field"
              type="password"
              value={isSignup ? signupForm.password : loginForm.password}
              autoComplete={isSignup ? 'new-password' : 'current-password'}
              minLength={8}
              onChange={(event) => {
                if (isSignup) setSignupForm((current) => ({ ...current, password: event.target.value }))
                else setLoginForm((current) => ({ ...current, password: event.target.value }))
              }}
              required
            />
          </label>

          {error && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
              {error}
            </div>
          )}

          <button className="btn-primary w-full justify-center" disabled={isSubmitting}>
            {isSubmitting ? 'Please wait...' : (isSignup ? 'Create account' : 'Log in')}
          </button>
        </form>
      </div>
    </div>
  )
}

export default LoginPage
