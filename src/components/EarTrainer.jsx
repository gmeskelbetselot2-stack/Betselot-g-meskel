import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, Play, RotateCcw, Volume2, XCircle } from 'lucide-react'

const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const NATURALS = ['C', 'D', 'E', 'F', 'G', 'A', 'B']
const FREQUENCIES = {
  C: 261.63,
  'C#': 277.18,
  D: 293.66,
  'D#': 311.13,
  E: 329.63,
  F: 349.23,
  'F#': 369.99,
  G: 392.0,
  'G#': 415.3,
  A: 440.0,
  'A#': 466.16,
  B: 493.88,
}

const display = (note) => note.replace('#', '♯')

export default function EarTrainer() {
  const [mode, setMode] = useState('easy')
  const [target, setTarget] = useState(null)
  const [feedback, setFeedback] = useState(null)
  const [score, setScore] = useState({ correct: 0, total: 0 })
  const [streak, setStreak] = useState(0)
  const [started, setStarted] = useState(false)
  const audioRef = useRef(null)
  const pool = mode === 'easy' ? NATURALS : NOTES

  useEffect(() => {
    return () => {
      if (audioRef.current) audioRef.current.close()
    }
  }, [])

  const ensureContext = () => {
    if (!audioRef.current) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext
      audioRef.current = new AudioContextClass()
    }
    if (audioRef.current.state === 'suspended') audioRef.current.resume()
    return audioRef.current
  }

  const play = (note) => {
    const context = ensureContext()
    const time = context.currentTime + 0.02
    const gain = context.createGain()
    gain.gain.setValueAtTime(0.0001, time)
    gain.gain.exponentialRampToValueAtTime(0.3, time + 0.03)
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 1.15)
    gain.connect(context.destination)

    const main = context.createOscillator()
    main.type = 'sine'
    main.frequency.value = FREQUENCIES[note]
    main.connect(gain)
    main.start(time)
    main.stop(time + 1.2)

    const harmonic = context.createOscillator()
    const harmonicGain = context.createGain()
    harmonicGain.gain.value = 0.12
    harmonic.type = 'triangle'
    harmonic.frequency.value = FREQUENCIES[note] * 2
    harmonic.connect(harmonicGain).connect(gain)
    harmonic.start(time)
    harmonic.stop(time + 1.2)
  }

  const nextNote = () => {
    const options = pool.filter((note) => note !== target)
    const note = options[Math.floor(Math.random() * options.length)]
    setTarget(note)
    setFeedback(null)
    play(note)
  }

  const start = () => {
    setStarted(true)
    setScore({ correct: 0, total: 0 })
    setStreak(0)
    setFeedback(null)
    const note = pool[Math.floor(Math.random() * pool.length)]
    setTarget(note)
    play(note)
  }

  const answer = (note) => {
    if (!target || feedback) return
    const correct = note === target
    setScore((current) => ({
      correct: current.correct + (correct ? 1 : 0),
      total: current.total + 1,
    }))
    setStreak((current) => (correct ? current + 1 : 0))
    setFeedback({ correct, chosen: note })
  }

  const changeMode = (nextMode) => {
    setMode(nextMode)
    setStarted(false)
    setTarget(null)
    setFeedback(null)
  }

  return (
    <article className="card ear-card">
      <div className="card-head">
        <div>
          <h2>Ear training</h2>
          <p>Hear a note, then name it. Keep the streak going.</p>
        </div>
        <div className="segmented" role="group" aria-label="Note pool">
          <button
            className={mode === 'easy' ? 'is-active' : ''}
            onClick={() => changeMode('easy')}
          >
            Naturals
          </button>
          <button
            className={mode === 'hard' ? 'is-active' : ''}
            onClick={() => changeMode('hard')}
          >
            All 12
          </button>
        </div>
      </div>

      <div className="ear">
        <div className="ear__stage">
          <button
            className="ear__play"
            onClick={() => (target ? play(target) : nextNote())}
            aria-label={target ? 'Play the note again' : 'Play a note'}
          >
            <Volume2 size={30} />
            <span>{target ? 'Play again' : 'Play note'}</span>
          </button>

          {feedback ? (
            <p className={`feedback ${feedback.correct ? 'feedback--good' : 'feedback--bad'}`}>
              {feedback.correct ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
              {feedback.correct
                ? `Correct — that was ${display(feedback.chosen)}.`
                : `Not quite. It was ${display(target)}.`}
            </p>
          ) : (
            <p className="ear__prompt">
              {target ? 'Which note did you hear?' : 'Start training and listen for the pitch.'}
            </p>
          )}

          <div className="ear__actions">
            {!started ? (
              <button className="btn btn--primary" onClick={start}>
                <Play size={16} /> Start training
              </button>
            ) : (
              <>
                <button className="btn btn--accent" onClick={nextNote} disabled={!feedback}>
                  {feedback ? 'Next note' : 'Skip'}
                </button>
                <button className="btn btn--ghost" onClick={start}>
                  <RotateCcw size={16} /> Restart
                </button>
              </>
            )}
          </div>
        </div>

        <div className="ear__side">
          <div className="ear__score">
            <div>
              <span>Score</span>
              <strong>
                {score.correct} / {score.total}
              </strong>
            </div>
            <div>
              <span>Streak</span>
              <strong>{streak}</strong>
            </div>
          </div>

          <div className={`note-grid ${mode === 'hard' ? 'note-grid--wide' : ''}`}>
            {pool.map((note) => (
              <button
                key={note}
                className={`note-btn ${feedback && note === target ? 'note-btn--target' : ''} ${
                  feedback && feedback.chosen === note && !feedback.correct ? 'note-btn--wrong' : ''
                }`}
                onClick={() => answer(note)}
                disabled={!target || Boolean(feedback)}
              >
                {display(note)}
              </button>
            ))}
          </div>

          <p className="ear__hint">Naturals uses the seven white-key notes. All 12 adds sharps.</p>
        </div>
      </div>
    </article>
  )
}
