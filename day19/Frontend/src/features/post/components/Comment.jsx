import { useGSAP } from '@gsap/react'
import { useComment } from '../hook/useComment.js'

const Comment = ({ comment }) => {
  const {
    handleLikeComment,
    handlePinComment,
    handleDeleteComment,
    isLiked,
    isPinned,
  } = useComment(comment.post._id.toString())

  const gsap = useGSAP()

  // Heart burst on like (same as post like)
  useGSAP(
    () => {
      const heart = document.createElement('div')
      heart.style.cssText = `
        position: fixed;
        width: 16px;
        height: 16px;
        background: var(--pulse);
        border-radius: 50%;
        pointer-events: none;
        z-index: 9999;
        animation: heartBurst 0.5s ease-out forwards;
      `
      document.body.appendChild(heart)

      // Get comment like button position
      const startPos = event.target.getBoundingClientRect()
      heart.style.left = `${startPos.left}px`
      heart.style.top = `${startPos.top}px`

      setTimeout(() => {
        heart.remove()
      }, 500)
    },
    [comment._id],
    { args: { target: '.' } }
  )

  return (
    <div className="comment" style={{
      borderBottom: '1px solid var(--border-style)',
      padding: 'var(--space-sm) 0',
      display: 'flex',
      alignItems: 'center',
      gap: 'var(--space-sm)',
    }}>
      {/* Avatar */}
      <div style={{ width: 32, height: 32, borderRadius: 'var(--radius-controls)', overflow: 'hidden', flexShrink: 0 }}>
        <img
          src={comment.user?.profileImage || 'https://ik.imagekit.io/yotm0kiwn/defaultUser.webp'}
          alt={comment.user?.username}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </div>

      {/* Comment content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}>
          <span style={{ color: 'var(--violet)', fontWeight: 500, fontSize: '0.875rem' }}>
            {comment.user?.username || 'Anonymous'}
          </span>
          <span style={{ color: 'var(--text)', fontSize: '0.75rem', opacity: 0.6 }}>
            {new Date(comment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>

        <p style={{ margin: 'var(--space-xs) 0', fontSize: '0.875rem', lineHeight: 1.5, color: 'var(--text)' }}>
          {comment.content}
        </p>
      </div>

      {/* Action buttons (right side) */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)', marginLeft: 'var(--space-md)' }}>
        {/* Like button */}
        <button
          style={{
            padding: '2px 8px',
            fontSize: '0.75rem',
            background: isLiked ? 'rgba(255, 93, 143, 0.1)' : 'transparent',
            border: '1px solid var(--border-style)',
            borderRadius: 'var(--radius-controls)',
            color: isLiked ? 'var(--pulse)' : 'var(--text)',
            cursor: 'pointer',
            userSelect: 'none',
          }}
          onClick={(e) => {
            e.stopPropagation()
            handleLikeComment(comment._id.toString())
          }}
          aria-label={isLiked ? 'Unlike comment' : 'Like comment'}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 21.35l-3.23-3.21C5.98 15.36 2 12.27 2 8.5 2 5.42 4.42 3 8.05.77l3.5 3.61C7.5 6.05 8.34 5.5 9.38 5.5 10.62 5.5 11.45 6.05 11.98 7l3.05 4.02c.5.07.75.26 1 .5a4.92 4.92 0 0 0 .68-1.54l-.26-.26a4.94 4.94 0 0 0-1.64-.68l-.27.02a4.93 4.93 0 0 0-.68 1.52l.27.02a4.93 4.93 0 0 0 1.51.68l.26-.26a4.92 4.92 0 0 0-.67 1.53l-.26.26zM12 5.38a6.68 6.68 0 0 1 1.97 1.55l.26.26c.05.05.08.12.1.19l-.01.26a5.21 5.21 0 0 1-.1 1.26l-.25 3.01a3.92 3.92 0 0 1-2.53 3l1.98.02c0 1.53-.01 3.03-.01 4.5 0 .46.15.88.44 1.19l-.28.25c-.25.11-.49.17-.58.12-.08-.05-.12-.08-.19-.08-.11 0-.18.02-.19.02l-.26.26a6.65 6.65 0 0 1-1.64-1.55L12 5.38z" />
          </svg>
          <span style={{ ml: '2px', color: 'var(--text)' }}>{comment.likesCount}</span>
        </button>

        {/* Pin button (owner only) */}
        {comment.user?._id === user?._id && comment.parent === null && (
          <button
            style={{
              padding: '2px 8px',
              fontSize: '0.75rem',
              background: isPinned ? 'rgba(255, 93, 143, 0.1)' : 'transparent',
              border: '1px solid var(--border-style)',
              borderRadius: 'var(--radius-controls)',
              color: isPinned ? 'var(--pulse)' : 'var(--violet)',
              cursor: 'pointer',
              userSelect: 'none',
            }}
            onClick={(e) => {
              e.stopPropagation()
              handlePinComment(comment._id.toString())
            }}
            aria-label={isPinned ? 'Unpin comment' : 'Pin comment'}
          >
            {isPinned ? '📌' : 'pin'}
          </button>
        )}

        {/* Delete button (owner only) */}
        {comment.user?._id === user?._id && (
          <button
            style={{
              padding: '2px 8px',
              fontSize: '0.75rem',
              background: 'rgba(255, 93, 143, 0.1)',
              border: '1px solid var(--pulse)',
              borderRadius: 'var(--radius-controls)',
              color: 'var(--pulse)',
              cursor: 'pointer',
              userSelect: 'none',
            }}
            onClick={(e) => {
              e.stopPropagation()
              handleDeleteComment(comment._id.toString())
            }}
            aria-label="Delete comment"
            title="Delete comment"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M6 2C3. 2 2 3. 2 6v12c0 3.31 2.69 6 6 6h12c3.31 0 6-2.69 6-6V8c0-3.31-2.69-6-6-6H6zm6.5 13.5L8.5 9l1.4-1.4L12 10.6l3.6-3.6L15.5 8l1.4 1.4L18.5 12l-3.6 3.6L17 15.5z" />
            </svg>
          </button>
        )}
      </div>
    </div>
  )
}

export default Comment