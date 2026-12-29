import { ChevronRight, WashingMachine } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { StatusBadge } from '../../components/common/StatusBadge'
import { timeLabel } from '../../utils/format'
import { MachineFinder } from './MachineFinder'
import { StudentAction } from './StudentAction'
import { useStudentLaundry } from './studentLaundry'

export function StudentDashboard() {
  const { machines, user } = useApp()
  const { session, request, allocation, readyMachine } = useStudentLaundry()

  return (
    <>
      <h1 className="student-welcome">Welcome, {user?.name}</h1>
      <section aria-labelledby="machine-availability">
        <div className="student-heading">
          <h2 id="machine-availability">Machine availability</h2>
        </div>
        <div className="student-actions">
          <StudentAction />
          {!session && !request && !allocation && readyMachine && <Link className="student-secondary" to="/student/queue">Join Queue</Link>}
        </div>
        <MachineFinder />
        {machines.length === 0 && <p>No machines configured.</p>}
        <ul className="student-machine-list">
          {machines.map(machine => (
            <li key={machine.id}>
              <Link to={`/student/machine/${machine.id}`} className="student-machine-link">
                <WashingMachine size={21} aria-hidden="true" />
                <span className="student-machine-name">
                  <strong>{machine.name}</strong>
                  <span>{machine.capacity} kg</span>
                </span>
                <span className="student-machine-status">
                  <StatusBadge status={machine.status} />
                  {machine.status !== 'Available' && machine.availableAt && <span>Next start {timeLabel(machine.availableAt)}</span>}
                </span>
                <ChevronRight size={17} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
