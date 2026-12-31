import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useStudentLaundry } from './studentLaundry'

export function StudentAction({ onLaundry = false }: { onLaundry?: boolean }) {
  const { session, request, machine } = useStudentLaundry()
  const className = 'button button-primary student-primary'

  if (session?.status === 'washing') {
    return onLaundry ? null : <Link className={className} to="/student/laundry">View Timer <ArrowRight size={16} /></Link>
  }
  if (session?.machine_id && (session.status === 'offered' || session.status === 'collect')) {
    return <p className="student-panel">Scan the QR code on {machine?.name ?? `Machine ${session.machine_id}`} to {session.status === 'offered' ? 'start your wash' : 'confirm you collected your clothes'}.</p>
  }
  return <Link className={className} to="/student/queue">{request ? 'View Queue' : 'Join Queue'} <ArrowRight size={16} /></Link>
}
