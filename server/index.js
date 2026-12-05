import express from 'express'
import { addSession, readState, removeSession, setLessonProgress } from './store.js'

const app = express()
const PORT = Number(process.env.PORT || 8000)
const INSTRUMENTS = new Set(['Piano', 'Guitar', 'Violin', 'Drums', 'Voice', 'Flute'])

app.use(express.json({ limit: '32kb' }))

app.get('/api/health', (req, res) => {
  res.json({ ok: true })
})

app.get('/api/state', async (req, res, next) => {
  try {
    const state = await readState()
    res.json({
      sessions: state.sessions,
      lessonProgress: state.lessonProgress,
      settings: state.settings,
    })
  } catch (error) {
    next(error)
  }
})

app.post('/api/sessions', async (req, res, next) => {
  try {
    const { instrument, minutes, focus, startedAt } = req.body ?? {}

    if (!INSTRUMENTS.has(instrument)) {
      return res.status(400).json({ error: 'Choose a valid instrument.' })
    }

    const value = Number(minutes)
    if (!Number.isFinite(value) || value < 1 || value > 600) {
      return res.status(400).json({ error: 'Minutes must be between 1 and 600.' })
    }

    const note = typeof focus === 'string' ? focus.trim().slice(0, 140) : ''
    const when =
      typeof startedAt === 'string' && !Number.isNaN(Date.parse(startedAt))
        ? new Date(startedAt).toISOString()
        : new Date().toISOString()

    const session = await addSession({
      instrument,
      minutes: Math.round(value),
      focus: note || 'Practice session',
      startedAt: when,
    })
    res.status(201).json(session)
  } catch (error) {
    next(error)
  }
})

app.delete('/api/sessions/:id', async (req, res, next) => {
  try {
    const removed = await removeSession(req.params.id)
    if (!removed) return res.status(404).json({ error: 'Session not found.' })
    res.status(204).end()
  } catch (error) {
    next(error)
  }
})

app.patch('/api/lessons/:id', async (req, res, next) => {
  try {
    const { completedSteps } = req.body ?? {}
    const valid =
      Array.isArray(completedSteps) &&
      completedSteps.every((step) => Number.isInteger(step) && step >= 0 && step <= 20)

    if (!valid) {
      return res.status(400).json({ error: 'completedSteps must be a list of step indexes.' })
    }

    const unique = [...new Set(completedSteps)].sort((a, b) => a - b)
    const saved = await setLessonProgress(req.params.id, unique)
    res.json({ completedSteps: saved })
  } catch (error) {
    next(error)
  }
})

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Not found.' })
})

app.use((error, req, res, next) => {
  console.error(error)
  res.status(500).json({ error: 'Something went wrong.' })
})

app.listen(PORT, '0.0.0.0', () => {
  console.log(`MI Studio API listening on port ${PORT}`)
})
