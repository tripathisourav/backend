import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../shared/api/client.js'

export const useComment = (postId) => {
  const queryClient = useQueryClient()
  const queryKey = ['comments', postId]
  const commentsQuery = useQuery({
    queryKey,
    queryFn: async () => (await api.get(`/comments/${postId}/comments`)).data.data,
    enabled: Boolean(postId),
  })
  return {
    comments: commentsQuery.data?.comments || [],
    isLoading: commentsQuery.isLoading,
    addComment: (content) => api.post(`/comments/${postId}/comments`, { content }).then(() => queryClient.invalidateQueries({ queryKey })),
    handleAddComment: (content) => api.post(`/comments/${postId}/comments`, { content }).then(() => queryClient.invalidateQueries({ queryKey })),
    handleLikeComment: (commentId) => api.post(`/comments/${commentId}/like`).then(() => queryClient.invalidateQueries({ queryKey })),
    handlePinComment: (commentId) => api.post(`/comments/${commentId}/pin`).then(() => queryClient.invalidateQueries({ queryKey })),
    handleDeleteComment: (commentId) => api.post(`/comments/${commentId}/delete`).then(() => queryClient.invalidateQueries({ queryKey })),
  }
}
