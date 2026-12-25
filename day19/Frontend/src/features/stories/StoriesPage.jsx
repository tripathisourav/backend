import { useEffect, useMemo, useRef, useState } from 'react'
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router'
import { useAuth } from '../auth/hooks/useAuth.js'
import { api } from '../shared/api/client.js'
import { apiError } from '../shared/utils/apiError.js'

const imageTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'])
const videoTypes = new Set(['video/mp4', 'video/quicktime', 'video/webm'])

export default function StoriesPage() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const fileInput = useRef(null)
  const [file, setFile] = useState(null)
  const [caption, setCaption] = useState('')
  const [viewPrivacy, setViewPrivacy] = useState('public')
  const [highlightName, setHighlightName] = useState('')
  const [selectedHighlight, setSelectedHighlight] = useState('')
  const [selectedStory, setSelectedStory] = useState('')
  const [formError, setFormError] = useState('')
  const [uploadProgress, setUploadProgress] = useState(0)
  const previewUrl = useMemo(() => file ? URL.createObjectURL(file) : null, [file])

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
  }, [previewUrl])

  const publicQuery = useInfiniteQuery({
    queryKey: ['stories', 'public'],
    queryFn: async ({ pageParam }) => {
      const response = await api.get('/stories/public', {
      params: pageParam ? { cursor: pageParam } : {},
      })
      return { ...response.data.data, nextCursor: response.data.nextCursor }
    },
    initialPageParam: null,
    getNextPageParam: (lastPage) => lastPage.nextCursor || undefined,
  })
  const ownStoriesQuery = useQuery({
    queryKey: ['stories', 'owner', user?._id],
    queryFn: async () => (await api.get(`/stories/${user._id}`)).data.data.stories || [],
    enabled: Boolean(user?._id),
  })
  const highlightsQuery = useQuery({
    queryKey: ['stories', 'highlights'],
    queryFn: async () => (await api.get('/stories/highlights')).data.data.highlights || [],
  })
  const stories = publicQuery.data?.pages.flatMap((page) => page.stories || []) || []
  const ownStories = ownStoriesQuery.data || []
  const highlights = highlightsQuery.data || []
  const uploadStory = useMutation({
    mutationFn: async () => {
      const body = new FormData()
      body.append('media', file)
      body.append('caption', caption)
      body.append('viewPrivacy', viewPrivacy)
      return api.post('/stories', body, {
        onUploadProgress: (event) => {
          if (event.total) setUploadProgress(Math.round((event.loaded / event.total) * 100))
        },
      })
    },
    onSuccess: async () => {
      setFile(null)
      setCaption('')
      setFormError('')
      setUploadProgress(0)
      if (fileInput.current) fileInput.current.value = ''
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['stories', 'public'] }),
        queryClient.invalidateQueries({ queryKey: ['stories', 'owner', user?._id] }),
      ])
    },
    onError: (error) => {
      setUploadProgress(0)
      setFormError(apiError(error).message)
    },
  })
  const createHighlight = useMutation({
    mutationFn: async () => api.post('/stories/highlights', { name: highlightName.trim() }),
    onSuccess: async (response) => {
      setHighlightName('')
      setSelectedHighlight(response.data.data.highlight._id)
      await queryClient.invalidateQueries({ queryKey: ['stories', 'highlights'] })
    },
  })
  const addStoryToHighlight = useMutation({
    mutationFn: async () => api.post(`/stories/highlights/${selectedHighlight}/stories`, { storyId: selectedStory }),
    onSuccess: async () => {
      setSelectedStory('')
      await queryClient.invalidateQueries({ queryKey: ['stories', 'highlights'] })
    },
  })
  const { hasNextPage, fetchNextPage, isFetchingNextPage } = publicQuery

  const selectMedia = (event) => {
    const selected = event.target.files?.[0]
    if (!selected) return
    const validImage = imageTypes.has(selected.type) && selected.size <= 10 * 1024 * 1024
    const validVideo = videoTypes.has(selected.type) && selected.size <= 100 * 1024 * 1024
    if (!validImage && !validVideo) {
      setFile(null)
      setFormError('Choose a supported image up to 10 MB or MP4/MOV/WebM video up to 100 MB.')
      event.target.value = ''
      return
    }
    setFile(selected)
    setFormError('')
  }

  const storyGroups = [...stories.reduce((groups, story) => {
    const ownerId = story.user?._id || story.userId
    if (!ownerId || ownerId === user?._id) return groups
    const group = groups.get(ownerId) || { ownerId, username: story.user?.username || 'member', stories: [] }
    group.stories.push(story)
    groups.set(ownerId, group)
    return groups
  }, new Map()).values()]

  return (
    <section className="feature-page stories-page">
      <header className="page-heading"><p className="eyebrow">MOMENTS THAT MOVE</p><h1>Stories</h1></header>

      <section className="settings-card story-composer" aria-labelledby="story-composer-heading">
        <h2 id="story-composer-heading">Share a story</h2>
        <p>Stories expire automatically after 24 hours. Choose who can see this one.</p>
        <form className="story-form" onSubmit={(event) => { event.preventDefault(); if (file) uploadStory.mutate() }}>
          <label htmlFor="story-media">Photo or video</label>
          <input
            ref={fileInput}
            id="story-media"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif,video/mp4,video/quicktime,video/webm"
            onChange={selectMedia}
            required
          />
          {previewUrl && (file.type.startsWith('video/')
            ? <video className="story-upload-preview" src={previewUrl} controls playsInline />
            : <img className="story-upload-preview" src={previewUrl} alt="Selected story preview" />)}
          <label htmlFor="story-caption">Caption</label>
          <textarea id="story-caption" value={caption} onChange={(event) => setCaption(event.target.value)} maxLength={300} rows={2} />
          <label htmlFor="story-privacy">Audience</label>
          <select id="story-privacy" value={viewPrivacy} onChange={(event) => setViewPrivacy(event.target.value)}>
            <option value="public">Public</option>
            <option value="followers">Accepted followers</option>
            <option value="close_friends">Close friends</option>
          </select>
          {viewPrivacy === 'close_friends' && <Link to="/settings/close-friends">Manage your close friends</Link>}
          {uploadStory.isPending && (
            <p className="page-status" role="status">
              {uploadProgress < 100 ? `Uploading media… ${uploadProgress}%` : 'Saving story…'}
            </p>
          )}
          {formError && <p className="form-error" role="alert">{formError}</p>}
          {uploadStory.isSuccess && <p className="form-success" role="status">Story shared. It will expire in 24 hours.</p>}
          <button className="primary-button" type="submit" disabled={!file || uploadStory.isPending}>
            {uploadStory.isPending ? 'Sharing…' : 'Share story'}
          </button>
        </form>
      </section>

      <section className="story-feed-section" aria-labelledby="active-stories-heading">
        <div className="page-heading"><h2 id="active-stories-heading">Active stories</h2></div>
        {user?._id && ownStories.length > 0 && (
          <Link className="story-card own-story-card" to={`/stories/view/${user._id}`}>
            <span className="story-avatar">{user.username?.[0]?.toUpperCase() || 'Y'}</span>
            <strong>Your story · {ownStories.length}</strong>
            <span>View or manage your active stories</span>
          </Link>
        )}
        {ownStoriesQuery.error && <p className="form-error" role="alert">Could not load your stories: {apiError(ownStoriesQuery.error).message}</p>}
        {publicQuery.isLoading && <p className="page-status">Loading stories…</p>}
        {publicQuery.error && <div className="empty-panel" role="alert"><p>{apiError(publicQuery.error).message}</p><button className="secondary-button" type="button" onClick={() => publicQuery.refetch()}>Try again</button></div>}
        {!publicQuery.isLoading && !publicQuery.error && !storyGroups.length && (
          <div className="empty-panel"><h2>No active stories right now</h2><p>Share a story above, or check back when your circle posts.</p></div>
        )}
        <div className="stories-grid">
          {storyGroups.map((group) => (
            <Link className="story-card" key={group.ownerId} to={`/stories/view/${group.ownerId}`}>
              {group.stories[0].mediaUrl
                ? <img src={group.stories[0].mediaUrl} alt={group.stories[0].caption || `Story by ${group.username}`} loading="lazy" />
                : <div className="post-media-empty">Story unavailable</div>}
              <span>@{group.username} · {group.stories.length} {group.stories.length === 1 ? 'story' : 'stories'}</span>
            </Link>
          ))}
        </div>
        {hasNextPage && <button className="secondary-button load-more" type="button" onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>{isFetchingNextPage ? 'Loading…' : 'Load more stories'}</button>}
      </section>

      <section className="settings-card story-highlights" aria-labelledby="story-highlights-heading">
        <div className="page-heading"><h2 id="story-highlights-heading">Highlights</h2><p>Keep selected active stories on your profile.</p></div>
        {highlightsQuery.error && <p className="form-error" role="alert">Could not load highlights: {apiError(highlightsQuery.error).message}</p>}
        {createHighlight.error && <p className="form-error" role="alert">Could not create highlight: {apiError(createHighlight.error).message}</p>}
        {addStoryToHighlight.error && <p className="form-error" role="alert">Could not add story: {apiError(addStoryToHighlight.error).message}</p>}
        <form className="inline-form" onSubmit={(event) => { event.preventDefault(); if (highlightName.trim()) createHighlight.mutate() }}>
          <label className="sr-only" htmlFor="highlight-name">Highlight name</label>
          <input id="highlight-name" value={highlightName} onChange={(event) => setHighlightName(event.target.value)} placeholder="New highlight name" maxLength={50} required />
          <button className="secondary-button" type="submit" disabled={createHighlight.isPending}>Create highlight</button>
        </form>
        {highlights.length > 0 && ownStories.length > 0 && (
          <form className="inline-form highlight-add-form" onSubmit={(event) => { event.preventDefault(); if (selectedHighlight && selectedStory) addStoryToHighlight.mutate() }}>
            <label className="sr-only" htmlFor="select-highlight">Highlight</label>
            <select id="select-highlight" value={selectedHighlight} onChange={(event) => setSelectedHighlight(event.target.value)} required>
              <option value="">Choose highlight</option>
              {highlights.map((highlight) => <option key={highlight._id} value={highlight._id}>{highlight.title}</option>)}
            </select>
            <label className="sr-only" htmlFor="select-story">Your active story</label>
            <select id="select-story" value={selectedStory} onChange={(event) => setSelectedStory(event.target.value)} required>
              <option value="">Choose your story</option>
              {ownStories.map((story) => <option key={story._id} value={story._id}>{story.caption || new Date(story.createdAt).toLocaleString()}</option>)}
            </select>
            <button className="primary-button" type="submit" disabled={addStoryToHighlight.isPending}>Add story</button>
          </form>
        )}
        {highlightsQuery.isLoading && <p className="page-status">Loading highlights…</p>}
        {!highlightsQuery.isLoading && !highlights.length && <p className="follow-request-empty">No highlights yet.</p>}
        <div className="story-highlight-list">
          {highlights.map((highlight) => (
            <article className="story-highlight-card" key={highlight._id}>
              <h3>{highlight.title}</h3>
              <div className="story-highlight-items">
                {(highlight.storyIds || []).map((story) => (
                  <Link key={story._id} to={`/stories/view/${user._id}`}>
                    {story.mediaType === 'video'
                      ? <video src={story.mediaUrl} muted playsInline />
                      : <img src={story.mediaUrl} alt={story.caption || 'Highlighted story'} />}
                  </Link>
                ))}
                {!highlight.storyIds?.length && <p>No active stories in this highlight.</p>}
              </div>
            </article>
          ))}
        </div>
      </section>
    </section>
  )
}
