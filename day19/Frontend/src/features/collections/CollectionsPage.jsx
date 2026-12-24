import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { apiError } from '../../shared/utils/apiError'
import { showToast, closeToast } from '../../utils/toasts'
import { useCollection } from './useCollection'
import Collection from './Collection'

const CollectionsPage = () => {
  const { user, initializing } = useAuth()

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

  const {
    collections,
    isCreatingCollection,
    isAddingPost,
    isRemovingPost,
    isDeletingCollection,
    createCollection,
    addPostToCollection,
    removePostFromCollection,
    deleteCollection,
    createError,
    addPostError,
    removePostError,
    deleteError,
  } = useCollection()

  // Handle create collection from this page
  const handleCreateCollection = async (name, description) => {
    await createCollection(name, description)
    closeToast()
    showToast('Collection created successfully')
  }

  if (!data?.collections?.length && !isCreatingCollection) {
    return (
      <main style={{ padding: 'var(--space-xl)' }}>
        <h2 style={{ color: 'var(--violet)', marginBottom: 'var(--space-md)' }}>
          Your Collections
        </h2>
        <p style={{ color: 'var(--text)', opacity: 0.5, marginBottom: 'var(--space-md)' }}>
          No collections yet. Create your first collection!
        </p>
        <div style={{ background: 'var(--surface)', border: '2px solid var(--border-style)', borderRadius: 'var(--radius-controls)', padding: 'var(--space-md)' }}>
          <p style={{ margin: 0, color: 'var(--text)' }}>You haven't created any collections yet.</p>
        </div>
        <div style={{ marginTop: 'var(--space-md)' }}>
          <button
            onClick={() => handleCreateCollection('New Collection', '')}
            style={{
              width: '100%',
              padding: 'var(--space-sm) var(--space-md)',
              fontSize: '0.875rem',
              background: 'var(--violet)',
              color: 'white',
              border: 'none',
              borderRadius: 'var(--radius-controls)',
              cursor: 'pointer',
            }}
          >
            Create First Collection
          </button>
        </div>
      </main>
    )
  }

  return (
    <main style={{ padding: 'var(--space-lg)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
        <h2 style={{ color: 'var(--violet)', fontSize: '1.5rem' }}>
          Your Collections
        </h2>
        <div style={{ }}>
          {isCreatingCollection && (
            <p style={{ color: 'var(--violet)', fontSize: '0.875rem' }}>
              Creating collection…
            </p>
          )}
          {!isCreatingCollection && (
            <button
              onClick={() => handleCreateCollection('New Collection', '')}
              style={{
                padding: 'var(--space-sm) var(--space-md)',
                fontSize: '0.875rem',
                background: 'var(--violet)',
                color: 'white',
                border: 'none',
                borderRadius: 'var(--radius-controls)',
                cursor: 'pointer',
              }}
            >
              Create Collection
            </button>
          }}
        </div>
      </div>

      {isLoading && (
        <div style={{ padding: 'var(--space-md)', textAlign: 'center', color: 'var(--text)' }}>
          Loading collections…
        </div>
      )}

      {error && (
        <div style={{ padding: 'var(--space-md)', color: 'var(--pulse)' }}>
          Error loading collections: {apiError(error).message}
        </div>
      )}

      {!data?.collections?.length && isCreatingCollection && (
        <div style={{ padding: 'var(--space-md)', textAlign: 'center', color: 'var(--text)' }}>
          Creating your first collection…
        </div>
      )}

      {data.collections.length > 0 && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
          gap: 'var(--space-md)',
        }}>
          {data.collections.map((collection) => (
            <Collection
              key={collection._id}
              collectionId={collection._id}
              collections={collections}
            />
          ))}
        </div>
      )}

      {/* Show empty state when no collections */}
      {data.collections.length === 0 && !isCreatingCollection && (
        <div style={{ padding: 'var(--space-lg)', textAlign: 'center' }}>
          <p style={{ color: 'var(--text)', opacity: 0.5 }}>
            No collections yet. Create your first collection!
          </p>
          <div style={{ marginTop: 'var(--space-md)', background: 'var(--surface)', border: '2px solid var(--border-style)', borderRadius: 'var(--radius-controls)', padding: 'var(--space-md)' }}>
            <p style={{ margin: 0, color: 'var(--text)' }}>You haven't created any collections yet.</p>
          </div>
        </div>
      )}
    </main>
  )
}

export default CollectionsPage