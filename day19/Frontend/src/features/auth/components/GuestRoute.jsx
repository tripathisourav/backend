import { Navigate, useLocation } from 'react-router'
import { useAuth } from '../hooks/useAuth.js'

// Login/register pages sirf guests ke liye; logged in user ko wapas us page par bhej dete hain
// jahan se woh login karne aaya tha (location.state.from).
const GuestRoute = ({ children }) => {
  const { user, initializing } = useAuth()
  const location = useLocation()

  if (initializing) {
    return (
      <main>
        <p>Checking your session…</p>
      </main>
    )
  }

  if (user) {
    const redirectTo = location.state?.from?.pathname || '/'
    return <Navigate to={redirectTo} replace />
  }

  return children
}

export default GuestRoute
