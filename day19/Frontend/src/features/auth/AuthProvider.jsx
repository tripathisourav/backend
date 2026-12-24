import { useEffect, useState } from 'react'
import { AuthContext } from './auth.context.js'
import { getMe } from './services/auth.api.js'

// State Layer for Authentication
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(false) // login/register jaise actions ke liye
  const [initializing, setInitializing] = useState(true) // page load par session check chal raha hai

  // Pehle frontend getMe call hi nahi karta tha, isliye refresh par user ud jata tha.
  // Ab har load par cookie se session restore hota hai.
  useEffect(() => {
    let isCancelled = false

    async function restoreSession() {
      try {
        const data = await getMe()
        if (!isCancelled) setUser(data.user)
      } catch {
        // 401 matlab cookie nahi hai ya expire ho gayi -> guest user
        if (!isCancelled) setUser(null)
      } finally {
        if (!isCancelled) setInitializing(false)
      }
    }

    restoreSession()

    // StrictMode/unmount me stale setState se bachne ke liye
    return () => {
      isCancelled = true
    }
  }, [])

  return (
    <AuthContext.Provider value={{ user, setUser, loading, setLoading, initializing }}>
      {children}
    </AuthContext.Provider>
  )
}
