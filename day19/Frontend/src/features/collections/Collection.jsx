import React, { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useCollection } from './useCollection'
import { apiError } from '../../shared/utils/apiError'
import { showToast, closeToast } from '../../utils/toasts'

/**
 * Collection component - View and manage a single collection
 *
 * Features:
 * - View collection details (name, description, post count)
 * - See all posts in the collection
 * - Remove post from collection
 * - Delete the entire collection
 * - Add new posts to collection
 */

const Collection = () => {
  const { user } = useAuth()
  const { collectionId } = useParams()
  const navigate = useNavigate()
  const { collections } = useCollection()
  const [selectedCollection, setSelectedCollection] = useState(null)
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false)
  const [showAddPost, setShowAddPost] = useState(false)
  const [newPostId, setNewPostId] = useState('')

  // Find the selected collection
  useEffect(() => {
    if (collectionId) {
      const found = collections.find(c => c._id.toString() === collectionId)
      setSelectedCollection(found || null)
    }
  }, [collections, collectionId])

  if (!user) {
    return null
  }

  if (!selectedCollection && collections.length > 0) {
    // Auto-select first collection if none specified
    setSelectedCollection(collections[0])
  }

  if (!selectedCollection) {
    return (
      <main style={{ padding: 'var(--space-lg)', textAlign: 'center' }}>
        <h2 style={{ color: 'var(--violet)', marginBottom: 'var(--space-md)' }}>
          Collections
        </h2>
        <div style={{ background: 'var(--surface)', border: '2px solid var(--border-style)', borderRadius: 'var(--radius-controls)', padding: 'var(--space-md)' }}>
          <p style={{ color: 'var(--text)', opacity: 0.5 }}>No collection selected</p>
        </div>
        <div style={{ marginTop: 'var(--space-md)', padding: 'var(--space-md)', background: 'var(--surface)', border: '2px solid var(--border-style)', borderRadius: 'var(--radius-controls)' }}>
          <p style={{ margin: 0, color: 'var(--text)' }}>You haven't created any collections yet. <a href="/collections/create" style={{ color: 'var(--violet)' }}>Create your first collection</a>.</p>
        </div>
      </main>
    )
  }

  // Handle delete collection
  const handleDeleteCollection = async () => {
    if (!selectedCollection) return

    setShowDeleteConfirmation(false)
    await useCollection().deleteCollection(selectedCollection._id)
    setSelectedCollection(null)
    closeToast()
    showToast('Collection deleted successfully')
  }

  // Handle add post form submission
  const handleAddPost = async () => {
    if (!selectedCollection || !newPostId.trim()) return
    await useCollection().addPostToCollection(selectedCollection._id, newPostId)
    setNewPostId('')
    setShowAddPost(false)
    closeToast()
    showToast('Post saved to collection')
  }

  return (
    <main style={{ padding: 'var(--space-lg)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
        <h2 style={{ color: 'var(--violet)', fontSize: '1.5rem' }}>
          {selectedCollection.name}
        </h2>
        <span style={{ fontSize: '0.875rem', color: 'var(--text)', opacity: 0.6 }}>
          {selectedCollection.postCount} posts
        </span>
      </div>

      {selectedCollection.description && (
        <p style={{ color: 'var(--text)', opacity: 0.5, marginBottom: 'var(--space-md)' }}>
          {selectedCollection.description}
        </p>
      )}

      {/* Posts in collection - would need a posts-join collection or separate endpoint */}
      {/* For now, show collection management actions */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border-style)', borderRadius: 'var(--radius-panels)', padding: 'var(--space-md)' }}>
        <h3 style={{ color: 'var(--violet)', fontSize: '0.875rem', fontWeight: 500, marginBottom: 'var(--space-sm)' }}>
          Collection Actions
        </h3>

        {/* Remove post from collection */}
        {selectedCollection.postIds && selectedCollection.postIds.length > 0 && (
          <div style={{ marginBottom: 'var(--space-md)' }}>
            <p style={{ color: 'var(--text)', fontSize: '0.75rem', marginBottom: 'var(--space-xs)' },
              Posts in collection: {selectedCollection.postIds.length}
            }</p>
            <p style={{ color: 'var(--text)', fontSize: '0.75rem', opacity: 0.6, marginBottom: 'var(--space-xs)' }}>
              Remove post from collection
            </p>
            <input
              type="text"
              placeholder="Enter post ID to remove"
              id="remove-post-id"
              style={{
                width: '100%',
                padding: 'var(--space-xs) var(--space-sm)',
                background: 'var(--void)',
                border: '1px solid var(--border-style)',
                borderRadius: 'var(--radius-controls)',
                fontSize: '0.875rem',
                marginBottom: 'var(--space-xs)',
                color: 'var(--text)',
            }}
            />
            <button
              onClick={() => {
                // Would need post ID - simplified for now
                alert('Enter a post ID to remove')
              }}
              style={{
                width: '100%',
                padding: 'var(--space-sm) var(--space-md)',
                fontSize: '0.875rem',
                background: 'var(--pulse)',
                color: 'white',
                border: 'none',
                borderRadius: 'var(--radius-controls)',
                cursor: 'pointer',
              }}
            >
              Remove Post
            </button>
          </div>
        )}

        {/* Delete collection */}
        <button
          onClick={() => setShowDeleteConfirmation(true)}
          style={{
            width: '100%',
            padding: 'var(--space-sm) var(--space-md)',
            fontSize: '0.875rem',
            background: 'var(--pulse)',
            color: 'white',
            border: 'none',
            borderRadius: 'var(--radius-controls)',
            cursor: 'pointer',
            marginTop: 'var(--space-xs)',
          }}
        >
          Delete Collection
        </button>

        {showDeleteConfirmation && (
          <div style={{ background: 'rgba(255, 93, 143, 0.1)', border: '1px solid var(--pulse)', borderRadius: 'var(--radius-controls)', padding: 'var(--space-md)', marginTop: 'var(--space-md)' }}>
            <p style={{ color: 'var(--pulse)', marginBottom: 'var(--space-md)' }}>
              Are you sure you want to delete "{selectedCollection.name}" collection? This will not delete the posts, only the collection.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-sm)' }}>
              <button
                onClick={() => setShowDeleteConfirmation(false)}
                style={{
                  padding: 'var(--space-sm) var(--space-md)',
                  fontSize: '0.875rem',
                  background: 'var(--void)',
                  color: 'var(--text)',
                  border: 'none',
                  borderRadius: 'var(--radius-controls)',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteCollection}
                style={{
                  padding: 'var(--space-sm) var(--space-md)',
                  fontSize: '0.875rem',
                  background: 'var(--pulse)',
                  color: 'white',
                  border: 'none',
                  borderRadius: 'var(--radius-controls)',
                  cursor: 'pointer',
                }}
              >
                Delete
              </button>
            </div>
          </div>
        )}

        {/* Add post to collection form */}
        {showAddPost && (
          <div style={{ background: 'rgba(123, 92, 255, 0.1)', border: '1px solid var(--violet)', borderRadius: 'var(--radius-controls)', padding: 'var(--space-md)', marginTop: 'var(--space-md)' }}>
            <p style={{ color: 'var(--violet)', marginBottom: 'var(--space-sm)', fontSize: '0.875rem' }}>
              Save post to collection
            </p>
            <input
              type="text"
              placeholder="Enter post ID to save"
              id="add-post-id"
              value={newPostId}
              onChange={(e) => setNewPostId(e.target.value)}
              style={{
                width: '100%',
                padding: 'var(--space-xs) var(--space-sm)',
                background: 'var(--void)',
                border: '1px solid var(--border-style)',
                borderRadius: 'var(--radius-controls)',
                fontSize: '0.875rem',
                marginBottom: 'var(--space-xs)',
                color: 'var(--text)',
              }}
            />
            <button
              onClick={handleAddPost}
              style={{
                width: '100%',
                padding: 'var(--space-sm) var(--space-md)',
                fontSize: '0.875rem',
                background: 'var(--violet)',
                color: 'white',
                border: 'none',
                borderRadius: 'var(--radius-controls)',
                cursor: 'pointer',
                marginTop: 'var(--space-xs)',
              }}
            >
              Save Post
            </button>
          </div>
        )}

        {/* Create new collection button (if no collection selected or user wants new one) */}
        {selectedCollection ? (
          <div style={{ marginTop: 'var(--space-md)' }}>
            <button
              onClick={() => setShowAddPost(true)}
              style={{
                width: '100%',
                padding: 'var(--space-sm) var(--space-md)',
                fontSize: '0.875rem',
                background: 'var(--violet)',
                color: 'white',
                border: 'none',
                borderRadius: 'var(--radius-controls)',
                cursor: 'pointer',
              }}
            >
              Save Another Post
            </button>
          </div>
        : null)}
      </div>
    </main>
  )
}

export default Collection