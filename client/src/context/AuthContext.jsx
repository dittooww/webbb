import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { getCurrentUser, getStoredToken, loginUser, registerUser, setStoredToken } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    let mounted = true

    const restoreSession = async () => {
      const token = getStoredToken()
      if (!token) {
        setIsReady(true)
        return
      }

      try {
        const data = await getCurrentUser()
        if (mounted) setUser(data.user)
      } catch {
        setStoredToken(null)
        if (mounted) setUser(null)
      } finally {
        if (mounted) setIsReady(true)
      }
    }

    restoreSession()
    return () => {
      mounted = false
    }
  }, [])

  const applyAuth = useCallback((data) => {
    setStoredToken(data.token)
    setUser(data.user)
    return data.user
  }, [])

  const login = useCallback(async (credentials) => applyAuth(await loginUser(credentials)), [applyAuth])
  const register = useCallback(async (credentials) => applyAuth(await registerUser(credentials)), [applyAuth])

  const logout = () => {
    setStoredToken(null)
    setUser(null)
  }

  const value = useMemo(() => ({
    user,
    isReady,
    isAuthenticated: !!user,
    login,
    register,
    logout,
  }), [user, isReady, login, register])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return context
}
