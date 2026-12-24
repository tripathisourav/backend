import { useState, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';

// Theme hook - manage light/dark/system with localStorage persistence
// This is a standalone hook that can be used anywhere
function useTheme() {
    const [theme, setTheme] = useState('system');

    useEffect(() => {
        // Check localStorage first, then system preference
        const storedTheme = localStorage.getItem('specter-theme');
        const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

        if (storedTheme && storedTheme !== 'system') {
            setTheme(storedTheme);
        } else {
            setTheme(systemTheme);
        }

        // Listen for system changes
        const mql = window.matchMedia('(prefers-color-scheme: dark)');
        const handleChange = (e) => {
            if (storedTheme === 'system') {
                setTheme(e.matches ? 'dark' : 'light');
            }
        };
        mql.addEventListener('change', handleChange);

        return () => {
            mql.removeEventListener('change', handleChange);
        };
    }, [storedTheme]);

    // Apply theme to root element
    useEffect(() => {
        const root = document.documentElement;
        root.setAttribute('data-theme', theme);
        localStorage.setItem('specter-theme', theme);
    }, [theme]);

    return { theme, setTheme };
}

// AppShell - floating bottom dock with navigation
const AppShell = ({ children }) => {
    const { setTheme } = useTheme();
    const [unreadCount, setUnreadCount] = useState(0);
    const [showMenu, setShowMenu] = useState(false);
    const navigate = useNavigate();
    const { user } = useAuth();

    // Fetch unread count on mount
    useEffect(() => {
        const fetchUnreadCount = async () => {
            try {
                const response = await fetch('/api/notifications?onlyUnread=true', {
                    credentials: 'include',
                });
                if (response.ok) {
                    const data = await response.json();
                    setUnreadCount(data.unreadCount || 0);
                }
            } catch (error) {
                console.error('Error fetching unread count:', error);
            }
        };

        fetchUnreadCount();
    }, []);

    return (
        <div>
            {/* Theme toggle in header area */}
            <header className="app-header" style={{ background: 'var(--surface)', padding: 'var(--space-md) var(--space-lg)', borderBottom: '1px solid var(--border-style)' }}>
                <div className="max-width" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    {/* Logo/Mark area */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                            <line x1="3" y1="9" x2="21" y2="9"/>
                            <line x1="9" y1="21" x2="9" y2="9"/>
                        </svg>
                        <span style={{ fontFamily: "'Unbounded', sans-serif", fontSize: '1.2rem', fontWeight: 700 }}>,</span>
                    </div>

                    {/* Theme toggle button */}
                    <button
                        className="btn btn-secondary"
                        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                        aria-label="Toggle theme"
                    >
                        {theme === 'dark' ? ☀️ : 🌙}
                    </button>

                    {/* User menu */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                        {user ? (
                          <div
                            onClick={() => setShowMenu(true)}
                            style={{ cursor: 'pointer', color: 'var(--text)' }}
                          >
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M20 21v2a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2v-2"></path>
                              <circle cx="10" cy="7" r="4"></circle>
                              <line x1="9" y1="20" x2="15" y2="20"></line>
                              <line x1="12" y1="4" x2="12" y2="14"></line>
                            </svg>
                          </div>
                        ) : (
                          <button
                            onClick={() => navigate('/login')}
                            style={{ color: 'var(--text)' }}
                          >
                            Sign In
                          </button>
                        )}
                    </div>

                    {/* Settings/Logout dropdown menu */}
                    {user && showMenu && (
                      <div
                        style={{
                          position: 'absolute',
                          right: 0,
                          top: 'calc(100% + var(--space-sm))',
                          background: 'var(--surface)',
                          borderRadius: 'var(--radius-panels)',
                          padding: 'var(--space-md)',
                          minWidth: '160px',
                          boxShadow: 'var(--shadow-md)',
                          marginTop: 'var(--space-xs)',
                          zIndex: 100,
                        }}
                      >
                        <Button
                          variant="ghost"
                          style={{ width: '100%', textAlign: 'left', marginBottom: 'var(--space-sm)' }}
                          onClick={() => navigate('/settings')}
                        >
                          Settings
                        </Button>
                        <Button
                          variant="ghost"
                          style={{ width: '100%', textAlign: 'left' }}
                          onClick={() => navigate('/logout')}
                        >
                          Logout
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
            </header>

            {/* Main content area */}
            <main style={{ width: '100%', flexGrow: 1, padding: 'var(--space-lg)' }}>
                {children}
            </main>

            {/* Floating bottom dock */}
            <footer className="app-dock" style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center', padding: 'var(--space-sm) 0', background: 'var(--surface)', borderTop: '1px solid var(--border-style)', position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 1000 }}>
                <button className="btn btn-primary" style={{ padding: 'var(--space-sm) var(--space-lg)', fontSize: '0.875rem' }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polygon points="12 2 15 22 9 22 12 2"></polygon>
                        <polyline points="22 12 18 18 15 15"></polyline>
                        <polyline points="2 12 6 18 3 15"></polyline>
                    </svg>
                    Home
                </button>
                <button className="btn btn-secondary" style={{ padding: 'var(--space-sm) var(--space-lg)', fontSize: '0.875rem' }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10"></circle>
                        <polyline points="12 6 12 12 16 14"></polyline>
                    </svg>
                    Explore
                </button>
                <button className="btn btn-secondary" style={{ padding: 'var(--space-sm) var(--space-lg)', fontSize: '0.875rem' }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-1.99-1.24H5l-1 1.73a2 2 0 0 0-.99 3.19l7 4a2 2 0 0 0 1.99 1.24h.01M10 14l2-2l2 2l2-2l2 2"></path>
                    </svg>
                    Notifications
                </button>
                <button className="btn btn-secondary" style={{ padding: 'var(--space-sm) var(--space-lg)', fontSize: '0.875rem' }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2z"></path>
                        <polyline points="17 3 7 12 17 21"></polyline>
                    </svg>
                    Messages
                </button>
                <button className="btn btn-secondary" style={{ padding: 'var(--space-sm) var(--space-lg)', fontSize: '0.875rem', position: 'relative' }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10"></circle>
                        <path d="M8 14s1.5 2 4 2 4-2 4-2"></path>
                        <line x1="9" y1="9" x2="9" y2="13"></line>
                        <line x1="15" y1="9" x2="15" y2="13"></line>
                    </svg>
                    <span className="notification-badge" style={{ position: 'absolute', top: '2px', right: '2px', minWidth: '14px', height: '14px', background: 'var(--violet)', color: 'var(--void)', fontSize: '0.5rem', fontWeight: 600, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {unreadCount || 0}
                    </span>
                </button>
            </footer>
        </div>
    );
};

export default AppShell;