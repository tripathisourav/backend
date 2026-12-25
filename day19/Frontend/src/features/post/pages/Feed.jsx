import { useInfiniteQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { api } from '../../shared/api/client.js'
import { apiError } from '../../shared/utils/apiError.js'
import Post from '../components/Post.jsx'

export default function Feed() {
  const { data, isLoading, error, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: ['feed'],
    queryFn: async ({ pageParam }) => {
      const response = await api.get('/post/feed', { params: pageParam ? { cursor: pageParam } : {} })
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
      {posts.length ? (
        <>
          <div className="feed-list">{posts.map((post) => <Post key={post._id} post={post} />)}</div>
          {hasNextPage && <button className="secondary-button load-more" type="button" onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>{isFetchingNextPage ? 'Loading…' : 'Load more'}</button>}
        </>
      ) : (
        <div className="empty-panel">
          <h2>Your feed is quiet for now</h2>
          <p>When people you follow share a post, it will appear here.</p>
          <Link to="/search">Explore Specter</Link>
        </div>
      )}
    </section>
  )
}
