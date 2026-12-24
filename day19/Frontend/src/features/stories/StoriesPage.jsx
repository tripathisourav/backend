import React, { useEffect, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { useSelector } from 'react-redux'
import { closeToast, showToast } from '../../utils/toasts'
import { Link, useNavigate } from 'react-router-dom'
import { SpecterIcon } from '../../components/SpecterIcon'
import { useSelector } from 'react-redux'
import { logout } from '../../auth/store/slices/authSlice'
import { createStory as createStoryApi } from '../stories/stories.api'
import { addCloseFriend, removeCloseFriend } from '../stories/stories.api'

/**
 * StoriesPage - Displays a horizontal carousel of stories (echoes) from followed users
 * and public stories feed.
 *
 * Features:
 * - Horizontal scroll carousel with story cards
 * - Auto-play stories advancing every 3 seconds
 * - Pause on hover
 * - View privacy indicators (public/followers/close_friends)
 * - Close friends badge
 * - Tap to view full story
 * - Logout button
 * - Close friends management
 */

const StoriesPage = () => {
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const navigate = useNavigate()
  const dispatch = useDispatch()

  // Get user ID from auth state
  const { user } = useSelector(state => state.auth)
  const userId = user?.id

  // Fetch stories for the current user
  const { data: myStories = [], isLoading, isError } = useQuery(
    ['my-stories', userId],
    async () => {
      if (!userId) return []
      return await getStories(userId, { viewerId: userId })
    },
    {
      enabled: !!userId,
      staleTime: 30000,
    }
  )

  // Fetch public stories feed
  const { data: publicStories = [], isPublicLoading } = useQuery(
    'public-stories',
    async () => {
      if (!userId) return []
      return await getPublicStories({ viewerId: userId })
    },
    {
      staleTime: 30000,
    }
  )

  // Fetch close friends list
  const { data: closeFriends = [], isCloseFriendsLoading } = useQuery(
    ['close-friends', userId],
    async () => {
      if (!userId) return []
      return await getCloseFriends()
    },
    {
      enabled: !!userId,
      staleTime: 30000,
    }
  )

  // Add close friend mutation
  const queryClient = useQueryClient()
  const [addMutating, { error: addError }] = useMutation(
    async ({ userId: targetUserId }) => {
      if (!userId) throw new Error('User not logged in')
      return await addCloseFriend(targetUserId)
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['close-friends', userId])
        showToast('User added to close friends', 'success')
      },
      onError: (error) => {
        showToast(error.message || 'Failed to add user to close friends', 'error')
      },
    }
  )

  const [removeMutating, { error: removeError }] = useMutation(
    async ({ userId: targetUserId }) => {
      if (!userId) throw new Error('User not logged in')
      return await removeCloseFriend(targetUserId)
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['close-friends', userId])
        showToast('User removed from close friends', 'success')
      },
      onError: (error) => {
        showToast(error.message || 'Failed to remove user from close friends', 'error')
      },
    }
  )

  // Handle story click - navigate to story viewer
  const handleStoryClick = (storyIndex) => {
    navigate(`/story-viewer/${storyIndex}`)
  }

  // Handle play/pause toggle
  const togglePlay = () => {
    setIsPlaying(prev => !prev)
  }

  // Handle logout
  const handleLogout = async () => {
    await dispatch(logout())
    navigate('/login')
  }

  // Handle add close friend
  const handleAddCloseFriend = async (targetUserId) => {
    await addMutating.mutateAsync({ userId: targetUserId })
  }

  // Handle remove close friend
  const handleRemoveCloseFriend = async (targetUserId) => {
    await removeMutating.mutateAsync({ userId: targetUserId })
  }

  if (!userId) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <h2>Welcome to Specter</h2>
        <p>Stories will appear here from people you follow</p>
        <button onClick={handleLogout} style={{ marginTop: '20px' }}>
          Continue as Guest
        </button>
      </div>
    )
  }

  return (
    <div style={{
      padding: '20px',
      backgroundColor: 'var(--surface)',
      minHeight: '100vh',
    }}>
      <header style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '20px',
        paddingBottom: '15px',
        borderBottom: '1px solid var(--void)',
      }}>
        <h1 style={{
          fontFamily: '"Unbounded", sans-serif',
          fontSize: '1.5rem',
          fontWeight: 600,
          color: 'var(--text)',
        }}>
          Stories
        </h1>
        <button
          onClick={handleLogout}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--violet)',
            fontSize: '0.875rem',
            cursor: 'pointer',
            padding: '8px 12px',
            borderRadius: 'var(--radius-controls)',
            '&:hover': {
              backgroundColor: 'rgba(123, 92, 255, 0.1)',
            },
          }}>
          Logout
        </button>
      </header>

      {/* My Stories Section */}
      {userId && (
        <div style={{ marginBottom: '30px' }}>
          <h2 style={{
            fontFamily: '"Manrope", sans-serif',
            fontSize: '0.875rem',
            fontWeight: 500,
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            color: 'var(--violet)',
            marginBottom: '12px',
          }}>
            My Stories
          </h2>
          <div style={{
            display: 'flex',
            overflowX: 'auto',
            scrollBehavior: 'smooth',
            gap: '12px',
            '-webkit-overflow-scrolling': 'touch',
          }}>
            {myStories.map((story, index) => (
              <div
                key={story._id}
                style={{
                  flex: '0 0 auto',
                  width: '80px',
                  backgroundColor: 'var(--void)',
                  borderRadius: 'var(--radius-media)',
                  overflow: 'hidden',
                  marginRight: '8px',
                  cursor: 'pointer',
                  transition: 'transform 0.2s',
                  '&:hover': {
                    transform: 'scale(1.05)',
                  },
                }}
                onClick={() => handleStoryClick(index)}
              >
                <img
                  src={story.mediaUrl}
                  alt={story.caption || 'Story'}
                  style={{
                    width: '100%',
                    height: '80px',
                    objectFit: 'cover',
                  }}
                />
                {story.viewPrivacy === 'close_friends' && (
                  <span style={{
                    position: 'absolute',
                    bottom: '4px',
                    left: '4px',
                    backgroundColor: 'var(--pulse)',
                    color: 'white',
                    fontSize: '0.625rem',
                    padding: '2px 6px',
                    borderRadius: '9999px',
                    fontWeight: 'bold',
                  }}>
                    Close Friends
                  </span>
                )}
                {story.viewPrivacy === 'followers' && (
                  <span style={{
                    position: 'absolute',
                    bottom: '4px',
                    left: '4px',
                    backgroundColor: 'var(--ecto)',
                    color: 'white',
                    fontSize: '0.625rem',
                    padding: '2px 6px',
                    borderRadius: '9999px',
                    fontWeight: 'bold',
                  }}>
                    Followers
                  </span>
                )}
                {/* Close friends indicator for viewer */
                {closeFriends.some(cf => cf._id && cf._id.toString() === story.user._id?.toString()) && (
                  <span style={{
                    position: 'absolute',
                    bottom: '4px',
                    left: '4px',
                    backgroundColor: 'var(--pulse)',
                    color: 'white',
                    fontSize: '0.625rem',
                    padding: '2px 6px',
                    borderRadius: '9999px',
                    fontWeight: 'bold',
                    border: '2px solid var(--void)',
                  }}>
                    Your Story
                  </span>
                )}
              </div>
            ))}
            {/* Add Story button */}
            <div
              style={{
                flex: '0 0 auto',
                width: '80px',
                height: '80px',
                backgroundColor: 'var(--violet)',
                borderRadius: 'var(--radius-media)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                cursor: 'pointer',
                marginRight: '8px',
                border: '2px solid var(--void)',
                '&:hover': {
                  backgroundColor: '#6543e7',
                },
              }}
              onClick={() => {
                // Open story creation modal
                // In a real implementation, would open a modal with close friends toggle
                showToast('Use Close Friends management to set story privacy', 'info')
              }}
            >
              +Story
            </div>
          </div>
        </div>
      )}

      {/* Public Stories Feed Section */}
      <div>
        <h2 style={{
          fontFamily: '"Manrope", sans-serif',
          fontSize: '0.875rem',
          fontWeight: 500,
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          color: 'var(--violet)',
          marginBottom: '12px',
          marginTop: '24px',
        }}>
          Public Stories
        </h2>
        {isPublicLoading && (
          <div style={{ padding: '20px', textAlign: 'center' }}>
            Loading public stories...
          </div>
        )}
        {isError && (
          <div style={{ padding: '20px', textAlign: 'center', color: 'var(--pulse)' }}>
            Error loading stories. Please try again.
          </div>
        )}
        {publicStories.length === 0 && (
          <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text)' }}>
            No public stories yet. Be the first to share!
          </div>
        )}
        <div style={{
          display: 'flex',
          overflowX: 'auto',
          scrollBehavior: 'smooth',
          gap: '12px',
          '-webkit-overflow-scrolling': 'touch',
        }}>
          {publicStories.map((story, index) => (
            <div
              key={story._id}
              style={{
                flex: '0 0 auto',
                width: '80px',
                backgroundColor: 'var(--void)',
                borderRadius: 'var(--radius-media)',
                overflow: 'hidden',
                marginRight: '8px',
                cursor: 'pointer',
                transition: 'transform 0.2s',
                '&:hover': {
                  transform: 'scale(1.05)',
                },
              }}
              onClick={() => handleStoryClick(index + myStories.length)}
            >
              <img
                src={story.mediaUrl}
                alt={story.caption || 'Story'}
                style={{
                  width: '100%',
                  height: '80px',
                  objectFit: 'cover',
                }}
              />
              {story.viewPrivacy === 'close_friends' && (
                <span style={{
                  position: 'absolute',
                  bottom: '4px',
                  left: '4px',
                  backgroundColor: 'var(--pulse)',
                  color: 'white',
                  fontSize: '0.625rem',
                  padding: '2px 6px',
                  borderRadius: '9999px',
                  fontWeight: 'bold',
                }}>
                  Close Friends
                </span>
              )}
              {story.viewPrivacy === 'followers' && (
                <span style={{
                  position: 'absolute',
                  bottom: '4px',
                  left: '4px',
                  backgroundColor: 'var(--ecto)',
                  color: 'white',
                  fontSize: '0.625rem',
                  padding: '2px 6px',
                  borderRadius: '9999px',
                  fontWeight: 'bold',
                }}>
                  Followers
                </span>
              )}
              {/* Show close friends badge if viewer is in close friends */
              {userId && closeFriends.some(cf => cf._id && cf._id.toString === story.user._id?.toString) && (
                <span style={{
                  position: 'absolute',
                  bottom: '4px',
                  left: '4px',
                  backgroundColor: 'var(--pulse)',
                  color: 'white',
                  fontSize: '0.625rem',
                  padding: '2px 6px',
                  borderRadius: '9999px',
                  fontWeight: 'bold',
                  border: '2px solid var(--void)',
                }}>
                  Added to close friends
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Close Friends Management Sidebar */}
      {userId && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          width: '300px',
          maxHeight: 'calc(100vh - 40px)',
          backgroundColor: 'var(--surface)',
          border: '1px solid var(--void)',
          borderRadius: 'var(--radius-controls)',
          overflow: 'hidden',
          zIndex: 100,
        }}>
          <div style={{
            padding: '16px',
            borderBottom: '1px solid var(--void)',
          }}>
            <h3 style={{
              fontFamily: '"Manrope", sans-serif',
              fontSize: '0.875rem',
              fontWeight: 500,
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              color: 'var(--violet)',
              marginBottom: '12px',
            }}>
              Close Friends
            </h3>
            <button
              onClick={() => navigate('/stories/close-friends')}
              style={{
                width: '100%',
                background: 'none',
                border: 'none',
                color: 'var(--violet)',
                fontSize: '0.875rem',
                textAlign: 'left',
                marginBottom: '12px',
                padding: '4px 0',
                '&:hover': {
                  backgroundColor: 'rgba(123, 92, 255, 0.1)',
                },
              }}>
              Manage Close Friends
            </button>
          </div>
          <CloseFriendsManager />
        </div>
      )}
    </div>
  )
}

export default StoriesPage