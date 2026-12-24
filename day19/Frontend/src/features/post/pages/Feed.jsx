import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useAuth } from '../hooks/useAuth.js'
import { usePost } from '../hook/usePost.js'
import { CommentList } from '../components/CommentList.jsx'
import { apiError } from '../shared/utils/apiError.js'

const Feed = () => {
  const { user, initializing } = useAuth()
  const { handleLikePost, handleUnlikePost, isLiked, likeError, unlikeError } = usePost()

  // Wait for initial session restore
  useEffect(() => {
    if (initializing) return
  }, [initializing])

  if (!user) {
    return null
  }

  const { data, isLoading, error } = useQuery({
    queryKey: ['feed'],
    queryFn: async () => {
      const response = await fetch('/api/post/feed', {
        credentials: 'include',
      })
      if (!response.ok) {
        throw new Error(apiError(response).message)
      }
      return response.json()
    },
    enabled: !!user,
    refetchWindow: Infinity, // Disable auto-refetch for now (optimistic updates handle state)
  })

  if (isLoading) {
    return (
      <main style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-xl)' }}>
        <p>Loading feed…</p>
      </main>
    )
  }

  if (error) {
    return (
      <main style={{ padding: 'var(--space-lg)', color: 'var(--pulse)' }}>
        <p>Error loading feed: {apiError(error).message}</p>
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

  if (!data?.posts?.length) {
    return (
      <main style={{ padding: 'var(--space-xl)' }}>
        <p style={{ textAlign: 'center', color: 'var(--text)', opacity: 0.5 }}>
          No posts yet. Share your first moment!
        </p>
      </main>
    )
  }

  return (
    <main style={{ width: '100%', padding: 'var(--space-lg)' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 'var(--space-md)' }}>
        {data.posts.map((post) => (
          <div key={post._id} style={{ marginBottom: 'var(--space-md)' }}>
            <Post post={post} />

            {/* Comments section below each post */}
            <CommentList postId={post._id} />
          </div>
        ))}
      </div>

      {/* Pagination/load more could go here */}
    </main>
  )
}

export default Feed