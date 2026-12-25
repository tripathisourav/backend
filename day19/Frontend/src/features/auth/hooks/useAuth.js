// Hook layer: auth API + auth state ko components ke liye wrap karta hai.

import { useContext } from 'react'
import { AuthContext } from '../auth.context.js'
import { login, register } from '../services/auth.api.js'

export const useAuth = () => {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }

  const { user, setUser, loading, setLoading, initializing, authError, signOut } = context

  // identifier = email ya username (backend dono handle karta hai)
  const handleLogin = async (identifier, password) => {
    setLoading(true)

    try {
      const data = await login(identifier, password)
      setUser(data.user)
      return data.user
    } catch (err) {
      setUser(null)
      throw err // UI ko error dikhane ke liye upar bhej dete hain
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (username, email, password) => {
    setLoading(true)

    try {
      const data = await register(username, email, password)
      setUser(data.user)
      return data.user
    } catch (err) {
      setUser(null)
      throw err
    } finally {
      setLoading(false)
    }
  }

  return { user, setUser, loading, initializing, authError, signOut, handleLogin, handleRegister }
}
