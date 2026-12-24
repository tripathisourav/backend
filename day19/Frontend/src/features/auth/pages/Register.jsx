import { useState } from 'react';
import { useAuth } from '../hooks/useAuth.js';
import { GuestRoute } from '../components/GuestRoute.jsx';
import { apiError } from '../shared/utils/apiError.js';

// Register page - guest only (redirects logged-in users)
export const Register = () => {
  const { user, initializing, handleRegister } = useAuth();
  const [form, setForm] = useState({ username: '', email: '', password: '', bio: '' });
  const [error, setError] = useState(null);

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    try {
      const data = await handleRegister(form.username, form.email, form.password);
      // Registration successful - user will be redirected
    } catch (err) {
      const apiErr = apiError(err);
      setError(apiErr.message);
    }
  };

  // If user is already logged in, redirect to home
  if (user && !initializing) {
    window.location.href = '/';
    return null;
  }

  return (
    <GuestRoute>
      <div className="form-container" style={{ maxWidth: '420px' }}>
        <h1>Create account</h1>

        {error && (
          <div style={{ background: 'rgba(255, 93, 143, 0.1)', border: '1px solid var(--pulse)', borderRadius: var(--radius-controls), padding: var(--space-md), marginBottom: var(--space-lg), color: var(--pulse) }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ marginBottom: var(--space-lg) }}>
          <div style={{ marginBottom: var(--space-md) }}>
            <label style={{ display: 'block', marginBottom: var(--space-xs), fontWeight: 500 }}>
              Username
            </label>
            <input
              type="text"
              placeholder("e.g. cher, alex123")
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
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
              minLength={3}
              maxLength={30}
              required
            />
          </div>

          <div style={{ marginBottom: var(--space-md) }}>
            <label style={{ display: 'block', marginBottom: var(--space-xs), fontWeight: 500 }}>
              Email
            </label>
            <input
              type="email"
              placeholder="enter email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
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
              minLength={8}
              required
            />
          </div>

          <div style={{ marginBottom: var(--space-md) }}>
            <label style={{ display: 'block', marginBottom: var(--space-xs), fontWeight: 500 }}>
              Bio (optional)
            </label>
            <textarea
              placeholder="Tell people who you are..."
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              style={{
                width: '100%',
                padding: var(--space-sm),
                fontSize: 1rem,
                border: '2px solid var(--border-style)',
                borderRadius: var(--radius-controls),
                background: 'var(--surface-variant)',
                color: var(--text),
                height: 3rem,
                resize: 'vertical'
              }}
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: var(--space-sm) }}>
            Sign Up
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: var(--space-lg), fontSize: 0.875rem, color: 'var(--text)' }}>
          Already have an account? <a href="/login" style={{ color: 'var(--violet)', textDecoration: 'none' }}>Log in</a>
        </p>
      </div>
    </GuestRoute>
  );
};