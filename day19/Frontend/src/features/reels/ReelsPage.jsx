import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef, useState, useCallback } from 'react'
import { useAuth } from '../hooks/useAuth.js'
import { apiError } from '../shared/utils/apiError.js'
import { useGSAP } from '@gsap/react'
import { useScroll } from '@react-three/fiber'

const ReelsPage = () => {
  const { user } = useAuth()
  const navigate = useNavigate()

  if (!user) {
    return null
  }

  const [reels, setReels] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const [isMuted, setIsMuted] = useState(false)
  const [likedReels, setLikedReels] = useState(new Set())
  const [watchedReels, setWatchedReels] = useState(() => {
    // Load from localStorage
    const stored = localStorage.getItem('reelsWatched')
    return stored ? new Set(JSON.parse(stored)) : new Set()
  })
  const [watchedTimes, setWatchedTimes] = useState(new Map())
  const reelsRef = useRef(null)

  // Fetch reels data
  const { data, isLoading, error } = useQuery({
    queryKey: ['reels', user._id],
    queryFn: async () => {
      const response = await fetch(`/api/reels/feed?userId=${user._id}`, {
        credentials: 'include',
      })
      if (!response.ok) {
        throw new Error(apiError(response).message)
      }
      return response.json()
    },
    enabled: !!user,
  })

  if (isLoading) {
    return (
      <main style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-xl)' }}>
        <p>Loading reels…</p>
      </main>
    )
  }

  if (error) {
    return (
      <main style={{ padding: 'var(--space-lg)', color: 'var(--pulse)' }}>
        <p>Error loading reels: {apiError(error).message}</p>
        <button
          onClick={() => window.location.reload()}
          style={{
            marginTop: 'var(--space-md)',
            padding: 'var(--space-sm) var(--space-md)',
            background: 'var(--violet)',
            color: 'white',
            border: 'none',
            borderRadius: 'var(--radius-controls)',
            cursor: 'pointer',
          }}
        >
          Retry
        </button>
      </main>
    )
  }

  setReels(data?.reels || [])
  const reelsData = reels

  // Track which reels the current user has liked
  // We'll update this state when like/unlike actions complete
  const [likedReels, setLikedReels] = useState(new Set())

  // Keyboard controls for reel navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      const container = reelsRef.current
      if (!container) return

      const reelItems = container.querySelectorAll('.reel-slide')
      if (reelItems.length === 0) return

      const totalItems = reelItems.length
      let targetIndex = currentIndex

      switch (e.key) {
        case 'ArrowRight':
          e.preventDefault()
          targetIndex = Math.min(currentIndex + 1, totalItems - 1)
          break
        case 'ArrowLeft':
          e.preventDefault()
          targetIndex = Math.max(currentIndex - 1, 0)
          break
        case 'ArrowUp':
          e.preventDefault()
          // Like the current reel
          const currentReel = reelItems[currentIndex]
          const likeBtn = currentReel.querySelector('button:has(svg path[d*="M12 21.35"])')
          if (likeBtn) {
            likeBtn.click()
          }
          break
        case 'ArrowDown':
          e.preventDefault()
          // Unlike or go to next
          targetIndex = Math.min(currentIndex + 1, totalItems - 1)
          break
        default:
          return
      }

      if (targetIndex !== currentIndex) {
        setCurrentIndex(targetIndex)
        container.scrollTo({
          left: targetIndex * container.clientWidth,
          behavior: 'smooth',
        })
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [currentIndex, reelsData.length, currentIndex])

  // Reels state
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0)
  const [progress, setProgress] = useState(0)
  const [watchedTimes, setWatchedTimes] = useState(new Map())

  // GSAP ref for reels container
  const { scroll } = useScroll({ reelsRef })

  // Auto-play logic
  useEffect(() => {
    if (!isPlaying || reelsData.length === 0) return

    const reelsContainer = reelsRef.current
    if (!reelsContainer) return

    let progressInterval = null

    const autoPlay = () => {
      if (!isPlaying) return

      // Calculate current progress
      const containerRect = reelsContainer.getBoundingClientRect()
      const slideWidth = containerRect.width || 300
      const currentPos = reelsContainer.scrollLeft
      const newPos = currentPos + slideWidth

      reelsContainer.scrollTo({
        left: newPos,
        behavior: 'auto',
      })

      // Check if we've reached the end
      if (newPos >= reelsContainer.scrollWidth - containerRect.width) {
        // Loop back to start
        reelsContainer.scrollTo({
          left: 0,
          behavior: 'auto',
        })
      }

      progressInterval = setTimeout(autoPlay, 3000) // 3s per reel
    }

    progressInterval = setTimeout(autoPlay, 3000)

    return () => {
      clearTimeout(progressInterval)
    }
  }, [isPlaying, reelsData.length])

  // Scroll event to track current reel
  useEffect(() => {
    const handleScroll = () => {
      const container = reelsRef.current
      if (!container) return

      const rect = container.getBoundingClientRect()
      const slides = container.querySelectorAll('.reel-slide')
      const scrollLeft = container.scrollLeft

      // Find which reel is currently in view
      let currentIndex = 0
      slides.forEach((slide, index) => {
        const slideRect = slide.getBoundingClientRect()
        // Check if slide is in the visible area
        if (
          slideRect.top >= rect.top &&
          slideRect.bottom <= rect.bottom
        ) {
          currentIndex = index
        }
      })

      setCurrentVideoIndex(currentIndex)

      // Update progress based on scroll
      const totalScroll = container.scrollWidth - container.clientWidth
      const scrollPercent = scrollLeft / totalScroll
      setProgress(scrollPercent)
    }

    const container = reelsRef.current
    if (container) {
      container.addEventListener('scroll', handleScroll)
    }

    return () => {
      const container = reelsRef.current
      if (container) {
        container.removeEventListener('scroll', handleScroll)
      }
    }
  }, [])

  // Reel component
  const Reel = ({ reel }) => {
    const [isPaused, setIsPaused] = useState(false)
    const [playbackRate, setPlaybackRate] = useState(1)

    return (
      <div
        className="reel-slide"
        style={{
          flex: '0 0 auto',
          width: '100%',
          minHeight: '400px',
          background: 'var(--surface)',
          borderRadius: 'var(--radius-media)',
          overflow: 'hidden',
          margin: 'var(--space-sm)',
          position: 'relative',
          boxShadow: 'var(--shadow-md)',
        }}
      >
        <video
          src={reel.videoUrl}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
          muted={isMuted}
          playsInline
          autoPlay
          currentTime={reel?.currentTime || 0}
          onPlay={() => setIsPaused(false)}
          onPause={() => setIsPaused(true)}
          onTimeUpdate={() => {
            // Update watched time
            setWatchedTimes(prev => {
              const newMap = new Map(prev)
              newMap.set(reel._id, Date.now())
              return newMap
            })
          }}
        />
        {/* Reel overlay actions */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            padding: 'var(--space-md)',
            background: 'linear-gradient(transparent, rgba(0,0,0,0.8))',
            color: 'white',
            fontSize: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>
              {reel.username}
              <span style={{ opacity: 0.6, marginLeft: 'var(--space-sm)' }}>
                {new Date(reel.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </span>
            <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
              {/* Like button */}
              <button
                style={{
                  padding: '4px 8px',
                  fontSize: '0.75rem',
                  background: likedReels.has(reel._id) ? 'var(--pulse)' : 'rgba(255, 255, 255, 0.2)',
                  border: '1px solid var(--border-style)',
                  borderRadius: 'var(--radius-controls)',
                  color: likedReels.has(reel._id) ? 'white' : 'var(--text)',
                  cursor: 'pointer',
                  userSelect: 'none',
                }}
                onClick={(e) => {
                  e.stopPropagation()
                  // Like/unlike reel
                  const index = likedReels.has(reel._id) ? likedReels.size - 1 : likedReels.size
                  const newLikedReels = likedReels.has(reel._id)
                    ? new Set(likedReels)
                    : new Set([...likedReels, reel._id])
                  setLikedReels(newLikedReels)

                  // Update reel likes count via API
                  // In a full implementation, this would call the API
                  // For now, we update the local state
                  const updatedReel = { ...reel, likesCount: reel.likesCount + (likedReels.has(reel._id) ? -1 : 1) }
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 21.35l-3.23-3.21C5.98 15.36 2 12.27 2 8.5 2 5.42 4.42 3 8.05.77l3.5 3.61C7.5 6.05 8.34 5.5 9.38 5.5 10.62 5.5 11.45 6.05 11.98 7l3.05 4.02c.5.07.75.26 1 .5a4.92 4.92 0 0 0 .68-1.54l-.26-.26a4.94 4.94 0 0 0-1.64-.68l-.27.02a4.93 4.93 0 0 0-.68 1.52l.27.02a4.93 4.93 0 0 0 1.51.68l.26-.26a4.92 4.92 0 0 0-.67 1.53l-.26.26zM12 5.38a6.68 6.68 0 0 1 1.97 1.55l.26.26c.05.05.08.12.1.19l-.01.26a5.21 5.21 0 0 1-.1 1.26l-.25 3.01a3.92 3.92 0 0 1-2.53 3l1.98.02c0 1.53-.01 3.03-.01 4.5 0 .46.15.88.44 1.19l-.28.25c-.25.11-.49.17-.58.12-.08-.05-.12-.08-.19-.08-.11 0-.18.02-.19.02l-.26.26a6.65 6.65 0 0 1-1.64-1.55L12 5.38z" />
                </svg>
                <span style={{ ml: '2px', color: 'white' }}>{reel.likesCount + (likedReels.has(reel._id) ? -1 : 1)}</span>
              </button>

              {/* Comment button */}
              <button
                style={{
                  padding: '4px 8px',
                  fontSize: '0.75rem',
                  background: 'rgba(255, 255, 255, 0.2)',
                  border: '1px solid var(--border-style)',
                  borderRadius: 'var(--radius-controls)',
                  color: 'white',
                  cursor: 'pointer',
                  userSelect: 'none',
                }}
                onClick={(e) => {
                  e.stopPropagation()
                  // TODO: Comment on reel
                  navigate('/feed')
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 21.35l-3.23-3.21C5.98 15.36 2 12.27 2 8.5 2 5.42 4.42 3 8.05.77l3.5 3.61C7.5 6.05 8.34 5.5 9.38 5.5 10.62 5.5 11.45 6.05 11.98 7l3.05 4.02c.5.07.75.26 1 .5a4.92 4.92 0 0 0 .68-1.54l-.26-.26a4.94 4.94 0 0 0-1.64-.68l-.27.02a4.93 4.93 0 0 0-.68 1.52l.27.02a4.93 4.93 0 0 0 1.51.68l.26-.26a4.92 4.92 0 0 0-.67 1.53l-.26.26zM12 5.38a6.68 6.68 0 0 1 1.97 1.55l.26.26c.05.05.08.12.1.19l-.01.26a5.21 5.21 0 0 1-.1 1.26l-.25 3.01a3.92 3.92 0 0 1-2.53 3l1.98.02c0 1.53-.01 3.03-.01 4.5 0 .46.15.88.44 1.19l-.28.25c-.25.11-.49.17-.58.12-.08-.05-.12-.08-.19-.08-.11 0-.18.02-.19.02l-.26.26a6.65 6.65 0 0 1-1.64-1.55L12 5.38z" />
                </svg>
              </button>

              {/* Share button */}
              <button
                style={{
                  padding: '4px 8px',
                  fontSize: '0.75rem',
                  background: 'rgba(255, 255, 255, 0.2)',
                  border: '1px solid var(--border-style)',
                  borderRadius: 'var(--radius-controls)',
                  color: 'white',
                  cursor: 'pointer',
                  userSelect: 'none',
                }}
                onClick={(e) => {
                  e.stopPropagation()
                  // Share reel - copy link to clipboard
                  const shareText = `${reel.username} shared a reel: ${window.location.origin}/reels/${reel._id}`
                  navigator.clipboard.writeText(shareText).then(() => {
                    // Show feedback
                    const originalText = e.target.textContent
                    e.target.textContent = 'Copied!'
                    setTimeout(() => {
                      e.target.textContent = originalText
                    }, 2000)
                  })
                }}
              >
                Share
              </button>
            </div>
          </div>
        </div>
        {/* Play/pause button */}
        <button
          style={{
            position: 'absolute',
            top: 'var(--space-md)',
            right: 'var(--space-md)',
            padding: 'var(--space-sm) var(--space-md)',
            background: 'rgba(0,0,0,0.5)',
            color: 'white',
            border: 'none',
            borderRadius: 'var(--radius-controls)',
            fontSize: '0.875rem',
            cursor: 'pointer',
            zIndex: 10,
          }}
          onClick={() => setIsPaused(prev => !prev)}
        >
          {isPaused ? '▶️' : '⏸️'}
        </button>
        {/* Mute button */}
        <button
          style={{
            position: 'absolute',
            top: 'var(--space-md)',
            right: 'calc(var(--space-md) + 50px)',
            padding: 'var(--space-sm) var(--space-md)',
            background: 'rgba(0,0,0,0.5)',
            color: isMuted ? 'var(--ecto)' : 'white',
            border: 'none',
            borderRadius: 'var(--radius-controls)',
            fontSize: '0.875rem',
            cursor: 'pointer',
            zIndex: 10,
          }}
          onClick={() => setIsMuted(prev => !prev)}
        >
          {isMuted ? 'Unmute' : 'Mute'}
        </button>
      </div>
    )
  }

  // Render reels
  const reelsElements = reelsData.map((reel, index) => {
    if (!reel.videoUrl) return null
    return <Reel key={reel._id} reel={reel} />
  })

  return (
    <main style={{ minHeight: '100vh', background: 'var(--void)', color: 'var(--text)' }}>
      <header style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border-style)', padding: 'var(--space-md) var(--space-lg)', margin: '-var(--space-lg)' '0' '0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ fontFamily: "'Unbounded', sans-serif", fontSize: '1.5rem', fontWeight: 700 }}>
          Reels
        </h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
          <span style={{ color: 'var(--violet)' }}>Hello, {user.username}</span>
          <button
            style={{ fontSize: '0.875rem', padding: 'var(--space-sm) var(--space-md)' }}
            onClick={() => navigate('/feed')}
          >
            Feed
          </button>
        </div>
      </header>

      <section style={{ margin: 'var(--space-lg)' }}>
        <div
          ref={reelsRef}
          style={{
            display: 'flex',
            overflowX: 'scroll',
            scrollSnapType: 'x mandatory',
            scrollBehavior: 'smooth',
            scrollbarWidth: 'none',
            '-ms-overflow-style': 'none',
            margin: '-var(--space-sm)',
          }}
        >
          {reelsElements}
        </div>

        {/* Reel controls */}
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 'var(--space-md)' }}>
          {currentVideoIndex > 0 && (
            <button
              style={{
                marginRight: 'var(--space-sm)',
                padding: 'var(--space-sm) var(--space-md)',
                fontSize: '0.875rem',
                background: isPlaying ? 'var(--violet)' : 'var(--surface)',
                color: 'white',
                border: 'none',
                borderRadius: 'var(--radius-controls)',
                cursor: 'pointer',
              }}
              onClick={() => setIsPlaying(prev => !prev)}
            >
              {isPlaying ? 'Pause' : 'Resume'}
            </button>
          )}
          {currentVideoIndex < reelsData.length - 1 && (
            <button
              style={{
                padding: 'var(--space-sm) var(--space-md)',
                fontSize: '0.875rem',
                background: 'var(--surface)',
                color: 'var(--text)',
                border: '1px solid var(--border-style)',
                borderRadius: 'var(--radius-controls)',
                cursor: 'pointer',
              }}
              onClick={() => setCurrentIndex(prev => Math.min(prev + 1, reelsData.length - 1))}
            >
              →
            </button>
          )}
        </div>

        {/* Progress indicator */}
        {reelsData.length > 0 && (
          <div style={{ marginTop: 'var(--space-md)', textAlign: 'center' }}>
            <span style={{ opacity: 0.6, marginRight: 'var(--space-sm)' }}>
              {currentVideoIndex + 1} of {reelsData.length}
            </span>
            <div style={{ width: '200px', height: '4px', background: 'var(--surface-variant)', borderRadius: '2px', overflow: 'hidden' }}>
              <div
                style={{
                  width: progress * 100 + '%',
                  height: '100%',
                  background: 'var(--violet)',
                  transition: 'width 0.1s linear',
                }}
              />
            </div>
          </div>
        )}
      </section>
    </main>
  )
}

export default ReelsPage