import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { useAuth } from '../auth/hooks/useAuth.js'
import { api } from '../shared/api/client.js'
import { apiError } from '../shared/utils/apiError.js'

export default function StoriesPage() {
  const { user } = useAuth()
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['stories', 'public'],
    queryFn: async () => (await api.get('/stories/public')).data.data,
  })
  const stories = data?.stories || []

  return (
    <section className="feature-page">
      <header className="page-heading"><p className="eyebrow">MOMENTS THAT MOVE</p><h1>Stories</h1></header>
      {user && <Link className="secondary-button" to={`/stories/view/${user._id}`}>View your stories</Link>}
      {isLoading && <p className="page-status">Loading stories…</p>}
      {error && <div className="empty-panel" role="alert"><p>{apiError(error).message}</p><button className="secondary-button" type="button" onClick={() => refetch()}>Try again</button></div>}
      {!isLoading && !error && !stories.length && <div className="empty-panel"><h2>No public stories right now</h2><p>Check back when your circle shares a moment.</p></div>}
      <div className="stories-grid">
        {stories.map((story) => (
          <Link className="story-card" key={story._id} to={`/stories/view/${story.user?._id || story.userId}`}>
            {story.mediaUrl ? <img src={story.mediaUrl} alt={story.caption || 'Story'} loading="lazy" /> : <div className="post-media-empty">Story unavailable</div>}
            <span>@{story.user?.username || 'member'}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}
