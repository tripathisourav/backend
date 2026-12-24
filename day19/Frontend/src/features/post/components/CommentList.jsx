import { Comment } from './Comment.jsx'
import { useComment } from '../hook/useComment.js'
import { useAuth } from '../hooks/useAuth.js'
import { useRef, useState } from 'react'

// CommentList - renders a list of comments with reply support (one level deep)
// Handles pinned comments appearing first, replies indented below parent

const CommentList = ({ postId }) => {
  const { user } = useAuth()
  const { comments: postComments, nextCursor, handleAddComment, handleLikeComment, handlePinComment, handleDeleteComment, mentions, tags } = useComment(postId)

  // Separate top-level comments (no parent) from replies
  const topLevelComments = postComments.filter((c) => !c.parent)
  const replies = postComments.filter((c) => c.parent)

  // Sort: pinned first, then by creation date (newest first)
  const sortedTopLevel = topLevelComments.sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1
    if (!a.isPinned && b.isPinned) return 1
    return new Date(b.createdAt) - new Date(a.createdAt)
  })

  // Sort replies by creation date (newest first)
  const sortedReplies = replies.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

  // Get displayed mentions and tags (from existing comments, excluding current input)
  const displayedMentions = mentions.filter((m) => m !== '@')
  const displayedTags = tags.filter((t) => t !== '#')

  // Autocomplete state
  const [mentionIndex, setMentionIndex] = useState(-1)
  const [showDropdown, setShowDropdown] = useState(false)
  const textareaRef = useRef(null)

  // Handle mention/tag selection
  const handleSelectSuggestion = (selectedText, isTag) => {
    if (!textareaRef.current) return
    const value = textareaRef.current.value
    // Remove the current @ or # and replace with the selected suggestion
    const newValue = value.replace(/[@#]\w*$/, '') + (isTag ? '#' : '') + selectedText + ' '
    textareaRef.current.value = newValue
    setMentions([])
    setTags([])
    setMentionIndex(-1)
    setShowDropdown(false)
    // Focus back on textarea
    textareaRef.current.focus()
  }

  return (
    <div style={{ maxHeight: '400px', overflowY: 'auto', marginTop: 'var(--space-md)' }}>
      {/* Top-level comments */}
      {sortedTopLevel.length > 0 && (
        <div style={{ marginBottom: 'var(--space-md)' }}>
          <p style={{ fontSize: '0.75rem', color: 'var(--text)', opacity: 0.6, marginBottom: 'var(--space-xs)' }}>
            Comments
          </p>
          {sortedTopLevel.map((comment) => (
            <Comment key={comment._id} comment={comment} />
          ))}
        </div>
      )

      {/* Replies (one level deep) */}
      {sortedReplies.length > 0 && (
        <div style={{ marginTop: 'var(--space-md)' }}>
          <p style={{ fontSize: '0.75rem', color: 'var(--text)', opacity: 0.6, marginBottom: 'var(--space-xs)' }}>
            Replies
          </p>
          {sortedReplies.map((comment) => (
            <Comment key={comment._id} comment={comment} />
          ))}
        </div>
      )

      {/* Add new comment form (only for top-level, not when replying) */}
      {user && (
        <div style={{ marginTop: 'var(--space-md)', paddingTop: 'var(--space-md)', borderTop: '1px solid var(--border-style)' }}>
          <textarea
            ref={textareaRef}
            placeholder="Add a comment..."
            rows={1}
            style={{
              width: '100%',
              padding: 'var(--space-sm) var(--space-md)',
              fontSize: '0.875rem',
              border: '2px solid var(--border-style)',
              borderRadius: 'var(--radius-controls)',
              background: 'var(--surface-variant)',
              color: 'var(--text)',
              marginBottom: 'var(--space-sm)',
              resize: 'vertical',
              minHeight: 36,
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                const content = e.target.value.trim()
                if (content) {
                  handleAddComment(content)
                  e.target.value = ''
                }
              }
              // Autocomplete handling
              if (e.key === '@' || e.key === '#') {
                e.preventDefault()
                setShowDropdown(true)
              }
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                setMentionIndex(prev => Math.min(prev + 1, displayedMentions.length + displayedTags.length - 1))
              }
              if (e.key === 'ArrowUp') {
                e.preventDefault()
                setMentionIndex(prev => Math.max(prev - 1, -1))
              }
              if (e.key === 'Enter' && mentionIndex >= 0) {
                e.preventDefault()
                const allSuggestions = [...displayedMentions, ...displayedTags]
                const selected = allSuggestions[mentionIndex]
                const isTag = mentionIndex >= displayedMentions.length
                handleSelectSuggestion(selected, isTag)
              }
            }}
            onInput={(e) => {
              const value = e.target.value
              // Extract current partial mention/tag being typed
              const lastWordMatch = value.match(/([@#]\w*)$/)
              if (lastWordMatch) {
                const partial = lastWordMatch[1]
                const allSuggestions = [...displayedMentions, ...displayedTags]
                const filteredMentions = allSuggestions.filter(s => s.toLowerCase().startsWith(partial.toLowerCase().replace(/^[#@]/, '')))
                const filteredTags = displayedTags.filter(t => t.toLowerCase().startsWith(partial.toLowerCase().replace(/^[#@]/, '')))
                setMentions(filteredMentions)
                setTags(filteredTags)
                setMentionIndex(-1)
                setShowDropdown(true)
              } else {
                setMentions([])
                setTags([])
                setMentionIndex(-1)
                setShowDropdown(false)
              }
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: '100%',
              left: 0,
              right: 0,
              marginTop: 'var(--space-xs)',
              background: 'var(--surface)',
              border: '2px solid var(--border-style)',
              borderRadius: 'var(--radius-controls)',
              maxHeight: '200px',
              overflowY: 'auto',
              zIndex: 10,
              display: showDropdown ? 'block' : 'none',
            }}
          >
            {/* Mentions section header */}
            {displayedMentions.length > 0 && (
              <div style={{ padding: 'var(--space-xs) var(--space-sm)', fontSize: '0.75rem', color: 'var(--text)', borderBottom: '1px solid var(--border-style)' }}>
                <span style={{ color: 'var(--violet)', marginRight: 'var(--space-sm' }}>Mentions</span>
              </div>
            )}
            {/* Tags section header */}
            {displayedTags.length > 0 && (
              <div style={{ padding: 'var(--space-xs) var(--space-sm)', fontSize: '0.75rem', color: 'var(--text)', borderBottom: '1px solid var(--border-style)' }}>
                <span style={{ color: 'var(--ecto)', marginRight: 'var(--space-sm' }}>Tags</span>
              </div>
            )}
            {/* Suggestion list */}
            <div style={{ maxHeight: '160px', overflowY: 'auto' }}>
              {displayedMentions.map((mention, i) => (
                <div
                  key={mention}
                  style={{
                    padding: 'var(--space-xs) var(--space-sm)',
                    cursor: 'pointer',
                    color: mentionIndex === i ? 'var(--violet)' : 'var(--text)',
                    background: mentionIndex === i ? 'rgba(123, 92, 255, 0.1)' : 'transparent',
                  }}
                  onClick={() => handleSelectSuggestion(mention, false)}
                >
                  @{mention}
                </div>
              ))}
              {displayedTags.map((tag, i) => (
                <div
                  key={tag}
                  style={{
                    padding: 'var(--space-xs) var(--space-sm)',
                    cursor: 'pointer',
                    color: mentionIndex === displayedMentions.length + i ? 'var(--ecto)' : 'var(--text)',
                    background: mentionIndex === displayedMentions.length + i ? 'rgba(14, 159, 133, 0.1)' : 'transparent',
                  }}
                  onClick={() => handleSelectSuggestion(tag, true)}
                >
                  #${tag}
                </div>
              ))}
            </div>
          </div>
          <button
            style={{
              padding: 'var(--space-sm) var(--space-md)',
              fontSize: '0.875rem',
              background: 'var(--violet)',
              color: 'white',
              border: 'none',
              borderRadius: 'var(--radius-controls)',
              cursor: 'pointer',
              float: 'right',
            }}
            onClick={() => {
              const content = textareaRef.current?.value.trim()
              if (content) {
                handleAddComment(content)
              }
            }}
          >
            Post
          </button>
        </div>
      )}
    </div>
  )
}

export default CommentList