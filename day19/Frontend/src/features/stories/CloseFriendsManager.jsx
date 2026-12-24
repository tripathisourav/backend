import React, { useEffect, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { useSelector } from 'react-redux'
import { closeToast, showToast } from '../../utils/toasts'
import { Link, useNavigate } from 'react-router-dom'
import { logout } from '../../auth/store/slices/authSlice'

/**
 * CloseFriendsManager - Page to manage close friends list
 *
 * Features:
 * - Display current close friends list
 * - Add users to close friends
 * - Remove users from close friends
 * - Search for users to add
 */

const CloseFriendsManager = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()

  // Get user ID from auth state
  const { user } = useSelector(state => state.auth)
  const userId = user?.id

  // Fetch close friends list
  const { data: closeFriends = [], isLoading, isError } = useQuery(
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
        <p>Close friends management will appear here</p>
        <button onClick={handleLogout} style={{ marginTop: '20px' }}>
          Continue as Guest
        </button>
      </div>
    )
  }

  return (
    <div style={{ padding: '20px', backgroundColor: 'var(--surface)', minHeight: '100vh' }}>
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
          Close Friends
        </h1>
        <button
          onClick={() => navigate('/stories')}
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
          Back to Stories
        </button>
      </header>

      {/* Close Friends Section */}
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
          Your Close Friends ({closeFriends.length})
        </h2>

        {isLoading && (
          <div style={{ padding: '20px', textAlign: 'center' }}>
            Loading close friends...
          </div>
        )}

        {isError && (
          <div style={{ padding: '20px', textAlign: 'center', color: 'var(--pulse)' }}>
            Error loading close friends. Please try again.
          </div>
        )}

        {closeFriends.length === 0 && (
          <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text)' }}>
            No close friends yet. Add some users to your close friends list.
          </div>
        )}

        {/* Close Friends List */}
        <div style={{
          maxHeight: '400px',
          overflowY: 'auto',
          marginTop: '20px',
        }}>
          {closeFriends.map((friend) => (
            <div
              key={friend._id}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '12px',
                backgroundColor: 'var(--void)',
                borderRadius: 'var(--radius-media)',
                marginBottom: '12px',
                border: '1px solid var(--void)',
              }}
            >
              <img
                src={friend.profileImage || 'https://ik.imagekit.io/yotm0kiwn/defaultUser.webp'}
                alt={friend.username}
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  marginRight: '12px',
                  flexShrink: 0,
                }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <span style={{
                  fontFamily: '"Manrope", sans-serif',
                  fontSize: '0.875rem',
                  color: 'var(--text)',
                  fontWeight: 500,
                }}>
                  {friend.username}
                </span>
              </div>
              <button
                onClick={() => handleRemoveCloseFriend(friend._id)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--pulse)',
                  fontSize: '0.75rem',
                  cursor: 'pointer',
                  padding: '4px 8px',
                  borderRadius: 'var(--radius-controls)',
                  '&:hover': {
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                  },
                }}>
                Remove
              </button>
            </div>
          ))}
        </div>

        {/* Add Close Friend Form */}
        <div style={{ marginTop: '30px' }}>
          <h3 style={{
            fontFamily: '"Manrope", sans-serif',
            fontSize: '0.875rem',
            fontWeight: 500,
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            color: 'var(--violet)',
            marginBottom: '12px',
          }}>
            Add User to Close Friends
          </h3>

          <div style={{
            display: 'flex',
            gap: '12px',
            marginBottom: '12px',
          }}>
            <input
              type="text"
              placeholder="Username or User ID"
              style={{
                flex: 1,
                padding: '8px 12px',
                border: '1px solid var(--void)',
                borderRadius: 'var(--radius-controls)',
                fontFamily: '"Manrope", sans-serif',
                fontSize: '0.875rem',
              }}
            />
            <button
              onClick={() => {
                // In a real implementation, would need to look up user by username
                alert('Enter a user ID to add to close friends')
              }}
              style={{
                background: 'var(--violet)',
                border: 'none',
                color: 'white',
                padding: '8px 16px',
                borderRadius: 'var(--radius-controls)',
                fontFamily: '"Manrope", sans-serif',
                fontSize: '0.875rem',
                cursor: 'pointer',
                '&:hover': {
                  backgroundColor: '#6543e7',
                },
              }}>
              Add
            </button>
          </div>

          {addMutating && (
            <div style={{ padding: '12px', backgroundColor: 'rgba(123, 92, 255, 0.1)', borderRadius: 'var(--radius-controls)' }}>
              <span style={{ color: 'var(--violet)' }}>
                Adding...
              </span>
            </div>
          )}

          {removeMutating && (
            <div style={{ padding: '12px', backgroundColor: 'rgba(239, 68, 68, 0.1)', borderRadius: 'var(--radius-controls)' }}>
              <span style={{ color: 'var(--pulse)' }}>
                Removing...
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default CloseFriendsManager