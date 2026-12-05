import { useState } from 'react'
import { AudioLines, Ear, Timer } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import PracticeTimer from '../components/PracticeTimer.jsx'
import Metronome from '../components/Metronome.jsx'
import EarTrainer from '../components/EarTrainer.jsx'

const TABS = [
  { id: 'timer', label: 'Session timer', icon: Timer },
  { id: 'metronome', label: 'Metronome', icon: AudioLines },
  { id: 'ear', label: 'Ear training', icon: Ear },
]

export default function Practice() {
  const [tab, setTab] = useState('timer')

  return (
    <div className="page">
      <PageHeader
        eyebrow="Practice room"
        title="Practice"
        subtitle="Set the room up the way you like it — then put in the minutes."
      />

      <div className="tabs" role="tablist" aria-label="Practice tools">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            id={`tab-${id}`}
            role="tab"
            aria-selected={tab === id}
            aria-controls={`panel-${id}`}
            className={`tab ${tab === id ? 'tab--active' : ''}`}
            onClick={() => setTab(id)}
          >
            <Icon size={16} /> {label}
          </button>
        ))}
      </div>

      <div className="practice-panels">
        <section id="panel-timer" role="tabpanel" aria-labelledby="tab-timer" hidden={tab !== 'timer'}>
          <PracticeTimer />
        </section>
        <section
          id="panel-metronome"
          role="tabpanel"
          aria-labelledby="tab-metronome"
          hidden={tab !== 'metronome'}
        >
          <Metronome />
        </section>
        <section id="panel-ear" role="tabpanel" aria-labelledby="tab-ear" hidden={tab !== 'ear'}>
          <EarTrainer />
        </section>
      </div>
    </div>
  )
}
