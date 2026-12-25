import { Navigate, useLocation } from 'react-router'
import { useAuth } from '../hooks/useAuth.js'

// Login ke bina protected page khulne se roktа hai. Session check chalte waqt redirect nahi karte,
// warna refresh karte hi user /login par chala jata.
const ProtectedRoute = ({ children }) => {
  const { user, initializing, authError } = useAuth()
  const location = useLocation()

  if (initializing) {
    return (
      <main>
        <p>Checking your session…</p>
      </main>
    )
  }

  if (!user) {
    if (authError) {
      return (
        <main role="alert">
          <p>Unable to restore your session: {authError}</p>
        </main>
      )
    }
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return children
}

export default ProtectedRoute
