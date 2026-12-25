import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router'
import { api } from '../shared/api/client.js'
import { apiError } from '../shared/utils/apiError.js'
import PendingFollowRequests from './PendingFollowRequests.jsx'

export default function SearchPage() {
  const [query, setQuery] = useState('')
  const [submittedQuery, setSubmittedQuery] = useState('')
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const followUser = useMutation({
    mutationFn: async (person) => {
      if (person.followStatus === 'pending' || person.followStatus === 'accepted') {
        await api.post(`/users/unfollow/${person._id}`)
        return null
      }
      const response = await api.post(`/users/follow/${person._id}`)
      return response.data.data.follow.status
    },
    onSuccess: (followStatus, person) => {
      queryClient.setQueryData(['search', submittedQuery], (current) => current && ({
        ...current,
        users: current.users.map((user) => (
          user._id === person._id ? { ...user, followStatus } : user
        )),
      }))
      queryClient.invalidateQueries({ queryKey: ['search'] })
    },
  })
  const recentQuery = useQuery({
    queryKey: ['search', 'recent'],
    queryFn: async () => (await api.get('/search/recent')).data.data.recentSearches || [],
  })
  const saveSearch = useMutation({
    mutationFn: (searchQuery) => api.post('/search/recent', { query: searchQuery, type: 'all' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['search', 'recent'] }),
  })
  const clearSearches = useMutation({
    mutationFn: () => api.delete('/search/recent'),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['search', 'recent'] }),
  })
  const { data, isLoading, error } = useQuery({
    queryKey: ['search', submittedQuery],
    queryFn: async () => {
      const [usersResponse, postsResponse] = await Promise.all([
        api.get('/search/users', { params: { query: submittedQuery } }),
        api.get('/search/posts', { params: { query: submittedQuery, type: 'all', limit: 20 } }),
      ])
      return {
        users: usersResponse.data.data.users || [],
        posts: postsResponse.data.data.posts || [],
      }
    },
    enabled: Boolean(submittedQuery),
  })

  const submit = (event) => {
    event.preventDefault()
    const nextQuery = query.trim()
    setSubmittedQuery(nextQuery)
    if (nextQuery) saveSearch.mutate(nextQuery)
  }

  return (
    <section className="feature-page">
      <header className="page-heading"><p className="eyebrow">FIND YOUR NEXT THREAD</p><h1>Explore</h1></header>
      <form className="inline-form search-form" onSubmit={submit}>
        <label className="sr-only" htmlFor="search-query">Search people and posts</label>
        <input id="search-query" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search people, posts, or tags" maxLength={50} />
        <button className="primary-button" type="submit" disabled={!query.trim()}>Search</button>
      </form>
      {isLoading && <p className="page-status" role="status">Searching…</p>}
      {error && <p className="form-error" role="alert">Search failed: {apiError(error).message}</p>}
      {followUser.error && <p className="form-error" role="alert">Follow action failed: {apiError(followUser.error).message}</p>}
      {data && (
        <div className="search-results">
          {(data.users || []).map((person) => (
            <article className="search-result-card" key={person._id}>
              <span className="avatar-fallback" aria-hidden="true">{person.username?.[0]?.toUpperCase() || '?'}</span>
              <div><h2>@{person.username}</h2><p>{person.bio || 'Specter member'}</p></div>
              <div className="search-result-actions">
                <button
                  className="secondary-button"
                  type="button"
                  disabled={followUser.isPending}
                  onClick={() => followUser.mutate(person)}
                >
                  {person.followStatus === 'accepted'
                    ? 'Following · Unfollow'
                    : person.followStatus === 'pending'
                      ? 'Requested · Cancel'
                      : person.followStatus === 'rejected'
                        ? 'Request again'
                        : 'Follow'}
                </button>
                <button className="primary-button" type="button" onClick={() => navigate(`/messages?recipient=${person._id}`)}>
                  Message
                </button>
              </div>
            </article>
          ))}
          {(data.posts || []).map((post) => (
            <article className="search-result-card" key={post._id}>
              <div><h2>{post.user?.username || 'Post'}</h2><p>{post.caption || 'Shared a moment'}</p></div>
            </article>
          ))}
          {!data.users?.length && !data.posts?.length && <div className="empty-panel"><h2>No matches</h2><p>Try a different search term.</p></div>}
        </div>
      )}
      <PendingFollowRequests />
      {!submittedQuery && (
        <div className="empty-panel">
          <h2>Start with a search</h2>
          <p>Search for people and posts across Specter.</p>
          {recentQuery.error && <p className="form-error" role="alert">Could not load recent searches.</p>}
          {recentQuery.data?.length > 0 && (
            <section aria-label="Recent searches">
              <div className="page-heading"><h2>Recent searches</h2><button className="secondary-button" type="button" onClick={() => clearSearches.mutate()} disabled={clearSearches.isPending}>Clear</button></div>
              <ul>
                {recentQuery.data.map((item) => (
                  <li key={`${item.type}-${item.query}`}>
                    <button className="secondary-button" type="button" onClick={() => { setQuery(item.query); setSubmittedQuery(item.query) }}>{item.query}</button>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <Link to="/feed">Back to your feed</Link>
        </div>
      )}
    </section>
  )
}
