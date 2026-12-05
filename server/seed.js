import { randomUUID } from 'node:crypto'

export function createSeedState() {
  const now = new Date()
  const at = (daysAgo, hours, minutes) => {
    const date = new Date(now)
    date.setDate(date.getDate() - daysAgo)
    date.setHours(hours, minutes, 0, 0)
    return date.toISOString()
  }
  const minutesAgo = (minutes) => new Date(now.getTime() - minutes * 60 * 1000).toISOString()

  return {
    sessions: [
      {
        id: randomUUID(),
        instrument: 'Piano',
        minutes: 25,
        focus: 'Hanon exercises & C major scale',
        createdAt: minutesAgo(95),
      },
      {
        id: randomUUID(),
        instrument: 'Piano',
        minutes: 40,
        focus: 'Nocturne — right hand, bars 1–16',
        createdAt: at(1, 19, 10),
      },
      {
        id: randomUUID(),
        instrument: 'Guitar',
        minutes: 30,
        focus: 'Barre chord transitions',
        createdAt: at(2, 17, 45),
      },
      {
        id: randomUUID(),
        instrument: 'Piano',
        minutes: 20,
        focus: 'Sight reading, easy duets',
        createdAt: at(4, 18, 20),
      },
      {
        id: randomUUID(),
        instrument: 'Voice',
        minutes: 15,
        focus: 'Breathing & long tones',
        createdAt: at(6, 9, 0),
      },
    ],
    lessonProgress: {
      posture: [0, 1, 2, 3],
      counting: [0, 1, 2, 3],
      'major-scales': [0, 1],
    },
    settings: {
      weeklyGoalMinutes: 180,
    },
  }
}
