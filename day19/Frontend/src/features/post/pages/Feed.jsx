import { useState } from 'react'
import { useInfiniteQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { api } from '../../shared/api/client.js'
import { apiError } from '../../shared/utils/apiError.js'
import Post from '../components/Post.jsx'

export default function Feed() {
  const [mode, setMode] = useState('for-you')
  const { data, isLoading, error, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: ['feed', mode],
    queryFn: async ({ pageParam }) => {
      const response = await api.get('/post/feed', {
        params: { mode, ...(pageParam ? { cursor: pageParam } : {}) },
      })
      return { ...response.data.data, nextCursor: response.data.nextCursor }
    },
    initialPageParam: null,
    getNextPageParam: (lastPage) => lastPage.nextCursor || undefined,
  })

  if (isLoading) return <p className="page-status" role="status">Loading your feed…</p>
  if (error) {
    return (
      <section className="page-status" role="alert">
        <p>Could not load your feed: {apiError(error).message}</p>
        <button className="secondary-button" type="button" onClick={() => refetch()}>Try again</button>
      </section>
    )
  }

  const posts = data?.pages.flatMap((page) => page.posts || []) || []
  return (
    <section className="feed-page">
      <header className="page-heading">
        <p className="eyebrow">FROM YOUR CIRCLE</p>
        <h1>Your feed</h1>
      </header>
      <div className="feed-tabs" role="tablist" aria-label="Feed type">
        <button type="button" role="tab" aria-selected={mode === 'for-you'} className={mode === 'for-you' ? 'active' : ''} onClick={() => setMode('for-you')}>For you</button>
        <button type="button" role="tab" aria-selected={mode === 'following'} className={mode === 'following' ? 'active' : ''} onClick={() => setMode('following')}>Following</button>
      </div>
      {mode === 'following' && <p className="feed-description">Posts from you and people whose follow requests you’ve accepted.</p>}
      {mode === 'for-you' && <p className="feed-description">Recent posts from public accounts, plus your own posts.</p>}
      {posts.length ? (
        <>
          <div className="feed-list">{posts.map((post) => <Post key={post._id} post={post} />)}</div>
          {hasNextPage && <button className="secondary-button load-more" type="button" onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>{isFetchingNextPage ? 'Loading…' : 'Load more'}</button>}
        </>
      ) : (
        <div className="empty-panel">
          <h2>{mode === 'following' ? 'Your following feed is quiet' : 'No posts to show yet'}</h2>
          <p>{mode === 'following'
            ? 'This feed includes your posts and accepted follows. Pending requests do not appear until the other person accepts them.'
            : 'Public posts from other accounts will appear here when they share.'}</p>
          <Link to="/search">Find people in Explore</Link>
        </div>
      )}
    </section>
  )
}
