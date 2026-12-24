import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useAuth } from '../../hooks/useAuth.js'
import { apiError } from '../../shared/utils/apiError.js'

const CollectionsPage = () => {
  const { user, initializing } = useAuth()
  const navigate = useNavigate()

  // Wait for initial session restore
  useEffect(() => {
    if (initializing) return
  }, [initializing])

  if (!user) {
    return null
  }

  const { data, isLoading, error } = useQuery({
    queryKey: ['collections', user._id],
    queryFn: async () => {
      const response = await fetch(`/api/collections/${user._id}`, {
        credentials: 'include',
      })
      if (!response.ok) {
        throw new Error(apiError(response).message)
      }
      return response.json()
    },
    enabled: !!user,
  })

  if (isLoading) {
    return (
      <main style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-xl)' }}>
        <p>Loading collections…</p>
      </main>
    )
  }

  if (error) {
    return (
      <main style={{ padding: 'var(--space-lg)', color: 'var(--pulse)' }}>
        <p>Error loading collections: {apiError(error).message}</p>
        <button
          onClick={() => window.location.reload()}
          style={{
            marginTop: 'var(--space-md)',
            padding: 'var(--space-sm) var(--space-md)',
            background: 'var(--violet)',
            color: 'white',
            border: 'none',
            borderRadius: 'var(--radius-controls)',
            cursor: 'pointer',
          }}
        >
          Retry
        </button>
      </main>
    )
  }

  if (!data?.collections?.length) {
    return (
      <main style={{ padding: 'var(--space-xl)' }}>
        <p style={{ textAlign: 'center', color: 'var(--text)', opacity: 0.5 }}>
          No collections yet. Create your first collection!
        </p>
        <div style={{ marginTop: 'var(--space-md)', padding: 'var(--space-md)', background: 'var(--surface)', border: '2px solid var(--border-style)', borderRadius: 'var(--radius-controls)' }}>
          <p style={{ margin: 0, color: 'var(--text)' }}>You haven't created any collections yet.</p>
        </div>
      </main>
    )
  }

  return (
    <main style={{ width: '100%', padding: 'var(--space-lg)' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 'var(--space-md)' }}>
        {data.collections.map((collection) => (
          <div key={collection._id} style={{ background: 'var(--surface)', borderRadius: 'var(--radius-panels)', padding: 'var(--space-md)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border-style)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-sm)' }}>
              <h3 style={{ fontSize: '0.875rem', color: 'var(--violet)', fontWeight: 500 }}>
                {collection.name}
              </h3>
              <span style={{ fontSize: '0.75rem', color: 'var(--text)', opacity: 0.6 }}>
                {collection.postCount} posts
              </span>
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text)', opacity: 0.6, marginBottom: 'var(--space-sm)' }}>
              {collection.description || 'No description'}
            </p>
            <button
              style={{
                width: '100%',
                marginTop: 'var(--space-sm)',
                padding: 'var(--space-sm) var(--space-md)',
                fontSize: '0.875rem',
                background: 'var(--violet)',
                color: 'white',
                border: 'none',
                borderRadius: 'var(--radius-controls)',
                cursor: 'pointer',
                textAlign: 'left',
              }}
              onClick={() => navigate(`/collections/${collection._id}`, { replace: true }) }
            >
              View Collection
            </button>
          </div>
        ))}
      </div>
    </main>
  )
}

export default CollectionsPage