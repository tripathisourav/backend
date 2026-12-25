import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../shared/api/client.js'
import { apiError } from '../shared/utils/apiError.js'

export default function DMConversation({ recipientId }) {
  const [content, setContent] = useState('')
  const [error, setError] = useState('')
  const queryClient = useQueryClient()
  const queryKey = ['messages', recipientId]
  const { data, isLoading, error: loadError } = useQuery({
    queryKey,
    queryFn: async () => (await api.get(`/messages/${recipientId}`)).data.data,
  })
  const sendMessage = useMutation({
    mutationFn: async () => (await api.post('/messages', { recipientId, content })).data.data,
    onSuccess: () => {
      setContent('')
      setError('')
      queryClient.invalidateQueries({ queryKey })
      queryClient.invalidateQueries({ queryKey: ['messages', 'dialogs'] })
    },
    onError: (requestError) => setError(apiError(requestError).message),
  })
  const messages = data?.messages || []

  return (
    <section className="conversation">
      <div className="message-list" aria-live="polite">
        {isLoading && <p>Loading messages…</p>}
        {loadError && <p className="form-error" role="alert">Could not load this conversation: {apiError(loadError).message}</p>}
        {messages.map((message) => <p className="message-bubble" key={message._id}>{message.content}</p>)}
      </div>
      <form className="inline-form" onSubmit={(event) => { event.preventDefault(); if (content.trim()) sendMessage.mutate() }}>
        <label className="sr-only" htmlFor="message-content">Write a message</label>
        <input id="message-content" value={content} onChange={(event) => setContent(event.target.value)} maxLength={2000} placeholder="Write a message…" required />
        <button className="primary-button" type="submit" disabled={sendMessage.isPending}>Send</button>
      </form>
      {error && <p className="form-error" role="alert">{error}</p>}
    </section>
  )
}
