import { useEffect, useRef, useState } from 'react'
import { Minus, Play, Plus, Square } from 'lucide-react'

const SIGNATURES = [
  { label: '2/4', beats: 2 },
  { label: '3/4', beats: 3 },
  { label: '4/4', beats: 4 },
  { label: '6/8', beats: 6 },
]

function tempoName(bpm) {
  if (bpm < 60) return 'Largo'
  if (bpm < 76) return 'Adagio'
  if (bpm < 108) return 'Andante'
  if (bpm < 120) return 'Moderato'
  if (bpm < 168) return 'Allegro'
  return 'Presto'
}

export default function Metronome() {
  const [bpm, setBpm] = useState(92)
  const [signature, setSignature] = useState('4/4')
  const [playing, setPlaying] = useState(false)
  const [beat, setBeat] = useState(-1)

  const audioRef = useRef(null)
  const bpmRef = useRef(bpm)
  const beatsRef = useRef(4)
  const stateRef = useRef({ next: 0, beat: 0, timer: null, raf: null, queue: [] })
  const tapsRef = useRef([])

  const beats = SIGNATURES.find((item) => item.label === signature)?.beats || 4

  useEffect(() => {
    bpmRef.current = bpm
  }, [bpm])

  useEffect(() => {
    beatsRef.current = beats
  }, [beats])

  useEffect(() => {
    return () => {
      const state = stateRef.current
      window.clearInterval(state.timer)
      if (state.raf) window.cancelAnimationFrame(state.raf)
    }
  }, [])

  const playClick = (time, accent) => {
    const context = audioRef.current
    if (!context) return
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = 'sine'
    oscillator.frequency.value = accent ? 1320 : 880
    gain.gain.setValueAtTime(0.0001, time)
    gain.gain.exponentialRampToValueAtTime(accent ? 0.45 : 0.28, time + 0.002)
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.06)
    oscillator.connect(gain).connect(context.destination)
    oscillator.start(time)
    oscillator.stop(time + 0.08)
  }

  const start = async () => {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (!audioRef.current) audioRef.current = new AudioContextClass()
    const context = audioRef.current
    if (context.state === 'suspended') await context.resume()

    const state = stateRef.current
    state.next = context.currentTime + 0.1
    state.beat = 0
    state.queue = []

    const tick = () => {
      while (state.next < context.currentTime + 0.12) {
        playClick(state.next, state.beat === 0)
        state.queue.push({ time: state.next, beat: state.beat })
        state.next += 60 / bpmRef.current
        state.beat = (state.beat + 1) % beatsRef.current
      }
    }

    tick()
    state.timer = window.setInterval(tick, 25)

    const paint = () => {
      while (state.queue.length && state.queue[0].time <= context.currentTime + 0.01) {
        setBeat(state.queue.shift().beat)
      }
      state.raf = window.requestAnimationFrame(paint)
    }
    state.raf = window.requestAnimationFrame(paint)
    setPlaying(true)
  }

  const stop = () => {
    const state = stateRef.current
    window.clearInterval(state.timer)
    if (state.raf) window.cancelAnimationFrame(state.raf)
    state.timer = null
    state.raf = null
    state.queue = []
    setPlaying(false)
    setBeat(-1)
  }

  const tap = () => {
    const now = performance.now()
    const taps = tapsRef.current.filter((time) => now - time < 2000)
    taps.push(now)
    tapsRef.current = taps.slice(-5)

    if (taps.length >= 2) {
      const intervals = []
      for (let index = 1; index < taps.length; index += 1) {
        intervals.push(taps[index] - taps[index - 1])
      }
      const average = intervals.reduce((sum, value) => sum + value, 0) / intervals.length
      setBpm(Math.min(220, Math.max(40, Math.round(60000 / average))))
    }
  }

  const changeSignature = (label) => {
    setSignature(label)
    setBeat(-1)
    stateRef.current.beat = 0
  }

  return (
    <article className="card metro-card">
      <div className="card-head">
        <div>
          <h2>Metronome</h2>
          <p>Steady clicks with an accent on the first beat.</p>
        </div>
        <span className={`badge ${playing ? 'badge--live' : 'badge--soft'}`}>
          {playing ? 'Running' : 'Stopped'}
        </span>
      </div>

      <div className="metro">
        <div>
          <div className="metro__bpm">
            {bpm}
            <span>BPM</span>
          </div>
          <p className="metro__name">{tempoName(bpm)}</p>

          <input
            className="range"
            type="range"
            min="40"
            max="220"
            value={bpm}
            onChange={(event) => setBpm(Number(event.target.value))}
            aria-label="Tempo in beats per minute"
          />

          <div className="metro__adjust">
            <button
              className="btn btn--soft btn--sm"
              onClick={() => setBpm((value) => Math.max(40, value - 1))}
              aria-label="Decrease tempo"
            >
              <Minus size={14} /> 1
            </button>
            <button className="btn btn--soft btn--sm" onClick={tap}>
              Tap tempo
            </button>
            <button
              className="btn btn--soft btn--sm"
              onClick={() => setBpm((value) => Math.min(220, value + 1))}
              aria-label="Increase tempo"
            >
              1 <Plus size={14} />
            </button>
          </div>
        </div>

        <div className="metro__beat">
          <div className="beat-row" aria-hidden="true">
            {Array.from({ length: beats }, (_, index) => (
              <span
                key={index}
                className={`beat ${index === 0 ? 'beat--accent' : ''} ${
                  beat === index ? 'beat--active' : ''
                }`}
              />
            ))}
          </div>

          <div className="signature-row" role="group" aria-label="Time signature">
            {SIGNATURES.map((item) => (
              <button
                key={item.label}
                className={`chip ${signature === item.label ? 'chip--active' : ''}`}
                onClick={() => changeSignature(item.label)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            className={`metro__play ${playing ? 'is-playing' : ''}`}
            onClick={playing ? stop : start}
            aria-label={playing ? 'Stop metronome' : 'Start metronome'}
          >
            {playing ? <Square size={22} /> : <Play size={24} />}
          </button>

          <p className="metro__hint">Tap four times to set the tempo by feel.</p>
        </div>
      </div>
    </article>
  )
}
