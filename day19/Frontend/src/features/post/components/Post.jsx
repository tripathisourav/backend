import { useGSAP } from '@gsap/react'
import { LikeCounter } from './LikeCounter.jsx'
import { usePost } from '../hook/usePost.js'
import { useCollection } from '../../collections/useCollection'

const Post = ({ post }) => {
  const { handleLikePost, handleUnlikePost, isLiked } = usePost()
  const { user } = useAuth()

  const gsap = useGSAP()

  // Heart burst animation on like
  useGSAP(
    () => {
      // Create heart burst effect
      const heart = document.createElement('div')
      heart.style.cssText = `
        position: fixed;
        width: 20px;
        height: 20px;
        background: var(--pulse);
        border-radius: 50%;
        pointer-events: none;
        z-index: 9999;
        animation: heartBurst 0.6s ease-out forwards;
      `
      document.body.appendChild(heart)

      // Get button position for starting point
      const startPos = event.target.getBoundingClientRect()
      heart.style.left = `${startPos.left}px`
      heart.style.top = `${startPos.top}px`

      // Remove after animation
      setTimeout(() => {
        heart.remove()
      }, 600)
    },
    [post._id],
    { args: { target: '.' } }
  )

  return (
    <div className="post" style={{
      borderRadius: 'var(--radius-media)',
      overflow: 'hidden',
      marginBottom: 'var(--space-md)',
      background: 'var(--surface)',
      boxShadow: 'var(--shadow-sm)',
    }}>
      <div style={{ position: 'relative', height: 'calc(400px - var(--space-md))', width: '100%' }}>
        {/* Post media - placeholder for now */}
        <div style={{
          height: '100%',
          width: '100%',
          background: '#ccc',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--text)',
          fontSize: '0.875rem',
        }}>
          Media placeholder
        </div>

        {/* Like button overlay */}
        <div
          style={{
            position: 'absolute',
            right: 'var(--space-sm)',
            top: 'var(--space-sm)',
            cursor: 'pointer',
            zIndex: 10,
          }}
          onClick={(e) => {
            e.stopPropagation()
            if (isLiked) {
              handleUnlikePost(post._id.toString())
            } else {
              handleLikePost(post._id.toString())
            }
          }}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="currentColor"
            style={{ width: 'inherit', height: 'inherit' }}
          >
            <path
              d="M12 21.35l-3.23-3.21C5.98 15.36 2 12.27 2 8.5 2 5.42 4.42 3 8.05.77l3.5 3.61C7.5 6.05 8.34 5.5 9.38 5.5 10.62 5.5 11.45 6.05 11.98 7l3.05 4.02c.5.07.75.26 1 .5a4.92 4.92 0 0 0 .68-1.54l-.26-.26a4.94 4.94 0 0 0-1.64-.68l-.27.02a4.93 4.93 0 0 0-.68 1.52l.27.02a4.93 4.93 0 0 0 1.51.68l.26-.26a4.92 4.92 0 0 0-.67 1.53l-.26.26zM12 5.38a6.68 6.68 0 0 1 1.97 1.55l.26.26c.05.05.08.12.1.19l-.01.26a5.21 5.21 0 0 1-.1 1.26l-.25 3.01a3.92 3.92 0 0 1-2.53 3l1.98.02c0 1.53-.01 3.03-.01 4.5 0 .46.15.88.44 1.19l-.28.25c-.25.11-.49.17-.58.12-.08-.05-.12-.08-.19-.08-.11 0-.18.02-.19.02l-.26.26a6.65 6.65 0 0 1-1.64-1.55L12 5.38z"
            />
          </svg>
        </div>
      </div>

      <div style={{ padding: 'var(--space-md)' }}>
        <h3 style={{ fontSize: '0.875rem', color: 'var(--violet)', marginBottom: 'var(--space-xs)' }}>
          {post.caption || 'No caption'}
        </h3>

        const { addPostToCollection, isAddingPost } = useCollection()

        <div style={{ display: 'flex', alignItems: 'center', marginTop: 'var(--space-xs)' }}>
          <LikeCounter
            isLiked={isLiked}
            likesCount={post.likesCount || 0}
            onLikeToggle={() => {
              if (isLiked) {
                handleUnlikePost(post._id.toString())
              } else {
                handleLikePost(post._id.toString())
              }
            }}
          />
          <button
            style={{
              marginLeft: 'var(--space-sm)',
              padding: 'var(--space-sm) var(--space-md)',
              fontSize: '0.875rem',
              background: 'var(--violet)',
              color: 'white',
              border: 'none',
              borderRadius: 'var(--radius-controls)',
              cursor: 'pointer',
              '&:hover': {
                backgroundColor: '#6543e7',
              },
            }}
            onClick={() => {
              // Save post to collection - prompt for collection ID or create new
              if (confirm('Save this post to a collection?')) {
                const collectionId = prompt('Enter collection ID to save to, or leave blank to create new')
                if (collectionId) {
                  addPostToCollection(collectionId, post._id.toString())
                } else {
                  // Create new collection and add post
                  const name = prompt('Enter new collection name')
                  if (name) {
                    // Need to create collection first, then add post
                    // This would require a more complex flow - for now, just alert
                    alert(`Would create collection "${name}" and save post`)
                  }
                }
              }
            }}
            disabled={isAddingPost}
            title={isAddingPost ? 'Saving...' : 'Save to collection'}
          >
            {isAddingPost ? 'Saving…' : 'Save'}
          </button>
          {isAddingPost && (
            <span style={{ marginLeft: 'var(--space-sm)', color: 'var(--violet)', fontSize: '0.75rem' }}>Saving...</span>
          )}
        </div>
      </div>
    </div>
  )
}

export default Post