import { ArrowLeft } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { PageHeader } from '../../components/common/PageHeader'
import { StatusBadge } from '../../components/common/StatusBadge'
import { useApp } from '../../context/AppContext'
import { useStudentLaundry } from '../student/studentLaundry'
import { timeLabel } from '../../utils/format'

function MachineCheckIn({ machineId }: { machineId: string }) {
  const { session, request, checkIn } = useStudentLaundry()
  const navigate = useNavigate()
  if (session || request) return null

  return (
    <button className="button button-primary student-primary" onClick={() => {
      if (checkIn(machineId)) navigate('/student/laundry')
    }}>
      Check In
    </button>
  )
}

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
          <PageHeader title={machine.name} description={`${machine.capacity} kg capacity`} />
          <section className="student-panel">
            <StatusBadge status={machine.status} />
            <dl className="machine-facts">
              {machine.status === 'Washing' && <div><dt>Current cycle ends</dt><dd>{timeLabel(machine.cycleEndsAt)}</dd></div>}
              <div><dt>Estimated next start</dt><dd>{machine.status === 'Available' ? 'Ready now' : timeLabel(machine.availableAt)}</dd></div>
              <div><dt>Students waiting</dt><dd>{machine.queueCount}</dd></div>
              <div><dt>Last updated</dt><dd>{machine.updatedAt}</dd></div>
            </dl>
          </section>
          {user?.role === 'student' && (
            <div className="student-actions">
              {student && machine.status === 'Available' && <MachineCheckIn machineId={machine.id} />}
              <Link className="student-secondary" to={`/student/report?machine=${encodeURIComponent(machine.id)}`}>Report an issue</Link>
            </div>
          )}
        </>
      )}
    </>
  )
}
