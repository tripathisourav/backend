import { useState } from 'react';
import { useAuth } from '../hooks/useAuth.js';
import { GuestRoute } from '../components/GuestRoute.jsx';
import { apiError } from '../shared/utils/apiError.js';

// Login page - guest only (redirects logged-in users)
export const Login = () => {
  const { user, initializing, handleLogin } = useAuth();
  const [form, setForm] = useState({ identifier: '', password: '', remember: false });
  const [error, setError] = useState(null);

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    try {
      const data = await handleLogin(form.identifier, form.password);
      // Login successful - user will be redirected by useAuth state
    } catch (err) {
      const apiErr = apiError(err);
      setError(apiErr.message);
    }
  };

  // If user is already logged in, redirect to home
  if (user && !initializing) {
    // Redirect to home/dashboard
    // In a real app, use navigation
    window.location.href = '/';
    return null;
  }

  return (
    <GuestRoute>
      <div className="form-container" style={{ maxWidth: '420px' }}>
        <h1>Welcome back</h1>

        {error && (
          <div style={{ background: 'rgba(255, 93, 143, 0.1)', border: '1px solid var(--pulse)', borderRadius: var(--radius-controls), padding: var(--space-md), marginBottom: var(--space-lg), color: var(--pulse) }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ marginBottom: var(--space-lg) }}>
          <div style={{ marginBottom: var(--space-md) }}>
            <label style={{ display: 'block', marginBottom: var(--space-xs), fontWeight: 500 }}>
              Email or Username
            </label>
            <input
              type="text"
              placeholder="enter email or username"
              value={form.identifier}
              onChange={(e) => setForm({ ...form, identifier: e.target.value })}
              style={{
                width: '100%',
                padding: var(--space-sm),
                fontSize: 1rem,
                border: '2px solid var(--border-style)',
                borderRadius: var(--radius-controls),
                background: 'var(--surface-variant)',
                color: var(--text),
                '&:focus': { borderColor: var(--violet), outline: 'none' }
              }}
              required
            />
          </div>

          <div style={{ marginBottom: var(--space-md) }}>
            <label style={{ display: 'block', marginBottom: var(--space-xs), fontWeight: 500 }}>
              Password
            </label>
            <input
              type="password"
              placeholder="enter password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              style={{
                width: '100%',
                padding: var(--space-sm),
                fontSize: 1rem,
                border: '2px solid var(--border-style)',
                borderRadius: var(--radius-controls),
                background: 'var(--surface-variant)',
                color: var(--text),
                '&:focus': { borderColor: var(--violet), outline: 'none' }
              }}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: var(--space-sm) }}>
            Log In
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: var(--space-lg), fontSize: 0.875rem, color: 'var(--text)' }}>
          Don't have an account? <a href="/register" style={{ color: 'var(--violet)', textDecoration: 'none' }}>Register</a>
        </p>
      </div>
    </GuestRoute>
  );
};