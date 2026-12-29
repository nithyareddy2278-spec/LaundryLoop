import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useStudentLaundry } from './studentLaundry'

export function StudentAction({ onLaundry = false }: { onLaundry?: boolean }) {
  const { session, request } = useStudentLaundry()
  const className = 'button button-primary student-primary'

  if (session?.status === 'washing') {
    return onLaundry ? null : <Link className={className} to="/student/laundry">View Timer <ArrowRight size={16} /></Link>
  }
  if (session?.machine_id && (session.status === 'offered' || session.status === 'collect')) {
    return <Link className={className} to={`/machine/${session.machine_id}`}>{session.status === 'offered' ? 'Start Wash' : 'Confirm Collection'}</Link>
  }
  return <Link className={className} to="/student/queue">{request ? 'View Queue' : 'Join Queue'} <ArrowRight size={16} /></Link>
}
