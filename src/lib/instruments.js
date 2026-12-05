import { Drum, Guitar, Mic2, Music2, Piano, Wind } from 'lucide-react'

export const INSTRUMENTS = [
  { id: 'Piano', icon: Piano, tone: 'amber' },
  { id: 'Guitar', icon: Guitar, tone: 'teal' },
  { id: 'Violin', icon: Music2, tone: 'plum' },
  { id: 'Drums', icon: Drum, tone: 'rust' },
  { id: 'Voice', icon: Mic2, tone: 'rose' },
  { id: 'Flute', icon: Wind, tone: 'sky' },
]

export function getInstrument(id) {
  return INSTRUMENTS.find((instrument) => instrument.id === id) || INSTRUMENTS[0]
}
