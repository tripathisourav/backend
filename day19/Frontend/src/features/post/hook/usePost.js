import { useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../hooks/useAuth.js'
import { apiError } from '../shared/utils/apiError.js'
import { likePost, unlikePost } from '../services/post.api.js'

// Hook layer: post API + optimistic updates ko components ke liye wrap karta hai.

export const usePost = () => {
  const { user, initializing } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [loading, setLoading] = useState({
    like: false,
    unlike: false,
  })

  // Optimistic like mutation
  const { mutate: handleLike, isLoading: isLiking, isError: likeError, isSuccess: likeSuccess } = useMutation({
    mutationFn: ({ postId }) => likePost(postId),
    // Optimistic update: UI immediately update karo bina server wait kare
    onMutate: async ({ postId }) => {
      // Cancel any outgoing refetches so they don't overwrite our optimistic update
      await queryClient.cancelQueries({ queryKey: ['posts', postId] })

      // Snapshot the previous value
      const previousPosts = queryClient.getQueryData(['feed'])

      // Optimistically update to the new value
      queryClient.setQueryData(['feed'], (old) => {
        if (!old) return old
        return {
          ...old,
          posts: old.posts.map((post) =>
            post._id.toString() === postId
              ? { ...post, isLiked: true, likesCount: (post.likesCount || 0) + 1 }
              : post
          ),
        }
      })

      // Return a context with the old value
      return { previousPosts, postId }
    },
    // If the mutation fails, use the context to roll back
    onError: (err, variables, context) => {
      if (context?.previousPosts) {
        queryClient.setQueryData(['feed'], context.previousPosts)
      }
      // Show error toast
      // toast.error(apiError(err).message)
    },
    // Always refetch after error, except on error that triggers a rollback
    onSettled: () => {
      // queryClient.invalidateQueries({ queryKey: ['feed'] })
    },
  })

  // Optimistic unlike mutation
  const { mutate: handleUnlike, isLoading: isUnliking, isError: unlikeError, isSuccess: unlikeSuccess } = useMutation({
    mutationFn: ({ postId }) => unlikePost(postId),
    onMutate: async ({ postId }) => {
      await queryClient.cancelQueries({ queryKey: ['feed'] })

      const previousPosts = queryClient.getQueryData(['feed'])

      queryClient.setQueryData(['feed'], (old) => {
        if (!old) return old
        return {
          ...old,
          posts: old.posts.map((post) =>
            post._id.toString() === postId
              ? { ...post, isLiked: false, likesCount: Math.max(0, (post.likesCount || 0) - 1) }
              : post
          ),
        }
      })

      return { previousPosts, postId }
    },
    onError: (err, variables, context) => {
      if (context?.previousPosts) {
        queryClient.setQueryData(['feed'], context.previousPosts)
      }
    },
    onSettled: () => {
      // queryClient.invalidateQueries({ queryKey: ['feed'] })
    },
  })

  // Like post - called from UI
  const handleLikePost = async (postId) => {
    setLoading.like = true
    try {
      await handleLike({ postId })
      // Success - like already applied optimistically
    } catch (err) {
      // Rollback already handled in onError
      throw err
    } finally {
      setLoading.like = false
    }
  }

  // Unlike post - called from UI
  const handleUnlikePost = async (postId) => {
    setLoading.unlike = true
    try {
      await handleUnlike({ postId })
      // Success - unlike already applied optimistically
    } catch (err) {
      // Rollback already handled in onError
      throw err
    } finally {
      setLoading.unlike = false
    }
  }

  return {
    user,
    initializing,
    loading,
    handleLikePost,
    handleUnlikePost,
    isLiking,
    isUnliking,
    likeError,
    unlikeError,
  }
}