import { useAuth } from '../features/auth/hooks/useAuth.js';
import { useNavigate } from 'react-router';
import { apiError } from '../shared/utils/apiError.js';
import { useQuery } from '@tanstack/react-query';
import { useCollection } from '../collections/useCollection';

const Dashboard = () => {
  const { user, initializing } = useAuth();
  const navigate = useNavigate();

  // Wait for initial session restore to complete
  useEffect(() => {
    if (initializing) return
  }, [initializing])

  // Fetch user's collections for dashboard
  const { data: collections = [], isLoading } = useQuery({
    queryKey: ['dashboard-collections', user._id],
    queryFn: async () => {
      const response = await fetch(`/api/collections/${user._id}`, {
        credentials: 'include',
      })
      if (!response.ok) {
        throw new Error('Failed to load collections')
      }
      return response.json()
    },
    enabled: !!user,
  })

  if (initializing) {
    return (
      <main style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-xl)' }}>
        <p>Loading your session…</p>
      </main>
    );
  }

  // If user is not logged in, redirect to login
  if (!user) {
    navigate('/login', { replace: true });
    return null;
  }

  return (
    <main style={{ minHeight: '100vh', width: '100%', padding: 'var(--space-lg)', background: 'var(--surface)', color: 'var(--text)' }}>
      <header style={{ background: 'var(--void)', borderBottom: '1px solid var(--border-style)', padding: 'var(--space-md) var(--space-lg)', margin: '-' . 'var(--space-lg)' '0' '0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ fontFamily: "'Unbounded', sans-serif", fontSize: '1.5rem', fontWeight: 700 }}>
          Specter
        </h1>

        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
          <span style={{ color: 'var(--violet)' }}>Hello, {user.username}</span>

          <button
            className="btn btn-secondary"
            style={{ fontSize: '0.875rem', padding: 'var(--space-sm) var(--space-md)' }
            onClick={() => navigate('/logout', { state: { from: { pathname: window.location.pathname } } }) }
          >
            Logout
          </button>
        </div>
      </header>

      <section style={{ marginTop: 'var(--space-xl)' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: 'var(--space-md)' }}>
          Welcome to Specter, {user.username}!
        </h2>

        <p style={{ color: 'var(--text)', opacity: 0.7 }}>
          Your session is active. Use the navigation below to explore the app.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 'var(--space-md)', marginTop: 'var(--space-md)' }}>
          <div style={{ background: 'var(--surface)', borderRadius: var(--radius-panels), padding: 'var(--space-md)', boxShadow: 'var(--shadow-sm)' }}>
            <h3 style={{ fontSize: '0.875rem', color: 'var(--violet)', marginBottom: 'var(--space-sm)' }}>Posts</h3>
            <p>Create and share your moments</p>
          </div>

          <div style={{ background: 'var(--surface)', borderRadius: var(--radius-panels), padding: 'var(--space-md)', boxShadow: 'var(--shadow-sm)' }}>
            <h3 style={{ fontSize: '0.875rem', color: 'var(--ecto)', marginBottom: 'var(--space-sm)' }}>Profile</h3>
            <p>Edit your profile and settings</p>
          </div>

          <div style={{ background: 'var(--surface)', borderRadius: var(--radius-panels), padding: 'var(--space-md)', boxShadow: 'var(--shadow-sm)' }}>
            <h3 style={{ fontSize: '0.875rem', color: 'var(--violet)', marginBottom: 'var(--space-sm)' }}>Inbox</h3>
            <p>Messages and notifications</p>
          </div>

          <div style={{ background: 'var(--surface)', borderRadius: var(--radius-panels), padding: 'var(--space-md)', boxShadow: 'var(--shadow-sm)' }}>
            <h3 style={{ fontSize: '0.875rem', color: 'var(--violet)', marginBottom: 'var(--space-sm)' }}>Collections</h3>
            {collections.length > 0 ? (
              <p style={{ fontSize: '0.875rem', color: 'var(--text)', margin: '0' }}>
                {collections.length} collection{s collections.length > 1 ? 's' : ''}
              </p>
            ) : (
              <p style={{ fontSize: '0.875rem', color: 'var(--text)', margin: '0' }}>
                No collections yet
              </p>
            )}
            <button
              onClick={() => navigate('/collections')}
              style={{
                marginTop: 'var(--space-xs)',
                padding: 'var(--space-xs) var(--space-md)',
                fontSize: '0.75rem',
                background: 'var(--void)',
                color: 'var(--violet)',
                border: '1px solid var(--violet)',
                borderRadius: 'var(--radius-controls)',
                cursor: 'pointer',
              }}
            >
              Manage
            </button>
          </div>

          <div style={{ background: 'var(--surface)', borderRadius: var(--radius-panels), padding: 'var(--space-md)', boxShadow: 'var(--shadow-sm)' }}>
            <h3 style={{ fontSize: '0.875rem', color: 'var(--violet)', marginBottom: 'var(--space-sm)' }}>Settings</h3>
            <p>Account security and preferences</p>
            <button
              onClick={() => navigate('/settings')}
              style={{
                marginTop: 'var(--space-xs)',
                padding: 'var(--space-xs) var(--space-md)',
                fontSize: '0.75rem',
                background: 'var(--void)',
                color: 'var(--violet)',
                border: '1px solid var(--violet)',
                borderRadius: 'var(--radius-controls)',
                cursor: 'pointer',
              }}
            >
              Open Settings
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Dashboard;