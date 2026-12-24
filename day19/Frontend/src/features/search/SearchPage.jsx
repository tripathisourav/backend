import React, { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '../../hooks/useAuth'
import { useNavigate } from 'react-router-dom'
import { closeToast, showToast } from '../../utils/toasts'

/**
 * SearchPage - Radar/Explore page with search functionality
 *
 * Features:
 * - Debounced search input
 * - Search users, posts, tags
 * - Trending tags sidebar
 * - Recent searches history
 * - Mixed grid layout for results
 * - Spectral glass design system
 */

const SearchPage = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [searchType, setSearchType] = useState('all') // all, users, posts, tags, collections
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [results, setResults] = useState({ users: [], posts: [], tags: [] })
  const [isSearching, setIsSearching] = useState(false)
  const [hasError, setHasError] = useState(false)
  const [recentSearches, setRecentSearches] = useState([])

  // Debounce the search query (300ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery)
    }, 300)

    return () => clearTimeout(timer)
  }, [searchQuery])

  // Fetch search results when debounced query changes
  const { data, isLoading, error } = useQuery(
    ['search-results', debouncedQuery, searchType, user?.id],
    async () => {
      if (!debouncedQuery || !user) return { users: [], posts: [], tags: [] }

      setIsSearching(true)
      setHasError(false)

      const response = await fetch(`/api/search?query=${encodeURIComponent(
        debouncedQuery
      )}&type=${searchType}`, {
        credentials: 'include',
      })

      if (!response.ok) {
        setHasError(true)
        setIsSearching(false)
        throw new Error('Search failed')
      }

      return response.json()
    },
    {
      enabled: !!debouncedQuery && !!user,
      staleTime: 30000,
    }
  )

  // Update results from useQuery
  useEffect(() => {
    if (data) {
      setResults(data)
    }
    setIsSearching(false)
  }, [data])

  // Add search to recent searches
  const handleSearch = () => {
    if (!searchQuery.trim()) return

    // Add to recent searches
    setRecentSearches(prev => {
      const exists = prev.some(s => s.toLowerCase() === searchQuery.toLowerCase())
      if (exists) return prev
      const newList = [searchQuery, ...prev].slice(0, 10) // Keep last 10
      return newList
    })

    // Clear input after a moment
    setTimeout(() => setSearchQuery(''), 500)
  }

  // Clear recent searches
  const handleClearRecent = () => {
    setRecentSearches([])
  }

  if (!user) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <h2>Welcome to Specter</h2>
        <p>Search will appear here when you log in</p>
      </div>
    )
  }

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: 'var(--surface)',
      color: 'var(--text)',
    }}>
      {/* Search Header */}
      <header style={{
        padding: 'var(--space-lg)',
        borderBottom: '1px solid var(--border-style)',
        background: 'var(--void)',
      }}>
        <div style={{
          maxWidth: '800px',
          margin: '0 auto',
        }}>
          <h1 style={{
            fontFamily: '"Unbounded", sans-serif',
            fontSize: '1.75rem',
            fontWeight: 600,
            color: 'var(--text)',
            marginBottom: 'var(--space-sm)',
          }}>
            Explore Specter
          </h1>
          <p style={{
            fontSize: '0.875rem',
            color: 'var(--text)',
            opacity: 0.6,
          }}>
            Discover people, posts, and tags
          </p>

          {/* Search Form */}
          <form
            style={{
              marginTop: 'var(--space-md)',
              maxWidth: '600px',
              padding: 'var(--space-md)',
              background: 'var(--surface)',
              borderRadius: 'var(--radius-panels)',
              border: '1px solid var(--border-style)',
            }}
            onSubmit={e => {
              e.preventDefault()
              handleSearch()
            }}
          >
            <div style={{
              display: 'flex',
              gap: 'var(--space-sm)',
            }}>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleSearch()
                  }
                }}
                placeholder="Search people, posts, tags..."
                style={{
                  flex: 1,
                  padding: 'var(--space-sm) var(--space-md)',
                  fontSize: '1rem',
                  background: 'var(--void)',
                  border: '1px solid var(--border-style)',
                  borderRadius: 'var(--radius-controls)',
                  color: 'var(--text)',
                  outline: 'none',
                  '&:focus': {
                    borderColor: 'var(--violet)',
                  },
                }}
                disabled={isSearching}
                aria-label="Search Specter"
                autoFocus
              />
              <button
                type="submit"
                disabled={isSearching || !searchQuery.trim()}
                style={{
                  padding: 'var(--space-sm) var(--space-md)',
                  fontSize: '1rem',
                  background: 'var(--violet)',
                  color: 'white',
                  border: 'none',
                  borderRadius: 'var(--radius-controls)',
                  cursor: isSearching ? 'not-allowed' : 'pointer',
                  '&:hover': {
                    backgroundColor: '#6543e7',
                  },
                  transition: 'background-color 0.2s',
                }}
                aria-label="Search"
              >
                {isSearching ? 'Searching…' : 'Search'}
              </button>
            </div>
          </form>
        </div>
      </header>

      {/* Main Content */}
      <main style={{
        padding: 'var(--space-lg)',
      }}>
        {isLoading && (
          <div style={{ textAlign: 'center', padding: 'var(--space-xl)' }}>
            <p>Searching...</p>
          </div>
        )}

        {hasError && (
          <div style={{
            padding: 'var(--space-md)',
            background: 'rgba(255, 93, 143, 0.1)',
            border: '1px solid var(--pulse)',
            borderRadius: 'var(--radius-panels)',
            marginBottom: 'var(--space-md)',
          }}>
            <p style={{ color: 'var(--pulse)' }}>Search failed. Please try again.</p>
          </div>
        )}

        {/* Results Section */}
        {searchQuery.trim().length > 0 && !isLoading && (
          <div style={{ marginBottom: 'var(--space-lg)' }}>
            <h2 style={{
              fontFamily: '"Manrope", sans-serif',
              fontSize: '0.875rem',
              fontWeight: 500,
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              color: 'var(--violet)',
              marginBottom: 'var(--space-md)',
            }}>
              Results for "{searchQuery}"
            </h2>
          </div>
        )}

        {/* Trending Tags Sidebar */}
        <div style={{
          maxWidth: '300px',
          marginBottom: 'var(--space-lg)',
        }}>
          <h3 style={{
            fontFamily: '"Manrope", sans-serif',
            fontSize: '0.875rem',
            fontWeight: 500,
            color: 'var(--violet)',
            marginBottom: 'var(--space-sm)',
          }}>
            Trending Tags
          </h3>
          <div style={{ display: 'grid', gap: 'var(--space-xs)' }}>
            {results.tags?.length > 0 ? (
              results.tags.slice(0, 10).map((tag, i) => (
                <a
                  key={tag.tag}
                  href={`/search/tags/${tag.tag}`}
                  style={{
                    padding: 'var(--space-xs) var(--space-sm)',
                    fontSize: '0.75rem',
                    background: 'rgba(123, 92, 255, 0.1)',
                    color: 'var(--violet)',
                    border: '1px solid var(--violet)',
                    borderRadius: 'var(--radius-controls)',
                    textDecoration: 'none',
                    display: 'block',
                  }}
                >
                  #{tag.tag} <span style={{ color: 'var(--text)', opacity: 0.6, fontSize: '0.625rem', marginLeft: '4px' }>({tag.count})</span>
                </a>
              ))
            ) : (
              <p style={{
                padding: 'var(--space-sm) var(--space-md)',
                background: 'var(--void)',
                borderRadius: 'var(--radius-controls)',
                color: 'var(--text)',
                fontSize: '0.875rem',
                textAlign: 'center',
              }}>
                No trending tags yet
              </p>
            )}
          </div>
        </div>

        {/* Recent Searches */}
        {recentSearches.length > 0 && (
          <div style={{ marginBottom: 'var(--space-lg)' }}>
            <h3 style={{
              fontFamily: '"Manrope", sans-serif',
              fontSize: '0.875rem',
              fontWeight: 500,
              color: 'var(--violet)',
              marginBottom: 'var(--space-sm)',
            }}>
              Recent Searches
            </h3>
            <div style={{ display: 'grid', gap: 'var(--space-xs)' }}>
              {recentSearches.slice(0, 5).map((query, i) => (
                <a
                  key={i}
                  href={`/search?q=${encodeURIComponent(query)}`}
                  style={{
                    padding: 'var(--space-xs) var(--space-sm)',
                    fontSize: '0.75rem',
                    background: 'var(--surface)',
                    color: 'var(--violet)',
                    border: '1px solid var(--violet)',
                    borderRadius: 'var(--radius-controls)',
                    textDecoration: 'none',
                    display: 'block',
                  }}
                >
                  {query}
                </a>
              ))}
              {recentSearches.length > 5 && (
                <a
                  href="javascript:void(0)"
                  onClick={handleClearRecent}
                  style={{
                    padding: 'var(--space-xs) var(--space-sm)',
                    fontSize: '0.75rem',
                    background: 'var(--void)',
                    color: 'var(--pulse)',
                    border: '1px solid var(--pulse)',
                    borderRadius: 'var(--radius-controls)',
                    textDecoration: 'none',
                    display: 'block',
                    marginTop: 'var(--space-xs)',
                  }}
                >
                  Clear all ({recentSearches.length})
                </a>
              )}
            </div>
          </div>
        )}

        {/* Search Results Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: 'var(--space-md)',
          width: '100%',
        }}>
          {/* Users Results */}
          {results.users && results.users.length > 0 && (
            <div key="users" style={{
              background: 'var(--surface)',
              borderRadius: 'var(--radius-panels)',
              padding: 'var(--space-md)',
              border: '1px solid var(--border-style)',
            }}>
              <h3 style={{
                fontSize: '0.75rem',
                color: 'var(--text)',
                opacity: 0.5,
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                marginBottom: 'var(--space-sm)',
              }}>
                People
              </h3>
              {results.users.slice(0, 6).map((user, i) => (
                <div
                  key={user._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    marginBottom: 'var(--space-xs)',
                    padding: 'var(--space-xs) 0',
                    borderBottom: '1px solid var(--border-style)',
                  }}
                >
                  <img
                    src={user.profileImage}
                    alt={user.username}
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: 'var(--radius-media)',
                      objectFit: 'cover',
                      marginRight: 'var(--space-sm)',
                    }}
                  />
                  <span style={{ color: 'var(--text)', fontSize: '0.875rem' }}>{user.username}</span>
                </div>
              ))}
              <a
                href={`/u/${results.users?.[0]?._id}`}
                style={{
                  padding: 'var(--space-sm) var(--space-md)',
                  fontSize: '0.875rem',
                  background: 'var(--violet)',
                  color: 'white',
                  border: 'none',
                  borderRadius: 'var(--radius-controls)',
                  textAlign: 'center',
                  cursor: 'pointer',
                  marginTop: 'var(--space-xs)',
                  display: 'block',
                }}
              >
                View All People
              </a>
            </div>
          )}

          {/* Posts Results */}
          {results.posts && results.posts.length > 0 && (
            <div key="posts" style={{
              background: 'var(--surface)',
              borderRadius: 'var(--radius-panels)',
              padding: 'var(--space-md)',
              border: '1px solid var(--border-style)',
            }}>
              <h3 style={{
                fontSize: '0.75rem',
                color: 'var(--text)',
                opacity: 0.5,
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                marginBottom: 'var(--space-sm)',
              }}>
                Posts
              </h3>
              {results.posts.slice(0, 6).map((post, i) => (
                <div
                  key={post._id}
                  style={{
                    marginBottom: 'var(--space-md)',
                    paddingBottom: 'var(--space-md)',
                    borderBottom: '1px solid var(--border-style)',
                  }}
                >
                  <img
                    src={post.mediaUrl}
                    alt={post.caption || 'Post'}
                    style={{
                      width: '100%',
                      height: '180px',
                      objectFit: 'cover',
                      borderRadius: 'var(--radius-media)',
                      marginBottom: 'var(--space-sm)',
                    }}
                  />
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'start',
                  }}>
                    <div style={{ color: 'var(--text)', fontSize: '0.75rem', opacity: 0.8 }}>
                      {post.caption || 'No caption'}
                    </div>
                    <span style={{ color: 'var(--violet)', fontSize: '0.75rem' }}>#{post._id.toString().slice(-6)}</span>
                  </div>
                </div>
              ))}
              {results.posts.length > 6 && (
                <div style={{
                  padding: 'var(--space-sm) 0',
                  borderTop: '1px solid var(--border-style)',
                  marginTop: 'var(--space-sm)',
                }}>
                  <a
                    href={`/search?q=${encodeURIComponent(searchQuery)}`}
                    style={{
                      fontSize: '0.75rem',
                      color: 'var(--violet)',
                      textDecoration: 'none',
                      textAlign: 'center',
                      display: 'block',
                    }}
                  >
                    View All Posts (${results.posts.length})
                  </a>
                </div>
              )}
            </div>
          )}

          {/* Tags Results */}
          {results.tags && results.tags.length > 0 && (
            <div key="tags" style={{
              background: 'var(--surface)',
              borderRadius: 'var(--radius-panels)',
              padding: 'var(--space-md)',
              border: '1px solid var(--border-style)',
            }}>
              <h3 style={{
                fontSize: '0.75rem',
                color: 'var(--text)',
                opacity: 0.5,
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                marginBottom: 'var(--space-sm)',
              }}>
                Tags
              </h3>
              {results.tags.slice(0, 10).map((tag, i) => (
                <div
                  key={tag}
                  style={{
                    marginBottom: 'var(--space-xs)',
                    padding: 'var(--space-xs) 0',
                    borderBottom: '1px solid var(--border-style)',
                  }}
                >
                  <span style={{ color: 'var(--violet)', fontSize: '0.875rem', marginRight: 'var(--space-sm)' }}>#{tag}</span>
                  <span style={{ color: 'var(--text)', fontSize: '0.75rem', opacity: 0.6 }}>
                    {results.tagsCount?.[tag] || 0} posts
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Collections Results (if type includes collections) */}
          {(searchType === 'all' || searchType === 'collections') && (
            <div key="collections" style={{
              background: 'var(--surface)',
              borderRadius: 'var(--radius-panels)',
              padding: 'var(--space-md)',
              border: '1px solid var(--border-style)',
            }}>
              <h3 style={{
                fontSize: '0.75rem',
                color: 'var(--text)',
                opacity: 0.5,
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                marginBottom: 'var(--space-sm)',
              }}>
                Collections
              </h3>
              <p style={{ color: 'var(--text)', opacity: 0.6, fontSize: '0.875rem' }}>
                Collections search coming soon
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default SearchPage