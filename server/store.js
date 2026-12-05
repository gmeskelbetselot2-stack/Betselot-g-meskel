import { promises as fs } from 'node:fs'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { createSeedState } from './seed.js'

const DATA_DIR = process.env.DATA_DIR || path.resolve('data')
const DB_FILE = path.join(DATA_DIR, 'db.json')

let cache = null
let chain = Promise.resolve()

async function persist(state) {
  const temp = `${DB_FILE}.tmp`
  await fs.writeFile(temp, JSON.stringify(state, null, 2))
  await fs.rename(temp, DB_FILE)
}

async function load() {
  if (cache) return cache
  await fs.mkdir(DATA_DIR, { recursive: true })
  try {
    cache = JSON.parse(await fs.readFile(DB_FILE, 'utf8'))
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
    cache = createSeedState()
    await persist(cache)
  }
  return cache
}

function mutate(change) {
  const run = chain.then(async () => {
    const state = await load()
    const result = await change(state)
    await persist(state)
    return result
  })
  chain = run.catch(() => {})
  return run
}

export async function readState() {
  await chain
  return load()
}

export async function addSession({ instrument, minutes, focus, startedAt }) {
  return mutate((state) => {
    const session = {
      id: randomUUID(),
      instrument,
      minutes,
      focus,
      createdAt: startedAt || new Date().toISOString(),
    }
    state.sessions.unshift(session)
    return session
  })
}

export async function removeSession(id) {
  return mutate((state) => {
    const index = state.sessions.findIndex((session) => session.id === id)
    if (index === -1) return false
    state.sessions.splice(index, 1)
    return true
  })
}

export async function setLessonProgress(id, completedSteps) {
  return mutate((state) => {
    state.lessonProgress[id] = completedSteps
    return completedSteps
  })
}
