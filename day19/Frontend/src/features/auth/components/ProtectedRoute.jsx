import { Navigate, useLocation } from 'react-router'
import { useAuth } from '../hooks/useAuth.js'

// Login ke bina protected page khulne se roktа hai. Session check chalte waqt redirect nahi karte,
// warna refresh karte hi user /login par chala jata.
const ProtectedRoute = ({ children }) => {
  const { user, initializing } = useAuth()
  const location = useLocation()

  if (initializing) {
    return (
      <main>
        <p>Checking your session…</p>
      </main>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return children
}

export default ProtectedRoute
