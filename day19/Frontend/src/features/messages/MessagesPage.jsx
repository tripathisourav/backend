import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router'
import { api } from '../shared/api/client.js'
import { apiError } from '../shared/utils/apiError.js'
import DMConversation from './DMConversation.jsx'

export default function MessagesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [recipient, setRecipient] = useState(searchParams.get('recipient'))
  useEffect(() => {
    setRecipient(searchParams.get('recipient'))
  }, [searchParams])
  const { data, isLoading, error } = useQuery({
    queryKey: ['messages', 'dialogs'],
    queryFn: async () => (await api.get('/messages')).data.data,
  })
  const dialogs = data?.dialogs || []

  return (
    <section className="feature-page messages-page">
      <header className="page-heading"><p className="eyebrow">PRIVATE BY DESIGN</p><h1>Messages</h1></header>
      {isLoading && <p className="page-status">Loading conversations…</p>}
      {error && <p className="form-error" role="alert">Could not load messages: {apiError(error).message}</p>}
      <div className="messages-layout">
        <nav className="dialog-list" aria-label="Conversations">
          {dialogs.map((dialog) => {
            const person = dialog.partner || dialog.user || dialog.recipient || dialog.participant
            const recipientId = person?._id || dialog.recipientId
            if (!recipientId) return null
            return <button type="button" className={recipient === recipientId ? 'selected' : ''} key={recipientId} onClick={() => setSearchParams({ recipient: recipientId })}>{person?.username || 'Conversation'}</button>
          })}
          {!isLoading && !dialogs.length && <p>No conversations yet.</p>}
        </nav>
        <div className="conversation-panel">
          {recipient ? <DMConversation recipientId={recipient} /> : <div className="empty-panel"><h2>Select a conversation</h2><p>Find someone in Explore and choose Message to start a conversation.</p></div>}
        </div>
      </div>
    </section>
  )
}
