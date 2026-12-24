import { useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../hooks/useAuth.js'
import { apiError } from '../shared/utils/apiError.js'
import { createComment, getComments, toggleCommentLike, pinComment, deleteComment } from '../services/comment.api.js'

// Extract @mentions and #tags from comment content
const extractMentionsAndTags = (content) => {
  const mentions = content.match(/@\w+/g) || []
  const tags = content.match(/#\w+/g) || []
  return { mentions, tags }
}

// Hook layer: comment API + comment state ko components ke liye wrap karta hai.

export const useComment = (postId) => {
  const { user, initializing } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [loading, setLoading] = useState({
    add: false,
    like: false,
    pin: false,
    delete: false,
  })

  // Mentions and tags state
  const [mentions, setMentions] = useState([])
  const [tags, setTags] = useState([])
  const [mentionIndex, setMentionIndex] = useState(-1)

  // Fetch comments for the post with optimistic updates
  const { data: commentsData, isLoading: isFetching, refetch } = useQuery({
    queryKey: ['comments', postId],
    queryFn: async () => {
      const response = await fetch(`/api/post/${postId}/comments`, {
        credentials: 'include',
      })
      if (!response.ok) {
        throw new Error(apiError(response).message)
      }
      return response.json()
    },
    refetchWindow: Infinity, // Disable auto-refetch, manual or on state change
    enabled: !!postId && !initializing,
  })

  // Extract mentions and tags from comments when data changes
  useEffect(() => {
    if (!commentsData) return
    const allComments = commentsData.comments
    const allMentions = []
    const allTags = []
    allComments.forEach((comment) => {
      const { mentions, tags } = extractMentionsAndTags(comment.content || '')
      allMentions.push(...mentions)
      allTags.push(...tags)
    })
    // Deduplicate while preserving order
    const seenMentions = new Set()
    const uniqueMentions = allMentions.filter((m) => {
      if (seenMentions.has(m)) return false
      seenMentions.add(m)
      return true
    })
    const seenTags = new Set()
    const uniqueTags = allTags.filter((t) => {
      if (seenTags.has(t)) return false
      seenTags.add(t)
      return true
    })
    setMentions(uniqueMentions)
    setTags(uniqueTags)
  }, [commentsData?.comments])

  // Add comment optimistic mutation
  const { mutate: handleAddComment, isLoading: isAdding, isError: addError, isSuccess: addSuccess } = useMutation({
    mutationFn: ({ content }) => createComment(postId, content),
    onMutate: async ({ content }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['comments', postId] })

      // Snapshot previous value
      const previousComments = queryClient.getQueryData(['comments', postId])

      // Optimistically add a placeholder comment at the top
      const placeholderComment = {
        _id: 'placeholder-' + Date.now(),
        post: postId,
        user: { username: user?.username || 'You', profileImage: user?.avatar },
        content: content,
        likesCount: 0,
        isPinned: false,
        isDeleted: false,
        createdAt: new Date(),
      }

      queryClient.setQueryData(['comments', postId], (old) => {
        if (!old) return { comments: [], nextCursor: null, postId }
        return {
          comments: [placeholderComment, ...old.comments],
          nextCursor: old.nextCursor, // cursor unchanged initially
          postId,
        }
      })

      return { previousComments, placeholderId: placeholderComment._id }
    },
    onError: (err, variables, context) => {
      if (context?.previousComments !== undefined) {
        queryClient.setQueryData(['comments', postId], context.previousComments)
      }
      // addError already set below
    },
    onSettled: () => {
      // refetch after add completes or rolls back
      // queryClient.invalidateQueries({ queryKey: ['comments', postId] })
    },
  })

  // Like comment optimistic mutation
  const { mutate: handleLikeComment, isLoading: isLiking, isError: likeError, isSuccess: likeSuccess } = useMutation({
    mutationFn: ({ commentId }) => toggleCommentLike(commentId),
    onMutate: async ({ commentId }) => {
      await queryClient.cancelQueries({ queryKey: ['comments', postId] })

      const previousComments = queryClient.getQueryData(['comments', postId])

      queryClient.setQueryData(['comments', postId], (old) => {
        if (!old) return old
        return {
          comments: old.comments.map((comment) =>
            comment._id.toString() === commentId
              ? { ...comment, isLiked: !comment.isLiked, likesCount: comment.likesCount + 1 }
              : comment
          ),
        }
      })

      return { previousComments, commentId }
    },
    onError: (err, variables, context) => {
      if (context?.previousComments !== undefined) {
        queryClient.setQueryData(['comments', postId], context.previousComments)
      }
    },
    onSettled: () => {
      // queryClient.invalidateQueries({ queryKey: ['comments', postId] })
    },
  })

  // Pin comment optimistic mutation
  const { mutate: handlePinComment, isLoading: isPinning, isError: pinError, isSuccess: pinSuccess } = useMutation({
    mutationFn: ({ commentId }) => pinComment(commentId),
    onMutate: async ({ commentId }) => {
      await queryClient.cancelQueries({ queryKey: ['comments', postId] })

      const previousComments = queryClient.getQueryData(['comments', postId])

      queryClient.setQueryData(['comments', postId], (old) => {
        if (!old) return old
        return {
          comments: old.comments.map((comment) =>
            comment._id.toString() === commentId ? { ...comment, isPinned: !comment.isPinned } : comment
          ),
        }
      })

      return { previousComments, commentId }
    },
    onError: (err, variables, context) => {
      if (context?.previousComments !== undefined) {
        queryClient.setQueryData(['comments', postId], context.previousComments)
      }
    },
    onSettled: () => {
      // queryClient.invalidateQueries({ queryKey: ['comments', postId] })
    },
  })

  // Delete comment optimistic mutation
  const { mutate: handleDeleteComment, isLoading: isDeleting, isError: deleteError, isSuccess: deleteSuccess } = useMutation({
    mutationFn: ({ commentId }) => deleteComment(postId, commentId),
    onMutate: async ({ commentId }) => {
      await queryClient.cancelQueries({ queryKey: ['comments', postId] })

      const previousComments = queryClient.getQueryData(['comments', postId])

      queryClient.setQueryData(['comments', postId], (old) => {
        if (!old) return old
        return {
          comments: old.comments.map((comment) =>
            comment._id.toString() === commentId
              ? { ...comment, isDeleted: true, content: '[deleted]' }
              : comment
          ),
        }
      })

      return { previousComments, commentId }
    },
    onError: (err, variables, context) => {
      if (context?.previousComments !== undefined) {
        queryClient.setQueryData(['comments', postId], context.previousComments)
      }
    },
    onSettled: () => {
      // queryClient.invalidateQueries({ queryKey: ['comments', postId] })
    },
  })

  // Add comment - called from UI
  const handleAddComment = async (content) => {
    setLoading.add = true
    try {
      // Extract mentions and tags from content
      const { mentions, tags } = extractMentionsAndTags(content)

      // Send content with mentions and tags - the server will parse them
      await handleAddComment({ content })

      // Clear the textarea and reset mentions/tags state
      setMentions([])
      setTags([])
      setMentionIndex(-1)
    } catch (err) {
      // Rollback already handled in onError
      throw err
    } finally {
      setLoading.add = false
    }
  }

  // Like comment - called from UI
  const handleLikeComment = async (commentId) => {
    setLoading.like = true
    try {
      await handleLikeComment({ commentId })
    } catch (err) {
      // Rollback already handled in onError
      throw err
    } finally {
      setLoading.like = false
    }
  }

  // Pin comment - called from UI
  const handlePinComment = async (commentId) => {
    setLoading.pin = true
    try {
      await handlePinComment({ commentId })
    } catch (err) {
      // Rollback already handled in onError
      throw err
    } finally {
      setLoading.pin = false
    }
  }

  // Delete comment - called from UI
  const handleDeleteComment = async (commentId) => {
    setLoading.delete = true
    try {
      await handleDeleteComment({ commentId })
    } catch (err) {
      // Rollback already handled in onError
      throw err
    } finally {
      setLoading.delete = false
    }
  }

  return {
    user,
    initializing,
    postId,
    comments: commentsData?.comments || [],
    nextCursor: commentsData?.nextCursor,
    loading,
    isFetching,
    handleAddComment,
    handleLikeComment,
    handlePinComment,
    handleDeleteComment,
    addError,
    likeError,
    pinError,
    deleteError,
    addSuccess,
    likeSuccess,
    pinSuccess,
    deleteSuccess,
  }
}