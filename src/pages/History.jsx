import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Clock3, Trash2 } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import { useAppData } from '../context/AppData.jsx'
import { dayKey, formatDayLabel, formatMinutes, formatTime } from '../lib/dates.js'
import { getInstrument } from '../lib/instruments.js'

export default function History() {
  const { sessions, removeSession } = useAppData()
  const [filter, setFilter] = useState('All')
  const [confirmId, setConfirmId] = useState(null)
  const [error, setError] = useState(null)

  const instruments = ['All', ...new Set(sessions.map((session) => session.instrument))]
  const filtered =
    filter === 'All' ? sessions : sessions.filter((session) => session.instrument === filter)
  const totalMinutes = filtered.reduce((sum, session) => sum + session.minutes, 0)

  const groups = useMemo(() => {
    const map = new Map()
    for (const session of filtered) {
      const key = dayKey(session.createdAt)
      if (!map.has(key)) map.set(key, [])
      map.get(key).push(session)
    }
    return [...map.entries()]
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([key, items]) => ({
        key,
        label: formatDayLabel(items[0].createdAt),
        minutes: items.reduce((sum, session) => sum + session.minutes, 0),
        items,
      }))
  }, [filtered])

  const handleDelete = async (id) => {
    try {
      await removeSession(id)
      setConfirmId(null)
      setError(null)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="page">
      <PageHeader
        eyebrow="Practice log"
        title="History"
        subtitle="Every session you have logged, grouped by day."
        actions={
          <Link className="btn btn--primary" to="/practice">
            <Clock3 size={16} /> Log a session
          </Link>
        }
      />

      <section className="card history-summary">
        <div>
          <span>Sessions</span>
          <strong>{filtered.length}</strong>
        </div>
        <div>
          <span>Time practiced</span>
          <strong>{formatMinutes(totalMinutes)}</strong>
        </div>
        <div>
          <span>Instruments</span>
          <strong>{new Set(sessions.map((session) => session.instrument)).size}</strong>
        </div>
      </section>

      <div className="chips" role="group" aria-label="Filter sessions by instrument">
        {instruments.map((item) => (
          <button
            key={item}
            className={`chip ${filter === item ? 'chip--active' : ''}`}
            onClick={() => setFilter(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {error && <div className="notice notice--error">{error}</div>}

      {groups.length === 0 ? (
        <div className="card empty-state">
          <h2>{sessions.length ? `No ${filter.toLowerCase()} sessions yet` : 'No sessions yet'}</h2>
          <p>
            {sessions.length
              ? 'Try another instrument filter.'
              : 'Start the timer in the practice room and your first session will appear here.'}
          </p>
          {!sessions.length && (
            <Link className="btn btn--primary" to="/practice">
              Start practicing
            </Link>
          )}
        </div>
      ) : (
        groups.map((group) => (
          <section className="history-group" key={group.key}>
            <div className="history-group__head">
              <h2>{group.label}</h2>
              <span>{formatMinutes(group.minutes)}</span>
            </div>

            <ul className="history-list">
              {group.items.map((session) => {
                const instrument = getInstrument(session.instrument)
                const Icon = instrument.icon
                return (
                  <li className="history-row" key={session.id}>
                    <span className={`icon-tile tone-${instrument.tone}`}>
                      <Icon size={18} />
                    </span>
                    <div className="history-row__main">
                      <strong>{session.focus}</strong>
                      <span>
                        {session.instrument} · {formatTime(session.createdAt)}
                      </span>
                    </div>
                    <span className="history-row__minutes">{session.minutes} min</span>

                    {confirmId === session.id ? (
                      <div className="history-row__confirm">
                        <span>Delete?</span>
                        <button
                          className="btn btn--danger btn--sm"
                          onClick={() => handleDelete(session.id)}
                        >
                          Delete
                        </button>
                        <button className="btn btn--soft btn--sm" onClick={() => setConfirmId(null)}>
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        className="icon-btn"
                        onClick={() => setConfirmId(session.id)}
                        aria-label={`Delete ${session.focus}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </li>
                )
              })}
            </ul>
          </section>
        ))
      )}
    </div>
  )
}
