import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useAuth } from '../../hooks/useAuth'

/**
 * useCollection hook - Collection management with TanStack Query
 *
 * Features:
 * - Fetch user's collections
 * - Create new collection
 * - Add post to collection
 * - Remove post from collection
 * - Delete collection
 * - View collection details
 */

export const useCollection = () => {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [isCreating, setIsCreating] = useState(false)

  // Fetch user's collections
  const { data: collections = [], isLoading, error } = useQuery({
    queryKey: ['collections', user?.id],
    queryFn: async () => {
      if (!user) return []
      const response = await fetch(`/api/collections/${user.id}`, {
        credentials: 'include',
      })
      if (!response.ok) {
        throw new Error('Failed to load collections')
      }
      return response.json()
    },
    enabled: !!user,
  })

  // Create collection mutation
  const createMutation = useMutation({
    mutationFn: async ({ name, description }) => {
      if (!user) throw new Error('Not authenticated')
      const response = await fetch('/api/collections', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, description }),
      })
      if (!response.ok) {
        throw new Error('Failed to create collection')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collections', user.id] })
    },
    onError: (error) => {
      console.error('Create collection error:', error)
    },
  })

  // Add post to collection mutation
  const addPostMutation = useMutation({
    mutationFn: async ({ collectionId, postId }) => {
      if (!user) throw new Error('Not authenticated')
      const response = await fetch(`/api/collections/${collectionId}/posts`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ postId }),
      })
      if (!response.ok) {
        throw new Error('Failed to add post to collection')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collections', user.id] })
    },
    onError: (error) => {
      console.error('Add post to collection error:', error)
    },
  })

  // Remove post from collection mutation
  const removePostMutation = useMutation({
    mutationFn: async ({ collectionId, postId }) => {
      if (!user) throw new Error('Not authenticated')
      const response = await fetch(`/api/collections/${collectionId}/posts`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ postId }),
      })
      if (!response.ok) {
        throw new Error('Failed to remove post from collection')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collections', user.id] })
    },
    onError: (error) => {
      console.error('Remove post from collection error:', error)
    },
  })

  // Delete collection mutation
  const deleteMutation = useMutation({
    mutationFn: async (collectionId) => {
      if (!user) throw new Error('Not authenticated')
      const response = await fetch(`/api/collections/${collectionId}`, {
        method: 'DELETE',
        credentials: 'include',
      })
      if (!response.ok) {
        throw new Error('Failed to delete collection')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collections', user.id] })
    },
    onError: (error) => {
      console.error('Delete collection error:', error)
    },
  })

  return {
    collections,
    isLoading,
    error,
    isCreating,
    // Mutations
    createCollection: (name, description) => {
      setIsCreating(true)
      return createMutation.mutateAsync({ name, description })
    },
    addPostToCollection: (collectionId, postId) => {
      return addPostMutation.mutateAsync({ collectionId, postId })
    },
    removePostFromCollection: (collectionId, postId) => {
      return removePostMutation.mutateAsync({ collectionId, postId })
    },
    deleteCollection: (collectionId) => {
      return deleteMutation.mutateAsync(collectionId)
    },
    // Mutation states
    isCreatingCollection: () => isCreating,
    isAddingPost: () => addPostMutation.isPending,
    isRemovingPost: () => removePostMutation.isPending,
    isDeletingCollection: () => deleteMutation.isPending,
    // Error states
    createError: createMutation.error,
    addPostError: addPostMutation.error,
    removePostError: removePostMutation.error,
    deleteError: deleteMutation.error,
  }
}