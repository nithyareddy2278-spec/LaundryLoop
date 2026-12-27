import { ArrowLeft, Clock3, UsersRound, WashingMachine } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { PageHeader } from '../../components/common/PageHeader'
import { StatusBadge } from '../../components/common/StatusBadge'
import { useApp } from '../../context/AppContext'
import { timeLabel } from '../../utils/format'
export function MachineDetailPage() {
  const { machineId } = useParams(); const { machines } = useApp(); const machine = machines.find(item => item.id === machineId)
  if (!machine) return <div className="empty-state"><span><WashingMachine size={22} /></span><h2>Machine not found</h2><p>This machine may have been removed from the demo facility.</p><Link to="/availability" className="text-link">Return to availability</Link></div>
  return <><Link to="/availability" className="back-link"><ArrowLeft size={16} /> All machines</Link><PageHeader eyebrow="MAPLE HALL · BLOCK B" title={machine.name} description={`${machine.capacity} kg capacity · Machine detail route prepared for future features.`} /><section className="machine-detail-panel"><div className="machine-detail-icon"><WashingMachine size={36} strokeWidth={1.4} /></div><StatusBadge status={machine.status} /><div className="machine-detail-stats"><div><Clock3 size={17} /><span><small>{machine.status === 'Washing' ? 'Current cycle ends' : 'Estimated next start'}</small><strong>{timeLabel(machine.status === 'Washing' ? machine.cycleEndsAt : machine.availableAt)}</strong></span></div><div><UsersRound size={17} /><span><small>Students waiting</small><strong>{machine.queueCount}</strong></span></div></div></section></>
}