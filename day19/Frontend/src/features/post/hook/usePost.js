import { useQueryClient } from '@tanstack/react-query'
import { api } from '../../shared/api/client.js'

export const usePost = () => {
  const queryClient = useQueryClient()

  const likePost = async (postId) => {
    await api.post(`/post/like/${postId}`)
    await queryClient.invalidateQueries({ queryKey: ['feed'] })
  }

  const unlikePost = async (postId) => {
    await api.post(`/post/unlike/${postId}`)
    await queryClient.invalidateQueries({ queryKey: ['feed'] })
  }

  return { handleLikePost: likePost, handleUnlikePost: unlikePost }
}
