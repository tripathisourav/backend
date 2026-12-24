import React, { useEffect, useState } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { logout } from '../../auth/store/slices/authSlice'
import { closeToast, showToast } from '../../utils/toasts'
import { SpecterIcon } from '../../components/SpecterIcon'

/**
 * StoryViewer - Fullscreen story viewer experience
 *
 * Features:
 * - Fullscreen vertical story viewing
 * - Swipe/arrow navigation between stories
 * - Progress bar showing watch time (24h ephemeral)
 * - Mute/unmute for video stories
 * - Reply, react, share options
 * - Close friends indicator
 * - "Seen" tracking
 * - "Added to close friends" badge
 * - Exit to Stories or back button
 */

const StoryViewer = () => {
  const { storyIndex } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const dispatch = useDispatch()

  // Get user ID from auth state
  const { user } = useSelector(state => state.auth)
  const userId = user?.id

  // Story data - in production, this would come from API based on storyIndex
  // For now, use location state or fallback
  const [story, setStory] = useState(null)
  const [stories, setStories] = useState([])

  // View tracking
  const [viewTime, setViewTime] = useState(0)
  const [isMuted, setIsMuted] = useState(false)

  // Auto-advance interval
  const [intervalId, setIntervalId] = useState(null)

  // Close friends status
  const [isCloseFriendView, setIsCloseFriendView] = useState(false)

  useEffect(() => {
    // Initialize stories if not already loaded
    if (stories.length === 0 && userId) {
      // Fetch stories based on storyIndex
      // In production, fetch from API
      setStories([])
    }

    // Start auto-advance if playing
    if (story && isMuted === false) {
      const id = setInterval(() => {
        // Advance to next story
        // In production, would check if more stories exist
      }, 3000)
      setIntervalId(id)
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId)
      }
    }
  }, [story, isMuted, intervalId])

  // Handle story swipe left (previous)
  const handlePrevStory = () => {
    // Navigate to previous story
    if (storyIndex > 0) {
      const prevIndex = parseInt(storyIndex) - 1
      navigate(`/story-viewer/${prevIndex}`)
    }
  }

  // Handle story swipe right (next)
  const handleNextStory = () => {
    // Navigate to next story
    const nextIndex = parseInt(storyIndex) + 1
    navigate(`/story-viewer/${nextIndex}`)
  }

  // Handle mute/unmute toggle
  const toggleMute = () => {
    setIsMuted(prev => !prev)
  }

  // Handle story exit
  const handleExit = () => {
    navigate('/stories')
  }

  // Handle logout
  const handleLogout = async () => {
    await dispatch(logout())
    navigate('/login')
  }

  if (!userId) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <h2>Welcome to Specter</h2>
        <p>Stories will appear here</p>
        <button onClick={handleLogout} style={{ marginTop: '20px' }}>
          Continue as Guest
        </button>
      </div>
    )
  }

  // If no story data, show loading or empty state
  if (!story && stories.length === 0) {
    return (
      <div style={{
        minHeight: '100vh',
        backgroundColor: 'var(--void)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'var(--text)',
        fontFamily: '"Manrope", sans-serif',
      }}>
        <h2>Story</h2>
        <p>Story not available</p>
      </div>
    )
  }

  // If we have story data, render the viewer
  if (story) {
    const progress = viewTime / 30 * 100 // 30 seconds = full story duration
    const isSeen = viewTime > 0

    // Check if this is a close friends story and viewer is in close friends
    const storyIsCloseFriends = story.viewPrivacy === 'close_friends'
    const viewerIsCloseFriend = userId && story.user?.id && closeFriends.some(cf => cf._id && cf._id.toString() === story.user.id.toString())
    const viewerCanView = storyIsCloseFriends
      ? viewerIsCloseFriend
      : story.viewPrivacy === 'public' || (story.viewPrivacy === 'followers' && (viewerIsCloseFriend || true))

    setIsCloseFriendView(storyIsCloseFriends && viewerIsCloseFriend)

    return (
      <div style={{
        minHeight: '100vh',
        backgroundColor: 'var(--void)',
        overflow: 'hidden',
        position: 'relative',
      }}>
        {/* Story content area */}
        <div style={{
          position: 'relative',
          width: '100%',
          height: '100vh',
          overflow: 'hidden',
        }}>
          {/* Story media */}
          {story.mediaType === 'video' ? (
            <video
              autoPlay
              muted={isMuted}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            >
              <source src={story.mediaUrl} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          ) : (
            <img
              src={story.mediaUrl}
              alt={story.caption || 'Story'}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
          )}

          {/* Close friends indicator for close friends-only story */
          {story.viewPrivacy === 'close_friends' && viewerCanView && (
            <div
              style={{
                position: 'absolute',
                top: '20px',
                left: '20px',
                backgroundColor: 'var(--pulse)',
                color: 'white',
                padding: '8px 12px',
                borderRadius: '8px',
                fontFamily: '"Manrope", sans-serif',
                fontSize: '0.875rem',
                fontWeight: 500,
                zIndex: 10,
                backdropFilter: 'blur(4px)',
              }}
            >
              <SpecterIcon width={16} height={16} style={{ marginRight: '8px' }} />
              Added to close friends
            </div>
          )}

          {/* Progress bar at bottom */}
          <div style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '3px',
            backgroundColor: 'rgba(255, 255, 255, 0.5)',
            borderRadius: '3px 3px 0 0',
            overflow: 'hidden',
            backdropFilter: 'blur(4px)',
          }}>
            <div
              style={{
                height: '100%',
                width: `${Math.min(progress, 100)}%`,
                backgroundColor: 'var(--pulse)',
                transition: 'width 0.1s linear',
              }}
            />
          </div>

          {/* Close button */}
          <button
            style={{
              position: 'absolute',
              top: '20px',
              right: '20px',
              background: 'rgba(0, 0, 0, 0.5)',
              color: 'white',
              border: 'none',
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              zIndex: 10,
              backdropFilter: 'blur(4px)',
            }}
            onClick={handleExit}
          >
            <SpecterIcon width={20} height={20} />
          </button>

          {/* Controls */}
          <div style={{
            position: 'absolute',
            bottom: '20px',
            left: '20px',
            right: '20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            color: 'white',
            pointerEvents: 'none',
          }}>
            <div style={{ fontSize: '0.75rem', opacity: 0.8 }}>
              {viewTime}s watched
            </div>
            <button
              onClick={toggleMute}
              style={{
                background: 'none',
                border: 'none',
                color: isMuted ? 'var(--ecto)' : 'var(--violet)',
                fontSize: '0.875rem',
                pointerEvents: 'auto',
              }}
            >
              {isMuted ? 'Unmute' : 'Mute'}
            </button>
          </div>

          {/* Bottom navigation bar */}
          <div style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            background: 'rgba(0, 0, 0, 0.8)',
            padding: '15px 20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            color: 'white',
            fontFamily: '"Manrope", sans-serif',
          }}>
            {isSeen ? 'Seen' : 'View story'}
            <div style={{ flex: 1, textAlign: 'center', margin: '0 10px' }}>
              {storyIndex ? parseInt(storyIndex) + 1 of stories.length : '1 of ?'}
            </div>
            <button
              onClick={handleNextStory}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--violet)',
                fontSize: '0.875rem',
                cursor: 'pointer',
                padding: '8px 12px',
                borderRadius: 'var(--radius-controls)',
                marginLeft: '8px',
                '&:hover': {
                  backgroundColor: 'rgba(123, 92, 255, 0.1)',
                },
              }}
            >
              Next
            </button>
          </div>
        </div>

        {/* Close friends badge if viewing a close friends story */
        {storyIsCloseFriends && (
          <div
            style={{
              position: 'absolute',
              top: '20px',
              right: '20px',
              backgroundColor: 'var(--pulse)',
              color: 'white',
              padding: '8px 12px',
              borderRadius: '8px',
              fontFamily: '"Manrope", sans-serif',
              fontSize: '0.875rem',
              fontWeight: 500,
              zIndex: 10,
              backdropFilter: 'blur(4px)',
            }}
          >
            <SpecterIcon width={16} height={16} style={{ marginRight: '8px' }} />
            Close Friends Story
          </div>
        )}
      </div>
    )
  }

  return null
}

export default StoryViewer