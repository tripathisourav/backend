import { useEffect, useState } from 'react'
import { AuthContext } from './auth.context.js'
import { getMe, logout as logoutRequest } from './services/auth.api.js'

// State Layer for Authentication
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(false)
  const [initializing, setInitializing] = useState(true)
  const [authError, setAuthError] = useState(null)

  useEffect(() => {
    let isCancelled = false

    async function restoreSession() {
      try {
        const data = await getMe()
        if (!isCancelled) {
          setUser(data.user)
          setAuthError(null)
        }
      } catch (error) {
        if (!isCancelled) {
          setUser(null)
          if (error.response?.status !== 401) {
            setAuthError(error.response?.data?.error?.message || error.message)
          }
        }
      } finally {
        if (!isCancelled) setInitializing(false)
      }
    }

    restoreSession()

    return () => {
      isCancelled = true
    }
  }, [])

  const signOut = async () => {
    setLoading(true)
    try {
      await logoutRequest()
      setUser(null)
      setAuthError(null)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthContext.Provider value={{ user, setUser, loading, setLoading, initializing, authError, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}
