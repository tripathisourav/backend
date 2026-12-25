import { useState } from 'react'
import { Bookmark, Heart, MessageCircle } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../../shared/api/client.js'
import { apiError } from '../../shared/utils/apiError.js'
import { CommentList } from './CommentList.jsx'
import { useCollection } from '../../collections/useCollection.js'

export default function Post({ post }) {
  const queryClient = useQueryClient()
  const { collections, addPostToCollection, isAddingPost } = useCollection()
  const [liked, setLiked] = useState(Boolean(post.isLiked))
  const [likesCount, setLikesCount] = useState(post.likesCount || 0)
  const [error, setError] = useState('')
  const [saveMenuOpen, setSaveMenuOpen] = useState(false)
  const likeMutation = useMutation({
    mutationFn: () => api.post(`/post/${liked ? 'unlike' : 'like'}/${post._id}`),
    onSuccess: () => {
      setLiked(!liked)
      setLikesCount((count) => Math.max(0, count + (liked ? -1 : 1)))
      queryClient.invalidateQueries({ queryKey: ['feed'] })
    },
    onError: (requestError) => setError(apiError(requestError).message),
  })

  const media = post.media?.[0]
  const imageUrl = media?.url || post.mediaUrl || post.Img || post.imgUrl
  const savePost = async (collectionId) => {
    try {
      await addPostToCollection(collectionId, post._id)
      setSaveMenuOpen(false)
      setError('')
    } catch (requestError) {
      setError(apiError(requestError).message)
    }
  }

  return (
    <article className="post-card">
      <header className="post-author">
        <div className="avatar-fallback" aria-hidden="true">{post.user?.username?.charAt(0)?.toUpperCase() || '?'}</div>
        <div>
          <strong>{post.user?.username || 'Specter user'}</strong>
          {post.createdAt && <time dateTime={post.createdAt}>{new Date(post.createdAt).toLocaleDateString()}</time>}
        </div>
      </header>
      {imageUrl ? <img className="post-media" src={imageUrl} alt={post.caption || 'Shared post'} loading="lazy" /> : <div className="post-media post-media-empty">Media unavailable</div>}
      <div className="post-body">
        <div className="post-actions">
          <button type="button" className={`icon-button${liked ? ' is-liked' : ''}`} onClick={() => likeMutation.mutate()} disabled={likeMutation.isPending} aria-label={liked ? 'Unlike post' : 'Like post'}><Heart size={20} fill={liked ? 'currentColor' : 'none'} /></button>
          <a className="icon-button" href={`#comments-${post._id}`} aria-label="View comments"><MessageCircle size={20} /></a>
          <button type="button" className="icon-button" aria-label="Save post to a collection" aria-expanded={saveMenuOpen} onClick={() => setSaveMenuOpen(!saveMenuOpen)}><Bookmark size={20} /></button>
          <span className="post-like-count">{likesCount} likes</span>
        </div>
        {saveMenuOpen && (
          <div className="post-save-menu" aria-label="Choose a collection">
            {collections.length ? collections.map((collection) => (
              <button type="button" key={collection._id} onClick={() => savePost(collection._id)} disabled={isAddingPost}>{collection.name}</button>
            )) : <a href="/collections">Create a collection first</a>}
          </div>
        )}
        {post.caption && <p className="post-caption"><strong>{post.user?.username}</strong> {post.caption}</p>}
        {error && <p className="form-error" role="alert">{error}</p>}
        <CommentList postId={post._id} />
      </div>
    </article>
  )
}
