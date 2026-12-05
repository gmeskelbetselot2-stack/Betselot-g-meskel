import { formatMinutes } from '../lib/dates.js'

export default function WeeklyChart({ days }) {
  const max = Math.max(60, ...days.map((day) => day.minutes))
  const total = days.reduce((sum, day) => sum + day.minutes, 0)

  return (
    <article className="card chart-card">
      <div className="card-head">
        <div>
          <h2>Last 7 days</h2>
          <p>Minutes practiced each day</p>
        </div>
        <span className="badge badge--soft">{formatMinutes(total)} total</span>
      </div>

      <div
        className="chart"
        role="img"
        aria-label={`Practice minutes for the last seven days: ${days
          .map((day) => `${day.label} ${day.minutes} minutes`)
          .join(', ')}`}
      >
        {days.map((day) => {
          const height = day.minutes ? Math.max(8, Math.round((day.minutes / max) * 100)) : 3
          return (
            <div className="chart__col" key={day.key}>
              <span className={`chart__amount ${day.minutes ? '' : 'is-empty'}`}>
                {day.minutes || '·'}
              </span>
              <div className="chart__track">
                <div
                  className={`chart__bar ${day.isToday ? 'is-today' : ''} ${
                    day.minutes ? '' : 'is-empty'
                  }`}
                  style={{ height: `${height}%` }}
                  title={`${day.minutes} minutes`}
                />
              </div>
              <span className={`chart__label ${day.isToday ? 'is-today' : ''}`}>{day.label}</span>
            </div>
          )
        })}
      </div>
    </article>
  )
}
