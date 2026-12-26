import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Heart, Mail, Bookmark, Share } from 'lucide-react'
import { useAuth } from '../auth/hooks/useAuth'
import { api } from '../shared/api/client'
import { apiError } from '../shared/utils/apiError.js'
import ReelPlayer from './ReelPlayer'
import CreateReelModal from './CreateReelModal'
import { useState } from 'react'

export default function ReelsPage() {
  const queryClient = useQueryClient()
  const { user } = useAuth?.() || {}
  const [isCreatingReel, setIsCreatingReel] = useState(false)

  const reelsQuery = useInfiniteQuery({
    queryKey: ['reels'],
    queryFn: async ({ pageParam }) => (await api.get('/reels', {
      params: { limit: 10, ...(pageParam ? { cursor: pageParam } : {}) },
    })).data.data,
    initialPageParam: null,
    getNextPageParam: (lastPage) => lastPage.nextCursor || undefined,
  })
  const reels = reelsQuery.data?.pages.flatMap((page) => page.reels || []) || []
  const likeMutation = useMutation({
    mutationFn: async ({ reelId, liked }) => api.post(`/reels/${reelId}/${liked ? 'unlike' : 'like'}`),
    onMutate: async ({ reelId, liked }) => {
      await queryClient.cancelQueries({ queryKey: ['reels'] })
      const previous = queryClient.getQueryData(['reels'])
      queryClient.setQueryData(['reels'], (current) => current && ({
        ...current,
        pages: current.pages.map((page) => ({
          ...page,
          reels: page.reels.map((reel) => reel._id === reelId ? {
            ...reel,
            liked: !liked,
            likesCount: Math.max(0, (reel.likesCount || 0) + (liked ? -1 : 1)),
          } : reel),
        })),
      }))
      return { previous }
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(['reels'], context.previous)
    },
  })

  // Create reel mutation
  const createMutation = useMutation({
    mutationFn: async (formData) => {
      const response = await api.post('/reels', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reels'] })
      setIsCreatingReel(false)
    },
    onError: (error) => {
      console.error('Create reel error:', error)
      setIsCreatingReel(false)
    },
  })

  return (
    <section className="feature-page reels-page">
      <header className="page-heading">
        <p className="eyebrow">SHORT FORM, LONG ECHO</p>
        <h1>Reels</h1>
      </header>
      <p className="reels-intro">Watch short videos from you and the people you follow.</p>

      {/* Loading / Error states */}
      {reelsQuery.isLoading && <p className="page-status">Loading reels…</p>}
      {reelsQuery.error && (
        <div className="empty-panel" role="alert">
          <p>{apiError(reelsQuery.error).message}</p>
          <button className="secondary-button" type="button" onClick={() => reelsQuery.refetch()}>Try again</button>
        </div>
      )}

      {/* Empty state */}
      {!reelsQuery.isLoading && !reelsQuery.error && !reels.length && (
        <div className="empty-panel">
          <h2>No reels yet</h2>
          <p>Reels from you and accepted follows will show up here.</p>
          <button
            className="secondary-button mt-4"
            onClick={() => setIsCreatingReel(true)}
          >
            Create First Reel
          </button>
        </div>
      )}

      {/* Reels Grid */}
      <div className="reels-grid">
        {reels.map((reel) => (
          <article className="reel-card" key={reel._id}>
            {/* Reel Player - only video, controls handled by player */}
            {reel.videoUrl ? (
              <ReelPlayer
                reel={reel}
                onLike={() => likeMutation.mutate({ reelId: reel._id, liked: false })}
                onDislike={() => likeMutation.mutate({ reelId: reel._id, liked: true })}
                onShare={() => alert('Share functionality coming soon')}
                onSeek={(time) => console.log('Seek to:', time)}
                onToggleCaption={() => console.log('Toggle captions')}
              />
            ) : (
              <div className="post-media-empty">Video unavailable</div>
            )}

            {/* Reel metadata overlay - visible on tap/hover */}
            <header className="reel-author">
              <span className="avatar-fallback" aria-hidden="true">
                {reel.user?.username?.[0]?.toUpperCase() || '?'}
              </span>
              <strong>@{reel.user?.username || 'member'}</strong>
            </header>

            <div className="reel-caption">
              <p>{reel.caption || 'Untitled reel'}</p>
              <span>{reel.viewsCount || 0} views</span>
            </div>

            {/* Action buttons - always visible */}
            <div className="reel-actions">
              <button
                className={`icon-button${reel.liked ? ' is-liked' : ''}`}
                type="button"
                aria-label={reel.liked ? 'Unlike reel' : 'Like reel'}
                onClick={() => likeMutation.mutate({ reelId: reel._id, liked: Boolean(reel.liked) })}
                disabled={likeMutation.isPending && likeMutation.variables?.reelId === reel._id}
              >
                <Heart size={18} fill={reel.liked ? 'currentColor' : 'none'} />
                <span>{reel.likesCount || 0}</span>
              </button>

              <button
                className="icon-button p-1 rounded hover:bg-black/20"
                aria-label="Save"
                onClick={() => alert('Save coming soon')}
              >
                <Bookmark size={16} />
              </button>

              <button
                className="icon-button p-1 rounded hover:bg-black/20"
                aria-label="Share"
                onClick={() => alert('Share coming soon')}
              >
                <Share size={16} />
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Pagination */}
      {reelsQuery.hasNextPage && (
        <button
          className="secondary-button load-more"
          type="button"
          onClick={() => reelsQuery.fetchNextPage()}
          disabled={reelsQuery.isFetchingNextPage}
        >
          {reelsQuery.isFetchingNextPage ? 'Loading…' : 'Load more reels'}
        </button>
      )}

      {/* Create Reel Modal */}
      {isCreatingReel && (
        <CreateReelModal
          isOpen={true}
          setIsOpen={setIsCreatingReel}
          onClose={() => setIsCreatingReel(false)}
        />
      )}
    </section>
  )
}