import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';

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
            </footer>
        </div>
    );
};

export default AppShell;