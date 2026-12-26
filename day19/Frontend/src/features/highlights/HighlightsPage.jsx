'use client'

import { useState, useRef } from 'react'
import HighlightForm from './HighlightForm'
import { api } from '../shared/api/client'
import { useCollection } from '../collections/Collection'

function HighlightsPage() {
  const [isCreating, setIsCreating] = useState(false)
  const [highlightName, setHighlightName] = useState('')
  const inputRef = useRef(null)

  const handleCreateHighlight = async (name) => {
    try {
      const response = await api.post('/highlights', { name })
      console.log('Highlight created:', response.data)
      setIsCreating(false)
      setHighlightName('')
    } catch (error) {
      console.error('Error creating highlight:', error)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-6 text-gray-800">
          My Highlights
        </h1>

        {/* Create Highlight Form */}
        <div className="mb-8 p-6 bg-white rounded-lg shadow-md border">
          <h2 className="text-xl font-medium text-gray-700 mb-4">Create New Highlight</h2>
          <HighlightForm
            onCreate={handleCreateHighlight}
            isCreating={isCreating}
            setIsCreating={setIsCreating}
          />
        </div>

        {/* Existing Highlights Section */}
        <div className="space-y-4">
          {/* Placeholder for existing highlights */}
          <div className="bg-white rounded-lg p-6 shadow-sm border text-center">
            <p className="text-gray-500">
              No highlights yet. Create one above to get started.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default HighlightsPage