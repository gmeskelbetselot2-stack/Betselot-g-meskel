import { Link, NavLink } from 'react-router-dom'
import { BookOpen, Flame, History as HistoryIcon, LayoutDashboard, Timer } from 'lucide-react'
import { useAppData } from '../context/AppData.jsx'
import { formatMinutes, weekMinutes } from '../lib/dates.js'

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/practice', label: 'Practice', icon: Timer },
  { to: '/lessons', label: 'Lessons', icon: BookOpen },
  { to: '/history', label: 'History', icon: HistoryIcon },
]

function Brand({ compact = false }) {
  return (
    <Link to="/" className={`brand ${compact ? 'brand--top' : ''}`}>
      <span className="brand__mark">MI</span>
      <span className="brand__text">
        <strong>MI Studio</strong>
        <small>Practice room</small>
      </span>
    </Link>
  )
}

export default function Layout({ children }) {
  const { sessions, settings } = useAppData()
  const weekly = weekMinutes(sessions)
  const goal = settings.weeklyGoalMinutes || 180
  const percent = Math.min(100, Math.round((weekly / goal) * 100))

  return (
    <div className="shell">
      <aside className="sidebar">
        <Brand />

        <nav className="nav" aria-label="Main">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `nav__link ${isActive ? 'is-active' : ''}`}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar__goal">
          <div className="sidebar__goal-head">
            <span>This week</span>
            <Flame size={14} />
          </div>
          <p className="sidebar__goal-value">
            {formatMinutes(weekly)} <small>/ {formatMinutes(goal)}</small>
          </p>
          <div className="progress progress--dark">
            <span style={{ width: `${percent}%` }} />
          </div>
          <p className="sidebar__goal-note">{percent}% of your weekly goal</p>
        </div>

        <p className="sidebar__foot">Train a little every day.</p>
      </aside>

      <header className="topbar">
        <Brand compact />
        <span className="topbar__goal">{formatMinutes(weekly)} this week</span>
      </header>

      <main className="main">
        <div className="main__inner">{children}</div>
      </main>

      <nav className="mobile-nav" aria-label="Main">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? 'is-active' : '')}>
            <Icon size={19} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
