'use client'

import Button from '@/Button'
import { useState } from 'react'

function HighlightForm({ onCreate, isCreating, setIsCreating }) {
  const [name, setName] = useState('')
  const nameRef = useRef('')

  const handleChange = (e) => {
    setName(e.target.value)
    nameRef.current = e.target
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (name.trim()) {
      onCreate(name.trim())
      setName('')
      setIsCreating(false)
    }
  }

  return (
    <div className="max-w-md mx-auto p-4">
      {isCreating && (
        <form
          className="bg-white rounded-lg p-6 shadow-md border"
          onSubmit={handleSubmit}
        >
          <h2 className="text-xl font-bold mb-6 text-center">
            Create a New Highlight
          </h2>

          <div className="mb-4">
            <label htmlFor="highlight-name" className="block text-gray-700 text-sm font-bold mb-2">
              Highlight Name
            </label>
            <input
              id="highlight-name"
              type="text"
              ref={nameRef}
              value={name}
              onChange={handleChange}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter highlight name"
              required
            />
          </div>

          <div className="flex justify-center">
            <Button
              type="submit"
              disabled={!name.trim()}
              className="bg-blue-60 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
            >
              Create Highlight
            </Button>
            <Button
              type="button"
              onClick={() => setIsCreating(false)}
              className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-2 px-4 rounded ml-2"
            >
              Cancel
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}

export default HighlightForm