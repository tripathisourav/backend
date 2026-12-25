import { useState } from 'react'
import { useCollection } from './useCollection.js'
import Collection from './Collection.jsx'
import { apiError } from '../shared/utils/apiError.js'

export default function CollectionsPage() {
  const { collections, isLoading, error, createCollection, deleteCollection, isCreatingCollection, isDeletingCollection } = useCollection()
  const [name, setName] = useState('')
  const [formError, setFormError] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    if (!name.trim()) return
    try {
      await createCollection(name.trim())
      setName('')
      setFormError('')
    } catch (requestError) {
      setFormError(apiError(requestError).message)
    }
  }

  const remove = async (collectionId) => {
    try {
      await deleteCollection(collectionId)
    } catch (requestError) {
      setFormError(apiError(requestError).message)
    }
  }

  return (
    <section className="feature-page">
      <header className="page-heading"><p className="eyebrow">KEEP WHAT MATTERS</p><h1>Collections</h1></header>
      <form className="inline-form" onSubmit={submit}>
        <label className="sr-only" htmlFor="collection-name">New collection name</label>
        <input id="collection-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Name a collection" maxLength={60} required />
        <button className="primary-button" type="submit" disabled={isCreatingCollection}>{isCreatingCollection ? 'Creating…' : 'Create collection'}</button>
      </form>
      {formError && <p className="form-error" role="alert">{formError}</p>}
      {error && <p className="form-error" role="alert">Could not load collections: {apiError(error).message}</p>}
      {isLoading ? <p className="page-status">Loading collections…</p> : (
        <div className="collection-list">
          {collections.map((collection) => <Collection key={collection._id} collection={collection} onDelete={remove} deleting={isDeletingCollection} />)}
          {!collections.length && <div className="empty-panel"><h2>No collections yet</h2><p>Create one to organize saved posts.</p></div>}
        </div>
      )}
    </section>
  )
}
