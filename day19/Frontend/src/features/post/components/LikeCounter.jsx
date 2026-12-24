import { useGSAP } from '@gsap/react'

// Like counter component with heart burst animation
const LikeCounter = ({ isLiked, likesCount, onLikeToggle }) => {
  const [localIsLiked, setLocalIsLiked] = useState(isLiked)

  const handleClick = () => {
    onLikeToggle()
    setLocalIsLiked(prev => !prev)

    // Trigger heart burst animation via GSAP
    // This will be handled by the parent Post component's useGSAP
  }

  return (
    <div
      style={{
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '2px',
        color: 'var(--text)',
        fontSize: '0.875rem',
        userSelect: 'none',
      }}
      onClick={handleClick}
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="currentColor"
        style={{ width: 'inherit', height: 'inherit' }}
        aria-label={localIsLiked ? 'Unlike' : 'Like'}
      >
        <path
          d="M12 21.35l-3.23-3.21C5.98 15.36 2 12.27 2 8.5 2 5.42 4.42 3 8.05.77l3.5 3.61C7.5 6.05 8.34 5.5 9.38 5.5 10.62 5.5 11.45 6.05 11.98 7l3.05 4.02c.5.07.75.26 1 .5a4.92 4.92 0 0 0 .68-1.54l-.26-.26a4.94 4.94 0 0 0-1.64-.68l-.27.02a4.93 4.93 0 0 0-.68 1.52l.27.02a4.93 4.93 0 0 0 1.51.68l.26-.26a4.92 4.92 0 0 0-.67 1.53l-.26.26zM12 5.38a6.68 6.68 0 0 1 1.97 1.55l.26.26c.05.05.08.12.1.19l-.01.26a5.21 5.21 0 0 1-.1 1.26l-.25 3.01a3.92 3.92 0 0 1-2.53 3l1.98.02c0 1.53-.01 3.03-.01 4.5 0 .46.15.88.44 1.19l-.28.25c-.25.11-.49.17-.58.12-.08-.05-.12-.08-.19-.08-.11 0-.18.02-.19.02l-.26.26a6.65 6.65 0 0 1-1.64-1.55L12 5.38z"
        />
      </svg>
      <span style={{ color: localIsLiked ? 'var(--pulse)' : 'var(--text)' }}>
        {likesCount}
      </span>
    </div>
  )
}

export { LikeCounter }