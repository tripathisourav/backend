import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router'
import { api } from '../shared/api/client.js'
import { apiError } from '../shared/utils/apiError.js'

export default function CloseFriendsManager() {
  const [userId, setUserId] = useState('')
  const [error, setError] = useState('')
  const queryClient = useQueryClient()
  const queryKey = ['close-friends']
  const { data, isLoading } = useQuery({
    queryKey,
    queryFn: async () => (await api.get('/stories/close-friends')).data.data,
  })
  const friends = data?.closeFriends || []
  const updateFriends = useMutation({
    mutationFn: async ({ id, remove }) => remove
      ? api.delete(`/stories/close-friends/${id}`)
      : api.post(`/stories/close-friends/${id}`),
    onSuccess: () => {
      setUserId('')
      setError('')
      queryClient.invalidateQueries({ queryKey })
    },
    onError: (requestError) => setError(apiError(requestError).message),
  })

  return (
    <section className="feature-page">
      <header className="page-heading"><p className="eyebrow">SHARE A LITTLE CLOSER</p><h1>Close friends</h1></header>
      <Link to="/settings" className="text-link">Back to settings</Link>
      <form className="inline-form" onSubmit={(event) => { event.preventDefault(); if (userId.trim()) updateFriends.mutate({ id: userId.trim(), remove: false }) }}>
        <label className="sr-only" htmlFor="close-friend-id">User ID to add</label>
        <input id="close-friend-id" value={userId} onChange={(event) => setUserId(event.target.value)} placeholder="Enter a user's ID" required />
        <button className="primary-button" type="submit" disabled={updateFriends.isPending}>Add</button>
      </form>
      {error && <p className="form-error" role="alert">{error}</p>}
      {isLoading ? <p className="page-status">Loading close friends…</p> : (
        <ul className="hidden-word-list">
          {friends.map((friend) => <li key={friend._id}><span>@{friend.username}</span><button className="text-button" type="button" onClick={() => updateFriends.mutate({ id: friend._id, remove: true })} disabled={updateFriends.isPending}>Remove</button></li>)}
          {!friends.length && <li>Your close-friends list is empty.</li>}
        </ul>
      )}
    </section>
  )
}
