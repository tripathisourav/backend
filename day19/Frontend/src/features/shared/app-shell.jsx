import { createElement, useState } from 'react'
import { NavLink, useNavigate } from 'react-router'
import { Bell, Bookmark, Compass, Film, Home, LogOut, Mail, Menu, Moon, Plus, Settings, Sun, UserRound, Users, X } from 'lucide-react'
import { useAuth } from '../auth/hooks/useAuth.js'
import { useTheme } from './useTheme.js'
import { useNotifications } from '../notifications/useNotifications.js'

const navigation = [
  { label: 'Home', to: '/', icon: Home },
  { label: 'Explore', to: '/search', icon: Compass },
  { label: 'Reels', to: '/reels', icon: Film },
  { label: 'Stories', to: '/stories', icon: Users },
  { label: 'Create', to: '/create', icon: Plus },
  { label: 'Messages', to: '/messages', icon: Mail },
  { label: 'Alerts', to: '/notifications', icon: Bell },
  { label: 'Saved', to: '/collections', icon: Bookmark },
]

export default function AppShell({ children }) {
  const { user, signOut, loading } = useAuth()
  const { theme, setPreference } = useTheme()
  const { unreadCount } = useNotifications()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [menuError, setMenuError] = useState('')

  const handleSignOut = async () => {
    try {
      await signOut()
      navigate('/login', { replace: true })
    } catch (error) {
      setMenuError(error.response?.data?.error?.message || 'Unable to sign out. Please try again.')
    }
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <NavLink className="brand" to="/" aria-label="Specter home">
          <span className="brand-mark" aria-hidden="true">S</span>
          <span>SPECTER</span>
        </NavLink>
        <div className="header-actions">
          <span className="header-username">@{user?.username}</span>
          <button
            className="icon-button"
            type="button"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            onClick={() => setPreference(theme === 'dark' ? 'light' : 'dark')}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button
            className="icon-button menu-trigger"
            type="button"
            aria-label={menuOpen ? 'Close account menu' : 'Open account menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          {menuOpen && (
            <div className="account-menu">
              <NavLink to="/settings" onClick={() => setMenuOpen(false)}><Settings size={16} /> Settings</NavLink>
              <button type="button" onClick={handleSignOut} disabled={loading}><LogOut size={16} /> Sign out</button>
              {menuError && <p className="form-error" role="alert">{menuError}</p>}
            </div>
          )}
        </div>
      </header>

      <main className="app-main">{children}</main>

      <nav className="app-dock" aria-label="Main navigation">
        {navigation.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) => `dock-link${isActive ? ' is-active' : ''}`}
            aria-label={item.label}
          >
            {createElement(item.icon, { size: 20, 'aria-hidden': true })}
            <span>{item.label}</span>
            {item.to === '/notifications' && unreadCount > 0 && <span className="dock-badge">{unreadCount}</span>}
          </NavLink>
        ))}
        <NavLink className="dock-link" to="/settings" aria-label="Account settings">
          <UserRound size={20} aria-hidden="true" />
          <span>Account</span>
        </NavLink>
      </nav>
    </div>
  )
}
