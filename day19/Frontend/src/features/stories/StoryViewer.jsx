import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import { api } from '../shared/api/client.js'
import { apiError } from '../shared/utils/apiError.js'

export default function StoryViewer() {
  const { userId } = useParams()
  const { data, isLoading, error } = useQuery({
    queryKey: ['stories', userId],
    queryFn: async () => (await api.get(`/stories/${userId}`)).data.data,
    enabled: Boolean(userId),
  })
  const stories = data?.stories || []

  return (
    <section className="feature-page">
      <Link to="/stories" className="text-link">← All stories</Link>
      {isLoading && <p className="page-status">Loading story…</p>}
      {error && <p className="form-error" role="alert">{apiError(error).message}</p>}
      {!isLoading && !error && !stories.length && <div className="empty-panel"><h1>No active stories</h1><p>This account has no stories available.</p></div>}
      <div className="story-viewer">
        {stories.map((story) => (
          <article className="story-viewer-card" key={story._id}>
            {story.mediaType === 'video' ? <video src={story.mediaUrl} controls playsInline /> : <img src={story.mediaUrl} alt={story.caption || 'Story'} />}
            {story.caption && <p>{story.caption}</p>}
          </article>
        ))}
      </div>
    </section>
  )
}
