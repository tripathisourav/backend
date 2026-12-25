import { useEffect, useMemo, useState } from 'react'
import { ThemeContext } from './theme.context.js'

function getSystemTheme() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function ThemeProvider({ children }) {
  const [preference, setPreference] = useState(() => localStorage.getItem('specter-theme') || 'system')
  const [systemTheme, setSystemTheme] = useState(getSystemTheme)
  const theme = preference === 'system' ? systemTheme : preference

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (event) => setSystemTheme(event.matches ? 'dark' : 'light')
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    localStorage.setItem('specter-theme', preference)
    document.documentElement.dataset.theme = theme
  }, [preference, theme])

  const value = useMemo(() => ({ preference, setPreference, theme }), [preference, theme])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

