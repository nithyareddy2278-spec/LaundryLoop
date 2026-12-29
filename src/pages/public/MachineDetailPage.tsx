import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { PageHeader } from '../../components/common/PageHeader'
import { StatusBadge } from '../../components/common/StatusBadge'
import { useApp } from '../../context/AppContext'
import { timeLabel } from '../../utils/format'

export function MachineDetailPage({ student = false }: { student?: boolean }) {
  const { machineId } = useParams()
  const { machines, user } = useApp()
  const machine = machines.find(item => item.id === machineId)
  const backTo = student ? '/student' : '/availability'

  return (
    <>
      <Link to={backTo} className="back-link student-back"><ArrowLeft size={16} /> All machines</Link>
      {!machine ? <PageHeader title="Machine not found" /> : (
        <>
          <PageHeader title={machine.name} description={machine.capacity === null ? undefined : `${machine.capacity} kg capacity`} />
          <section className="student-panel">
            <StatusBadge status={machine.status} />
            <dl className="machine-facts">
              {machine.status === 'Washing' && <div><dt>Current cycle ends</dt><dd>{timeLabel(machine.cycleEndsAt)}</dd></div>}
              <div><dt>Estimated next start</dt><dd>{machine.status === 'Available' ? 'Ready now' : timeLabel(machine.availableAt)}</dd></div>
              <div><dt>Last updated</dt><dd>{machine.updatedAt}</dd></div>
            </dl>
          </section>
          {user?.role === 'student' && (
            <div className="student-actions">
              <Link className="student-secondary" to={`/student/report?machine=${encodeURIComponent(machine.id)}`}>Report an issue</Link>
            </div>
          )}
        </>
      )}
    </>
  )
}
