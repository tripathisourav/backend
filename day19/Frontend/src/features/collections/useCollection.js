import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../shared/api/client.js'
import { useAuth } from '../auth/hooks/useAuth.js'

export const useCollection = () => {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const queryKey = ['collections', user?._id]
  const collectionsQuery = useQuery({
    queryKey,
    queryFn: async () => (await api.get('/collections')).data.data.collections || [],
    enabled: Boolean(user),
  })
  const createMutation = useMutation({
    mutationFn: async ({ name, description }) => (await api.post('/collections', { name, description })).data.data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  })
  const addPostMutation = useMutation({
    mutationFn: async ({ collectionId, postId }) => (await api.post(`/collections/${collectionId}/posts`, { postId })).data.data,
    onSuccess: (_data, { collectionId }) => Promise.all([
      queryClient.invalidateQueries({ queryKey }),
      queryClient.invalidateQueries({ queryKey: ['collection', collectionId] }),
    ]),
  })
  const removePostMutation = useMutation({
    mutationFn: async ({ collectionId, postId }) => (await api.delete(`/collections/${collectionId}/posts`, { data: { postId } })).data.data,
    onSuccess: (_data, { collectionId }) => Promise.all([
      queryClient.invalidateQueries({ queryKey }),
      queryClient.invalidateQueries({ queryKey: ['collection', collectionId] }),
    ]),
  })
  const deleteMutation = useMutation({
    mutationFn: async (collectionId) => (await api.delete(`/collections/${collectionId}`)).data.data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  })

  return {
    collections: collectionsQuery.data || [],
    isLoading: collectionsQuery.isLoading,
    error: collectionsQuery.error,
    createCollection: (name, description = '') => createMutation.mutateAsync({ name, description }),
    addPostToCollection: (collectionId, postId) => addPostMutation.mutateAsync({ collectionId, postId }),
    isAddingPost: addPostMutation.isPending,
    addPostError: addPostMutation.error,
    removePostFromCollection: (collectionId, postId) => removePostMutation.mutateAsync({ collectionId, postId }),
    isRemovingPost: removePostMutation.isPending,
    deleteCollection: deleteMutation.mutateAsync,
    isCreatingCollection: createMutation.isPending,
    isDeletingCollection: deleteMutation.isPending,
  }
}
