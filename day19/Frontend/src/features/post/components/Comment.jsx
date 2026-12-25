export default function Comment({ comment }) {
  return (
    <article className="comment-row">
      <strong>{comment.user?.username || 'Specter member'}</strong>
      <p>{comment.content}</p>
      {comment.createdAt && <time dateTime={comment.createdAt}>{new Date(comment.createdAt).toLocaleString()}</time>}
    </article>
  )
}
