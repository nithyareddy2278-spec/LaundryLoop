import { ArrowRight } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useStudentLaundry } from './studentLaundry'

export function StudentAction({ onLaundry = false }: { onLaundry?: boolean }) {
  const { session, request, allocation, readyMachine, seconds, checkIn, startWash, collect } = useStudentLaundry()
  const navigate = useNavigate()
  const className = 'button button-primary student-primary'

  if (session?.endsAt !== undefined && seconds > 0) {
    return onLaundry ? null : <Link className={className} to="/student/laundry">View Timer <ArrowRight size={16} /></Link>
  }
  if (session?.endsAt !== undefined) {
    return <button className={className} onClick={collect}>Confirm Collection</button>
  }
  if (session) {
    return <button className={className} onClick={() => { startWash(); navigate('/student/laundry') }}>Start Wash</button>
  }
  if (request || (allocation && !readyMachine)) {
    return <Link className={className} to="/student/queue">View Queue <ArrowRight size={16} /></Link>
  }
  if (readyMachine) {
    return <button className={className} onClick={() => { if (checkIn()) navigate('/student/laundry') }}>Check In</button>
  }
  return <Link className={className} to="/student/queue">Join Queue <ArrowRight size={16} /></Link>
}
