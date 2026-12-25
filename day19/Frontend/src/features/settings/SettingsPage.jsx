import { Link } from 'react-router'
import { useTheme } from '../shared/useTheme.js'

export default function SettingsPage() {
  const { preference, setPreference } = useTheme()

  return (
    <section className="feature-page">
      <header className="page-heading"><p className="eyebrow">MAKE IT YOURS</p><h1>Settings</h1></header>
      <section className="settings-card" aria-labelledby="appearance-heading">
        <h2 id="appearance-heading">Appearance</h2>
        <p>Choose a theme, or follow your device setting.</p>
        <label htmlFor="theme-preference">Color theme</label>
        <select id="theme-preference" value={preference} onChange={(event) => setPreference(event.target.value)}>
          <option value="system">System</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </section>
      <section className="settings-card">
        <h2>Safety</h2>
        <p>Manage words you want to filter from your experience.</p>
        <Link className="secondary-button" to="/settings/hidden-words">Manage hidden words</Link>
        <Link className="secondary-button" to="/settings/close-friends">Manage close friends</Link>
      </section>
    </section>
  )
}
