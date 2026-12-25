import { useQuery } from '@tanstack/react-query'
import { api } from '../shared/api/client.js'
import { apiError } from '../shared/utils/apiError.js'

export default function ReelsPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['reels'],
    queryFn: async () => (await api.get('/reels')).data.data,
  })
  const reels = data?.reels || []

  return (
    <section className="feature-page">
      <header className="page-heading"><p className="eyebrow">SHORT FORM, LONG ECHO</p><h1>Reels</h1></header>
      {isLoading && <p className="page-status">Loading reels…</p>}
      {error && <div className="empty-panel" role="alert"><p>{apiError(error).message}</p><button className="secondary-button" type="button" onClick={() => refetch()}>Try again</button></div>}
      {!isLoading && !error && !reels.length && <div className="empty-panel"><h2>No reels yet</h2><p>Short videos from your circle will show up here.</p></div>}
      <div className="reels-grid">
        {reels.map((reel) => (
          <article className="reel-card" key={reel._id}>
            {reel.videoUrl ? <video src={reel.videoUrl} controls playsInline preload="metadata" poster={reel.thumbnailUrl || undefined}>{'Your browser does not support video playback.'}</video> : <div className="post-media-empty">Video unavailable</div>}
            <p>{reel.caption || 'Untitled reel'}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
