'use client'

import { useState, useRef, useCallback } from 'react'
import { api } from '../shared/api/client'
import { useQueryClient } from '@tanstack/react-query'
import Button from '@/Button'
import { useAuth } from '../auth/hooks/useAuth'

// Create Reel Modal with:
// - Upload button/preview
// - Caption input
// - Duration selection
// - Two upload flows:
//   1. Server-mediated multer upload
//   2. Direct client-to-ImageKit upload (signed handshake)

export default function CreateReelModal({ isOpen, setIsOpen }) {
  const [selectedFile, setSelectedFile] = useState(null)
  const [caption, setCaption] = useState('')
  const [duration, setDuration] = useState(30)
  const [uploadMethod, setUploadMethod] = useState('server') // 'server' or 'direct'
  const [directCreds, setDirectCreds] = useState(null)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadError, setUploadError] = useState(null)
  const nameRef = useRef(null)
  const queryClient = useQueryClient()
  const { user } = useAuth()

  // Fetch direct upload credentials
  const fetchDirectCreds = useCallback(async () => {
    try {
      const response = await api.get('/media/auth', {
        headers: { Authorization: `Bearer ${user?.token}` },
      })
      setDirectCreds(response.data)
    } catch (error) {
      setUploadError('Could not get upload credentials')
    }
  }, [user?.token])

  // Create the reel
  const createReel = useCallback(async () => {
    if (!selectedFile) {
      setUploadError('Please select a video file')
      return
    }

    setIsUploading(true)
    setUploadError(null)

    try {
      let reel

      if (uploadMethod === 'direct' && directCreds) {
        // Flow B: Direct client-to-ImageKit upload
        // Client uploads directly, server verifies and creates reel
        const formData = new FormData()
        formData.append('file', selectedFile)
        formData.append('fileId', directCreds.fileId) // Would come from client upload

        // Actually, for direct upload, the client uploads to ImageKit directly
        // and the server just creates the reel record with the verified fileId
        // For now, use server-mediated flow
        setUploadError('Direct upload not yet implemented - use server flow')
        return
      }

      // Flow A: Server-mediated multer upload
      const formData = new FormData()
      formData.append('video', selectedFile)
      formData.append('caption', caption)
      formData.append('duration', duration)

      const response = await api.post('/reels', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      reel = response.data

      // Invalidate reels query
      queryClient.invalidateQueries({ queryKey: ['reels'] })

      setIsOpen(false)
      return reel
    } catch (error) {
      setUploadError('Could not create reel. Please try again.')
      console.error(error)
    } finally {
      setIsUploading(false)
    }
  }, [selectedFile, caption, duration, uploadMethod, directCreds, queryClient, user?.token, setUploadError, setIsOpen])

  // Handle file selection
  const handleFileChange = useCallback((e) => {
    const file = e.target.files[0]
    if (file && file.type?.startsWith('video/')) {
      setSelectedFile(file)
      // Update duration display if possible
      const url = URL.createObjectURL(file)
      // Duration would be validated server-side, showing placeholder
      setDuration(30) // Default
      URL.revokeObjectURL(url)
    }
  }, [])

  // Upload method toggle handlers
  const handleServerMethod = () => setUploadMethod('server')
  const handleDirectMethod = () => {
    setUploadMethod('direct')
    fetchDirectCreds()
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md mx-4 max-h-[90vh] shadow-2xl overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-800">Create a Reel</h2>
          <button
            onClick={setIsOpen}
            aria-label="Close modal"
            className="absolute right-4 text-gray-400 hover:text-gray-600"
          >
            &times;
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Upload Method Selection */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                checked={uploadMethod === 'server'}
                name="upload-method"
                onChange={handleServerMethod}
                className="w-4 h-4 rounded border-gray-500 focus:ring-blue-500"
              />
              <span>Server-mediated upload (1 file at a time, up to 100 MB)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                checked={uploadMethod === 'direct'}
                name="upload-method"
                onChange={handleDirectMethod}
                className="w-4 h-4 rounded border-gray-500 focus:ring-blue-500"
              />
              <span>Direct to ImageKit (signed credentials)</span>
            </label>
          </div>

          {/* File Upload */}
          {uploadMethod === 'server' ? (
            <div>
              <label className="block text-sm text-gray-600 mb-1">
                Select MP4/MOV/WebM video
              </label>
              <input
                type="file"
                accept="video/mp4,video/mov,video/webm"
                onChange={handleFileChange}
                className="w-full py-2 px-3 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={true} // TODO: Enable when backend supports direct upload
                placeholder="No file selected"
              />
              {selectedFile && (
                <div className="mt-2 text-sm text-gray-500">
                  Selected: {selectedFile.name}
                </div>
              )}
            </div>
          ) : (
            <div>
              <p className="text-sm text-gray-500">
                Direct upload requires signed credentials from the server.
              </p>
              <button
                onClick={fetchDirectCreds}
                className="mt-2 text-blue-600 hover underline text-sm"
                disabled={isUploading}
              >
                Get Credentials
              </button>
              {directCreds && (
                <div className="mt-2 p-3 bg-blue-50 rounded text-sm text-blue-800">
                  <p>Direct upload flow:</p>
                  <p className="mt-1 small">Folder: {directCreds.folder}</p>
                  <p className="mt-1 small">MIME types: {directCreds.mimeTypes.join(', ')}</p>
                  <p className="mt-1 small">Max size: {(directCreds.maxSize / (1024 * 1024)).toFixed(1)} MB</p>
                  <p className="mt-1 small">Max duration: {directCreds.maxDuration}s</p>
                </div>
              )}
            </div>
          )}

          {/* Caption */}
          <div>
            <label className="block text-sm text-gray-600 mb-1">Caption</label>
            <textarea
              value={caption}
              onChange={e => setCaption(e.target.value)}
              rows={3}
              placeholder="What's happening?"
              className="w-full py-2 px-3 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={isUploading}
            ></textarea>
          </div>

          {/* Duration */}
          <div>
            <label className="block text-sm text-gray-600 mb-1">Duration (seconds)</label>
            <input
              type="number"
              value={duration}
              onChange={e => setDuration(Number(e.target.value) || 30)}
              min={3}
              max={90}
              step={1}
              className="w-full py-2 px-3 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={isUploading}
            />
            <p className="text-xs text-gray-500">Reels must be 3-90 seconds</p>
          </div>

          {/* Upload Button */}
          <div className="flex gap-3">
            <Button
              type="button"
              disabled={isUploading || !selectedFile || !caption.trim()}
              onClick={createReel}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
            >
              {isUploading ? 'Uploading…' : 'Create Reel'}
            </Button>
            <Button
              type="button"
              onClick={setIsOpen}
              disabled={isUploading}
              className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-2 px-4 rounded"
            >
              Cancel
            </Button>
          </div>

          {/* Error display */}
          {uploadError && (
            <p className="mt-2 text-sm text-red-600">{uploadError}</p>
          )}
        </div>
      </div>
    </div>
  )
}