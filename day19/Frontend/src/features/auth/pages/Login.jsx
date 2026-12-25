import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../hooks/useAuth.js'
import { apiError } from '../../shared/utils/apiError.js'

export const Login = () => {
  const { handleLogin, loading } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [form, setForm] = useState({ identifier: '', password: '' })
  const [error, setError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    try {
      await handleLogin(form.identifier, form.password)
      navigate(location.state?.from?.pathname || '/', { replace: true })
    } catch (requestError) {
      setError(apiError(requestError).message)
    }
  }

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <p className="eyebrow">WELCOME BACK</p>
        <h1>Sign in to Specter</h1>
        <label htmlFor="identifier">Email or username</label>
        <input id="identifier" name="identifier" autoComplete="username" required value={form.identifier} onChange={(event) => setForm({ ...form, identifier: event.target.value })} />
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="primary-button" type="submit" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button>
        <p className="auth-switch">New to Specter? <Link to="/register">Create an account</Link></p>
      </form>
    </main>
  )
}
