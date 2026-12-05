export function dayKey(value) {
  const date = value instanceof Date ? value : new Date(value)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function startOfWeek(value = new Date()) {
  const date = new Date(value)
  date.setHours(0, 0, 0, 0)
  const offset = (date.getDay() + 6) % 7
  date.setDate(date.getDate() - offset)
  return date
}

export function weekMinutes(sessions, reference = new Date()) {
  const start = startOfWeek(reference)
  return sessions
    .filter((session) => new Date(session.createdAt) >= start)
    .reduce((total, session) => total + session.minutes, 0)
}

export function computeStreak(sessions) {
  const days = new Set(sessions.map((session) => dayKey(session.createdAt)))
  const cursor = new Date()
  cursor.setHours(0, 0, 0, 0)
  if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1)

  let streak = 0
  while (days.has(dayKey(cursor))) {
    streak += 1
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}

export function lastDays(sessions, count = 7) {
  const out = []
  const today = new Date()

  for (let index = count - 1; index >= 0; index -= 1) {
    const date = new Date(today)
    date.setDate(date.getDate() - index)
    date.setHours(0, 0, 0, 0)
    const key = dayKey(date)
    const minutes = sessions
      .filter((session) => dayKey(session.createdAt) === key)
      .reduce((total, session) => total + session.minutes, 0)

    out.push({
      key,
      date,
      minutes,
      isToday: index === 0,
      label: date.toLocaleDateString('en', { weekday: 'short' }).slice(0, 2),
    })
  }

  return out
}

export function formatMinutes(total) {
  if (total < 60) return `${total}m`
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  return minutes ? `${hours}h ${minutes}m` : `${hours}h`
}

export function formatDayLabel(value) {
  const date = new Date(value)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(date)
  target.setHours(0, 0, 0, 0)
  const difference = Math.round((today - target) / 86400000)

  if (difference === 0) return 'Today'
  if (difference === 1) return 'Yesterday'
  return date.toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })
}

export function formatTime(value) {
  return new Date(value).toLocaleTimeString('en', { hour: 'numeric', minute: '2-digit' })
}
