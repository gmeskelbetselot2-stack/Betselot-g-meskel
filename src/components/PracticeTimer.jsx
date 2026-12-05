import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, Clock3, Pause, Play, RotateCcw, Square } from 'lucide-react'
import { useAppData } from '../context/AppData.jsx'
import { INSTRUMENTS } from '../lib/instruments.js'

function formatClock(total) {
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  const mm = String(minutes).padStart(2, '0')
  const ss = String(seconds).padStart(2, '0')
  return hours ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`
}

export default function PracticeTimer() {
  const { addSession, settings } = useAppData()
  const [instrument, setInstrument] = useState(settings.instrument || 'Piano')
  const [focus, setFocus] = useState('')
  const [seconds, setSeconds] = useState(0)
  const [running, setRunning] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(null)
  const [error, setError] = useState(null)
  const startedAt = useRef(null)

  useEffect(() => {
    if (!running) return undefined
    const id = window.setInterval(() => setSeconds((value) => value + 1), 1000)
    return () => window.clearInterval(id)
  }, [running])

  const start = () => {
    if (!startedAt.current) startedAt.current = new Date().toISOString()
    setSaved(null)
    setError(null)
    setRunning(true)
  }

  const reset = () => {
    setRunning(false)
    setSeconds(0)
    setSaved(null)
    setError(null)
    startedAt.current = null
  }

  const finish = async () => {
    if (seconds < 5 || saving) return
    setRunning(false)
    setSaving(true)
    setError(null)
    try {
      const minutes = Math.max(1, Math.round(seconds / 60))
      const session = await addSession({
        instrument,
        minutes,
        focus: focus.trim() || 'Practice session',
        startedAt: startedAt.current || new Date().toISOString(),
      })
      setSaved(session)
      setSeconds(0)
      setFocus('')
      startedAt.current = null
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <article className="card timer-card">
      <div className="card-head">
        <div>
          <h2>Session timer</h2>
          <p>Log focused time and watch your history grow.</p>
        </div>
        <span className={`badge ${running ? 'badge--live' : 'badge--soft'}`}>
          <Clock3 size={14} />
          {running ? 'Recording' : saved ? 'Saved' : 'Ready'}
        </span>
      </div>

      <div className="timer-card__body">
        <div>
          <span className="field-label">Instrument</span>
          <div className="instrument-grid">
            {INSTRUMENTS.map(({ id, icon: Icon }) => (
              <button
                type="button"
                key={id}
                className={`instrument ${instrument === id ? 'instrument--active' : ''}`}
                onClick={() => setInstrument(id)}
                disabled={running}
              >
                <Icon size={20} />
                <span>{id}</span>
              </button>
            ))}
          </div>

          <label className="field-label" htmlFor="session-focus">
            What are you working on?
          </label>
          <input
            id="session-focus"
            className="input"
            value={focus}
            onChange={(event) => setFocus(event.target.value)}
            placeholder="e.g. C major scale, right hand"
            maxLength={140}
          />
        </div>

        <div className="timer-card__right">
          <div className={`timer-display ${running ? 'is-running' : ''}`}>{formatClock(seconds)}</div>

          <div className="timer-controls">
            {running ? (
              <button className="btn btn--ghost btn--lg" onClick={() => setRunning(false)}>
                <Pause size={18} /> Pause
              </button>
            ) : (
              <button className="btn btn--primary btn--lg" onClick={start}>
                <Play size={18} /> {seconds ? 'Resume' : 'Start'}
              </button>
            )}

            <button
              className="btn btn--ghost btn--icon"
              onClick={reset}
              disabled={(!seconds && !running) || saving}
              aria-label="Reset timer"
            >
              <RotateCcw size={18} />
            </button>

            <button
              className="btn btn--accent btn--lg"
              onClick={finish}
              disabled={seconds < 5 || saving}
            >
              <Square size={16} /> {saving ? 'Saving…' : 'Finish & save'}
            </button>
          </div>

          <p className="timer-hint">Rounds up to the nearest minute · minimum 5 seconds</p>
        </div>
      </div>

      {saved && (
        <div className="notice notice--success">
          <CheckCircle2 size={18} />
          Saved {saved.minutes} min of {saved.instrument.toLowerCase()} — “{saved.focus}”.
        </div>
      )}
      {error && <div className="notice notice--error">{error}</div>}
    </article>
  )
}
