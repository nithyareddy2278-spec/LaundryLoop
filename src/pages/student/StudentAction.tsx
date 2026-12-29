import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useState } from 'react'
import { useStudentLaundry } from './studentLaundry'
import { WashDialog } from './WashDialog'

export function StudentAction({ onLaundry = false }: { onLaundry?: boolean }) {
  const { session, request } = useStudentLaundry()
  const [open, setOpen] = useState(false)
  const className = 'button button-primary student-primary'

  if (session?.status === 'washing') {
    return onLaundry ? null : <Link className={className} to="/student/laundry">View Timer <ArrowRight size={16} /></Link>
  }
  if (session?.machine_id && (session.status === 'offered' || session.status === 'collect')) {
    return <>
      <button type="button" className={className} onClick={() => setOpen(true)}>{session.status === 'offered' ? 'Start Wash' : 'Confirm Collection'}</button>
      {open && <WashDialog onClose={() => setOpen(false)} />}
    </>
  }
  return <Link className={className} to="/student/queue">{request ? 'View Queue' : 'Join Queue'} <ArrowRight size={16} /></Link>
}
