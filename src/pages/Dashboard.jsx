import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, CheckCircle2, Clock3, Flame, Music4, Play } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import WeeklyChart from '../components/WeeklyChart.jsx'
import { useAppData } from '../context/AppData.jsx'
import { LESSONS } from '../data/lessons.js'
import {
  computeStreak,
  formatDayLabel,
  formatMinutes,
  lastDays,
  startOfWeek,
} from '../lib/dates.js'
import { getInstrument } from '../lib/instruments.js'

export default function Dashboard() {
  const { sessions, lessonProgress, settings } = useAppData()

  const weekly = sessions
    .filter((session) => new Date(session.createdAt) >= startOfWeek())
    .reduce((sum, session) => sum + session.minutes, 0)
  const streak = computeStreak(sessions)
  const totalMinutes = sessions.reduce((sum, session) => sum + session.minutes, 0)
  const completed = LESSONS.filter(
    (lesson) => (lessonProgress[lesson.id]?.length || 0) === lesson.steps.length
  )
  const nextLesson = LESSONS.find(
    (lesson) => (lessonProgress[lesson.id]?.length || 0) < lesson.steps.length
  )
  const days = lastDays(sessions)

  const goal = settings.weeklyGoalMinutes || 180
  const goalPercent = Math.min(100, Math.round((weekly / goal) * 100))

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const today = new Intl.DateTimeFormat('en', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(new Date())

  return (
    <div className="page">
      <PageHeader
        eyebrow="Practice room"
        title={`${greeting}.`}
        subtitle={`${today} · A little focused time goes a long way.`}
        actions={
          <Link to="/practice" className="btn btn--primary">
            <Play size={16} /> Start practice
          </Link>
        }
      />

      <section className="stats" aria-label="Practice summary">
        <article className="card stat">
          <p className="stat__label">
            <Flame size={14} /> Streak
          </p>
          <p className="stat__value">
            {streak}
            <span>{streak === 1 ? ' day' : ' days'}</span>
          </p>
          <p className="stat__note">{streak ? 'Keep the flame alive' : 'One session starts the streak'}</p>
        </article>

        <article className="card stat">
          <p className="stat__label">
            <Clock3 size={14} /> This week
          </p>
          <p className="stat__value">{formatMinutes(weekly)}</p>
          <div className="stat__progress">
            <div className="progress">
              <span style={{ width: `${goalPercent}%` }} />
            </div>
            <span>
              {goalPercent}% of {formatMinutes(goal)}
            </span>
          </div>
        </article>

        <article className="card stat">
          <p className="stat__label">
            <Music4 size={14} /> Sessions
          </p>
          <p className="stat__value">{sessions.length}</p>
          <p className="stat__note">{formatMinutes(totalMinutes)} at the instrument</p>
        </article>

        <article className="card stat">
          <p className="stat__label">
            <BookOpen size={14} /> Lessons
          </p>
          <p className="stat__value">
            {completed.length}
            <span> / {LESSONS.length}</span>
          </p>
          <p className="stat__note">lessons completed</p>
        </article>
      </section>

      <section className="dashboard-grid">
        <div className="dashboard-grid__main">
          <WeeklyChart days={days} />

          <article className="card recent">
            <div className="card-head">
              <div>
                <h2>Recent sessions</h2>
                <p>Your latest time at the instrument</p>
              </div>
              <Link to="/history" className="text-link">
                View history <ArrowRight size={14} />
              </Link>
            </div>

            {sessions.length ? (
              <ul className="session-list">
                {sessions.slice(0, 5).map((session) => {
                  const instrument = getInstrument(session.instrument)
                  const Icon = instrument.icon
                  return (
                    <li className="session-row" key={session.id}>
                      <span className={`icon-tile tone-${instrument.tone}`}>
                        <Icon size={18} />
                      </span>
                      <div className="session-row__main">
                        <strong>{session.focus}</strong>
                        <span>
                          {session.instrument} · {formatDayLabel(session.createdAt)}
                        </span>
                      </div>
                      <span className="session-row__minutes">{session.minutes} min</span>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <div className="empty-inline">
                <p>No sessions yet. Your first one is waiting.</p>
                <Link className="btn btn--soft btn--sm" to="/practice">
                  Log a session
                </Link>
              </div>
            )}
          </article>
        </div>

        <aside className="dashboard-grid__side">
          <article className="card focus-card">
            <Music4 className="focus-card__glyph" size={130} aria-hidden="true" />
            <p className="eyebrow">Today’s focus</p>

            {nextLesson ? (
              <>
                <div className="focus-card__meta">
                  <span className="pill">{nextLesson.category}</span>
                  <span className="focus-card__time">
                    <Clock3 size={14} /> {nextLesson.minutes} min
                  </span>
                </div>
                <h2>{nextLesson.title}</h2>
                <p>{nextLesson.description}</p>
                <Link className="btn btn--accent" to="/lessons">
                  Open lesson <ArrowRight size={16} />
                </Link>
              </>
            ) : (
              <>
                <div className="focus-card__done">
                  <CheckCircle2 size={28} />
                </div>
                <h2>Every lesson complete</h2>
                <p>Beautiful work. Revisit any lesson to keep the details sharp.</p>
                <Link className="btn btn--ghost" to="/lessons">
                  Review lessons
                </Link>
              </>
            )}
          </article>
        </aside>
      </section>
    </div>
  )
}
