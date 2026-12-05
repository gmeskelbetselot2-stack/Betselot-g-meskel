import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import * as api from '../api.js'

const AppDataContext = createContext(null)

const EMPTY = {
  sessions: [],
  lessonProgress: {},
  settings: { weeklyGoalMinutes: 180 },
}

export function AppDataProvider({ children }) {
  const [data, setData] = useState(EMPTY)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const next = await api.getState()
      setData(next)
      setError(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const addSession = useCallback(async (payload) => {
    const session = await api.createSession(payload)
    setData((current) => ({ ...current, sessions: [session, ...current.sessions] }))
    return session
  }, [])

  const removeSession = useCallback(async (id) => {
    await api.deleteSession(id)
    setData((current) => ({
      ...current,
      sessions: current.sessions.filter((session) => session.id !== id),
    }))
  }, [])

  const saveLesson = useCallback(async (id, completedSteps) => {
    const saved = await api.updateLesson(id, completedSteps)
    setData((current) => ({
      ...current,
      lessonProgress: { ...current.lessonProgress, [id]: saved },
    }))
    return saved
  }, [])

  return (
    <AppDataContext.Provider
      value={{ ...data, loading, error, refresh, addSession, removeSession, saveLesson }}
    >
      {children}
    </AppDataContext.Provider>
  )
}

export function useAppData() {
  const value = useContext(AppDataContext)
  if (!value) throw new Error('useAppData must be used inside AppDataProvider')
  return value
}
