import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { api } from '../../shared/api/client.js'
import { apiError } from '../../shared/utils/apiError.js'

const MAX_IMAGE_SIZE = 10 * 1024 * 1024
const acceptedImageTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'])

export default function CreatePostPage() {
  const [file, setFile] = useState(null)
  const previewUrl = useMemo(() => file ? URL.createObjectURL(file) : null, [file])
  const [caption, setCaption] = useState('')
  const [error, setError] = useState('')
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
  }, [previewUrl])
  const createPost = useMutation({
    mutationFn: async () => {
      const body = new FormData()
      body.append('Img', file)
      body.append('caption', caption)
      return (await api.post('/post', body)).data.data
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['feed'] })
      navigate('/feed')
    },
    onError: (requestError) => setError(apiError(requestError).message),
  })

  const selectImage = (event) => {
    const selected = event.target.files?.[0]
    if (!selected) return
    if (!acceptedImageTypes.has(selected.type)) {
      setError('Choose a JPEG, PNG, WebP, GIF, or AVIF image.')
      setFile(null)
      return
    }
    if (selected.size > MAX_IMAGE_SIZE) {
      setError('Images must be 10 MB or smaller.')
      setFile(null)
      return
    }
    setError('')
    setFile(selected)
  }

  return (
    <section className="feature-page create-post-page">
      <header className="page-heading"><p className="eyebrow">SHARE A MOMENT</p><h1>Create a post</h1></header>
      <form className="create-post-form" onSubmit={(event) => { event.preventDefault(); if (file) createPost.mutate() }}>
        <label htmlFor="post-image">Image</label>
        <input id="post-image" type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" onChange={selectImage} required />
        {previewUrl && <img className="post-preview" src={previewUrl} alt="Selected post preview" />}
        <label htmlFor="post-caption">Caption</label>
        <textarea id="post-caption" value={caption} onChange={(event) => setCaption(event.target.value)} maxLength={2200} rows={4} placeholder="Add a caption…" />
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="primary-button" type="submit" disabled={!file || createPost.isPending}>{createPost.isPending ? 'Sharing…' : 'Share post'}</button>
      </form>
    </section>
  )
}
