import { Trash2 } from 'lucide-react'

export default function Collection({ collection, onDelete, deleting }) {
  return (
    <article className="collection-card">
      <div>
        <h2>{collection.name}</h2>
        <p>{collection.description || 'A private place for saved posts.'}</p>
        <span>{collection.postIds?.length || collection.postCount || 0} saved posts</span>
      </div>
      <button className="icon-button" type="button" onClick={() => onDelete(collection._id)} disabled={deleting} aria-label={`Delete ${collection.name}`}><Trash2 size={18} /></button>
    </article>
  )
}
