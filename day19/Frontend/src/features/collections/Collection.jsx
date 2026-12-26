import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { BookmarkX, Trash2 } from 'lucide-react'
import { api } from '../shared/api/client.js'
import { apiError } from '../shared/utils/apiError.js'
import { useCollection } from './useCollection.js'

export default function Collection({ collection, onDelete, deleting }) {
  const [expanded, setExpanded] = useState(false)
  const [removeError, setRemoveError] = useState('')
  const { removePostFromCollection, isRemovingPost } = useCollection()
  const detailQuery = useQuery({
    queryKey: ['collection', collection._id],
    queryFn: async () => (await api.get(`/collections/${collection._id}`)).data.data.collection,
    enabled: expanded,
  })
  const posts = detailQuery.data?.postIds || []
  const removeSavedPost = async (postId) => {
    try {
      await removePostFromCollection(collection._id, postId)
      setRemoveError('')
    } catch (error) {
      setRemoveError(apiError(error).message)
    }
  }

  return (
    <article className="collection-card">
      <div className="collection-summary">
        <h2>{collection.name}</h2>
        <p>{collection.description || 'A private place for saved posts.'}</p>
        <span>{collection.postIds?.length || collection.postCount || 0} saved posts</span>
        <button className="secondary-button collection-toggle" type="button" onClick={() => setExpanded(!expanded)} aria-expanded={expanded}>
          {expanded ? 'Hide saved posts' : 'View saved posts'}
        </button>
      </div>
      <button className="icon-button" type="button" onClick={() => onDelete(collection._id)} disabled={deleting} aria-label={`Delete ${collection.name}`}><Trash2 size={18} /></button>
      {expanded && (
        <div className="collection-posts">
          {detailQuery.isLoading && <p className="page-status">Loading saved posts…</p>}
          {detailQuery.error && <div className="empty-panel" role="alert"><p>{apiError(detailQuery.error).message}</p><button className="secondary-button" type="button" onClick={() => detailQuery.refetch()}>Try again</button></div>}
          {!detailQuery.isLoading && !detailQuery.error && !posts.length && <p className="follow-request-empty">This collection has no available saved posts.</p>}
          {removeError && <p className="form-error" role="alert">Could not remove this post: {removeError}</p>}
          <div className="collection-post-grid">
            {posts.map((post) => (
              <article className="collection-post" key={post._id}>
                {/* Support new media[] model: use first media item's URL, fallback to legacy imgUrl */}
                {post.media && post.media.length > 0 ? (
                  <img src={post.media[0].url} alt={post.caption || 'Saved post'} loading="lazy" />
                ) : <img src={post.imgUrl} alt={post.caption || 'Saved post'} loading="lazy" />}
                <div className="collection-post-caption">
                  <strong>@{post.user?.username || 'member'}</strong>
                  <p>{post.caption || 'No caption'}</p>
                </div>
                <button className="icon-button" type="button" onClick={() => removeSavedPost(post._id)} disabled={isRemovingPost} aria-label="Remove saved post">
                  <BookmarkX size={18} />
                </button>
              </article>
            ))}
          </div>
        </div>
      )}
    </article>
  )
}
