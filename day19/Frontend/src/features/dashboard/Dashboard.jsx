import { Link } from 'react-router'
import { useAuth } from '../auth/hooks/useAuth.js'

const shortcuts = [
  { title: 'Your feed', description: 'Catch up on posts from your circle.', to: '/feed', label: 'Open feed' },
  { title: 'Explore', description: 'Find people and ideas worth following.', to: '/search', label: 'Explore' },
  { title: 'Stories', description: 'Share a moment that disappears in 24 hours.', to: '/stories', label: 'View stories' },
  { title: 'Messages', description: 'Continue your private conversations.', to: '/messages', label: 'Open messages' },
]

export default function Dashboard() {
  const { user } = useAuth()

  return (
    <section className="dashboard-page">
      <div className="dashboard-hero">
        <p className="eyebrow">YOUR SPACE, YOUR SIGNAL</p>
        <h1>Welcome back, {user?.username || 'there'}.</h1>
        <p>Pick up where your circle is talking, or discover something new.</p>
        <Link className="primary-button" to="/feed">Go to your feed</Link>
      </div>
      <div className="dashboard-grid">
        {shortcuts.map((shortcut) => (
          <article className="dashboard-card" key={shortcut.to}>
            <h2>{shortcut.title}</h2>
            <p>{shortcut.description}</p>
            <Link to={shortcut.to}>{shortcut.label} <span aria-hidden="true">→</span></Link>
          </article>
        ))}
      </div>
    </section>
  )
}
