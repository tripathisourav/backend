import { useState } from 'react'
import { useComment } from '../hook/useComment.js'
import { apiError } from '../../shared/utils/apiError.js'

export function CommentList({ postId }) {
  const [content, setContent] = useState('')
  const [error, setError] = useState('')
  const { comments, isLoading, handleAddComment } = useComment(postId)

  const submitComment = async (event) => {
    event.preventDefault()
    if (!content.trim()) return
    try {
      await handleAddComment(content.trim())
      setContent('')
      setError('')
    } catch (requestError) {
      setError(apiError(requestError).message)
    }
  }

  return (
    <section id={`comments-${postId}`} className="comments-panel" aria-label="Comments">
      {isLoading ? <p>Loading comments…</p> : comments.map((comment) => (
        <p className="comment-row" key={comment._id}><strong>{comment.user?.username || 'User'}</strong> {comment.content}</p>
      ))}
      <form onSubmit={submitComment}>
        <label className="sr-only" htmlFor={`comment-${postId}`}>Add a comment</label>
        <input id={`comment-${postId}`} value={content} onChange={(event) => setContent(event.target.value)} placeholder="Add a comment…" maxLength={500} />
        <button type="submit" disabled={!content.trim()}>Post</button>
      </form>
      {error && <p className="form-error" role="alert">{error}</p>}
    </section>
  )
}
