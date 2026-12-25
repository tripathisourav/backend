import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router'
import { api } from '../shared/api/client.js'
import { apiError } from '../shared/utils/apiError.js'

export default function HiddenWordsPage() {
  const [word, setWord] = useState('')
  const [sample, setSample] = useState('')
  const [checkResult, setCheckResult] = useState(null)
  const [error, setError] = useState('')
  const queryClient = useQueryClient()
  const queryKey = ['hidden-words']
  const { data, isLoading } = useQuery({
    queryKey,
    queryFn: async () => (await api.get('/hidden-words')).data.data,
  })
  const words = data?.hiddenWords || []
  const addWord = useMutation({
    mutationFn: async () => (await api.post('/hidden-words', { word: word.trim() })).data.data,
    onSuccess: () => {
      setWord('')
      setError('')
      queryClient.invalidateQueries({ queryKey })
    },
    onError: (requestError) => setError(apiError(requestError).message),
  })
  const removeWord = useMutation({
    mutationFn: async (wordId) => (await api.delete(`/hidden-words/${wordId}`)).data.data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
    onError: (requestError) => setError(apiError(requestError).message),
  })
  const checkText = useMutation({
    mutationFn: async () => (await api.post('/hidden-words/check', { content: sample })).data.data,
    onSuccess: setCheckResult,
    onError: (requestError) => setError(apiError(requestError).message),
  })

  return (
    <section className="feature-page">
      <header className="page-heading"><p className="eyebrow">PERSONAL FILTERS</p><h1>Hidden words</h1></header>
      <Link to="/settings" className="text-link">Back to settings</Link>
      <form className="inline-form" onSubmit={(event) => { event.preventDefault(); if (word.trim()) addWord.mutate() }}>
        <label className="sr-only" htmlFor="hidden-word">Word or phrase to hide</label>
        <input id="hidden-word" value={word} onChange={(event) => setWord(event.target.value)} placeholder="Add a word or phrase" maxLength={100} required />
        <button className="primary-button" type="submit" disabled={addWord.isPending}>Add word</button>
      </form>
      {error && <p className="form-error" role="alert">{error}</p>}
      {isLoading ? <p className="page-status">Loading hidden words…</p> : (
        <ul className="hidden-word-list">
          {words.map((item) => <li key={item._id}><span>{item.word}</span><button type="button" className="text-button" onClick={() => removeWord.mutate(item._id)} disabled={removeWord.isPending}>Remove</button></li>)}
          {!words.length && <li>No hidden words configured.</li>}
        </ul>
      )}
      <form className="settings-card" onSubmit={(event) => { event.preventDefault(); checkText.mutate() }}>
        <h2>Check a sample</h2>
        <label htmlFor="sample-content">Text to check</label>
        <textarea id="sample-content" value={sample} onChange={(event) => setSample(event.target.value)} rows={3} required />
        <button className="secondary-button" type="submit" disabled={checkText.isPending}>Check text</button>
        {checkResult && <p role="status">{checkResult.containsHidden ? `Matches: ${(checkResult.foundWords || []).join(', ')}` : 'No hidden words found.'}</p>}
      </form>
    </section>
  )
}
