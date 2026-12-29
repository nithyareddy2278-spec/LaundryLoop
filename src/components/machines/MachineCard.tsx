import { Clock3, UsersRound, WashingMachine, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Machine } from '../../types'
import { StatusBadge } from '../common/StatusBadge'
import { timeLabel } from '../../utils/format'

export function MachineCard({ machine, compact = false }: { machine: Machine; compact?: boolean }) {
  const canStart = machine.status === 'Available'
  const availability = canStart ? 'Ready now' : machine.status === 'Under maintenance' ? 'Unavailable' : timeLabel(machine.availableAt ?? machine.cycleEndsAt)
  const wait = machine.status === 'Under maintenance' ? '—' : machine.status === 'Available' ? 'No wait' : machine.queueCount === null ? '—' : `${machine.queueCount * 30 + 22} min`
  return <article className={`machine-card ${compact ? 'machine-card-compact' : ''}`}>
    <div className="machine-card-top"><div className="machine-icon"><WashingMachine size={20} strokeWidth={1.6} /></div><StatusBadge status={machine.status} /><Link to={`/machine/${machine.id}`} className="machine-open" aria-label={`View ${machine.name}`}><ArrowUpRight size={17} /></Link></div>
    <div className="machine-heading"><div><h3>{machine.name}</h3>{machine.capacity !== null && <span>{machine.capacity} kg capacity</span>}</div></div>
    <div className="machine-data"><div><span className="data-label">{machine.status === 'Washing' ? 'Cycle ends' : 'Ready to start'}</span><strong>{machine.status === 'Washing' ? timeLabel(machine.cycleEndsAt) : availability}</strong></div><div><span className="data-label">New student wait</span><strong>{wait}</strong></div></div>
    {machine.status === 'Washing' && <p className="machine-footnote"><Clock3 size={13} /> Next new start includes the queue after cycle completion.</p>}
    <div className="machine-card-footer"><span><UsersRound size={14} /> {machine.queueCount === null ? 'Queue estimate unavailable' : `${machine.queueCount} waiting`}</span><span>Updated {machine.updatedAt}</span></div>
  </article>
}