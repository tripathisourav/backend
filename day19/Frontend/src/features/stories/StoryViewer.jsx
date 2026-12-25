import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import { useAuth } from '../auth/hooks/useAuth.js'
import { api } from '../shared/api/client.js'
import { apiError } from '../shared/utils/apiError.js'

export default function StoryViewer() {
  const { userId } = useParams()
  return <StoryViewerForUser key={userId} userId={userId} />
}

function StoryViewerForUser({ userId }) {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const queryKey = ['stories', userId]
  const { data, isLoading, error } = useQuery({
    queryKey,
    queryFn: async () => (await api.get(`/stories/${userId}`)).data.data,
    enabled: Boolean(userId),
  })
  const stories = data?.stories || []
  const currentStory = stories[currentIndex]
  const currentStoryId = currentStory?._id
  const isOwner = user?._id === userId
  const recordView = useMutation({
    mutationFn: async (storyId) => api.post(`/stories/${storyId}/view`),
  })
  const recordViewMutation = recordView.mutate
  const deleteStory = useMutation({
    mutationFn: async () => api.delete(`/stories/${currentStory._id}`),
    onSuccess: async () => {
      setConfirmDelete(false)
      setCurrentIndex((index) => Math.max(0, index - 1))
      await Promise.all([
        queryClient.invalidateQueries({ queryKey }),
        queryClient.invalidateQueries({ queryKey: ['stories', 'public'] }),
        queryClient.invalidateQueries({ queryKey: ['stories', 'owner', userId] }),
        queryClient.invalidateQueries({ queryKey: ['stories', 'highlights'] }),
      ])
    },
  })

  useEffect(() => {
    if (currentStoryId && !isOwner) recordViewMutation(currentStoryId)
  }, [currentStoryId, isOwner, recordViewMutation])

  return (
    <section className="feature-page story-viewer-page">
      <Link to="/stories" className="text-link">← All stories</Link>
      {isLoading && <p className="page-status">Loading story…</p>}
      {error && <p className="form-error" role="alert">{apiError(error).message}</p>}
      {!isLoading && !error && !stories.length && <div className="empty-panel"><h1>No active stories</h1><p>This account has no stories available.</p></div>}
      {currentStory && (
        <article className="story-player" aria-label={`Story ${currentIndex + 1} of ${stories.length}`}>
          <div className="story-progress" aria-label={`Story ${currentIndex + 1} of ${stories.length}`}>
            {stories.map((story, index) => <span key={story._id} className={index <= currentIndex ? 'complete' : ''} />)}
          </div>
          <header className="story-player-header">
            <strong>@{currentStory.user?.username || 'member'}</strong>
            <time dateTime={currentStory.createdAt}>{new Date(currentStory.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time>
            {isOwner && <span className="story-view-count">{currentStory.viewsCount || 0} views</span>}
          </header>
          {currentStory.mediaType === 'video'
            ? <video className="story-player-media" src={currentStory.mediaUrl} controls playsInline autoPlay />
            : <img className="story-player-media" src={currentStory.mediaUrl} alt={currentStory.caption || `Story ${currentIndex + 1}`} />}
          {currentStory.caption && <p className="story-player-caption">{currentStory.caption}</p>}
          <div className="story-player-actions">
            <button className="secondary-button" type="button" onClick={() => setCurrentIndex((index) => Math.max(0, index - 1))} disabled={currentIndex === 0}>Previous</button>
            {currentIndex < stories.length - 1
              ? <button className="primary-button" type="button" onClick={() => setCurrentIndex((index) => index + 1)}>Next</button>
              : <Link className="primary-button" to="/stories">Done</Link>}
            {isOwner && !confirmDelete && <button className="text-button" type="button" onClick={() => setConfirmDelete(true)}>Delete story</button>}
            {isOwner && confirmDelete && (
              <span className="story-delete-confirm">
                <span>Delete this story?</span>
                <button className="text-button" type="button" onClick={() => deleteStory.mutate()} disabled={deleteStory.isPending}>Confirm</button>
                <button className="text-button" type="button" onClick={() => setConfirmDelete(false)}>Keep</button>
              </span>
            )}
          </div>
          {deleteStory.error && <p className="form-error" role="alert">Could not delete story: {apiError(deleteStory.error).message}</p>}
          {recordView.error && <p className="form-error" role="alert">Could not record story view: {apiError(recordView.error).message}</p>}
        </article>
      )}
    </section>
  )
}
