import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Heart } from 'lucide-react'
import { api } from '../shared/api/client.js'
import { apiError } from '../shared/utils/apiError.js'

export default function ReelsPage() {
  const queryClient = useQueryClient()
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

  return (
    <section className="feature-page reels-page">
      <header className="page-heading"><p className="eyebrow">SHORT FORM, LONG ECHO</p><h1>Reels</h1></header>
      <p className="reels-intro">Watch short videos from you and the people you follow.</p>
      {reelsQuery.isLoading && <p className="page-status">Loading reels…</p>}
      {reelsQuery.error && <div className="empty-panel" role="alert"><p>{apiError(reelsQuery.error).message}</p><button className="secondary-button" type="button" onClick={() => reelsQuery.refetch()}>Try again</button></div>}
      {!reelsQuery.isLoading && !reelsQuery.error && !reels.length && <div className="empty-panel"><h2>No reels yet</h2><p>Reels from you and accepted follows will show up here.</p></div>}
      <div className="reels-grid">
        {reels.map((reel) => (
          <article className="reel-card" key={reel._id}>
            <header className="reel-author">
              <span className="avatar-fallback" aria-hidden="true">{reel.user?.username?.[0]?.toUpperCase() || '?'}</span>
              <strong>@{reel.user?.username || 'member'}</strong>
            </header>
            {reel.videoUrl ? <video src={reel.videoUrl} controls playsInline preload="metadata" poster={reel.thumbnailUrl || undefined}>{'Your browser does not support video playback.'}</video> : <div className="post-media-empty">Video unavailable</div>}
            <div className="reel-caption">
              <p>{reel.caption || 'Untitled reel'}</p>
              <span>{reel.viewsCount || 0} views</span>
            </div>
            <button
              className={`icon-button${reel.liked ? ' is-liked' : ''}`}
              type="button"
              aria-label={reel.liked ? 'Unlike reel' : 'Like reel'}
              disabled={likeMutation.isPending && likeMutation.variables?.reelId === reel._id}
              onClick={() => likeMutation.mutate({ reelId: reel._id, liked: Boolean(reel.liked) })}
            >
              <Heart size={19} fill={reel.liked ? 'currentColor' : 'none'} />
              <span>{reel.likesCount || 0}</span>
            </button>
            {likeMutation.isError && likeMutation.variables?.reelId === reel._id && <p className="form-error" role="alert">{apiError(likeMutation.error).message}</p>}
          </article>
        ))}
      </div>
      {reelsQuery.hasNextPage && <button className="secondary-button load-more" type="button" onClick={() => reelsQuery.fetchNextPage()} disabled={reelsQuery.isFetchingNextPage}>{reelsQuery.isFetchingNextPage ? 'Loading…' : 'Load more reels'}</button>}
    </section>
  )
}
