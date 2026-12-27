import { ArrowLeft, WashingMachine } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../../components/common/PageHeader'
import { MachineCard } from '../../components/machines/MachineCard'
import { useApp } from '../../context/AppContext'
export function AvailabilityPage() {
  const { machines, user } = useApp()
  return <div className="public-page"><header className="public-nav"><Link className="back-link" to="/"><ArrowLeft size={16} /> Back</Link><Link className="brand" to="/">LaundryLoop<span>.</span></Link><Link className="nav-login" to={user?.role === 'student' ? '/student' : '/login'}>{user?.role === 'student' ? 'Dashboard' : 'Log in'}</Link></header><main className="availability-public"><PageHeader eyebrow="MAPLE HALL · BLOCK B" title="Machine availability" description="A live-ish look at the laundry room. Availability is a demo estimate." action={<div className="updated-chip"><span className="live-dot" /> Updated just now</div>} /><div className="machine-grid">{machines.map(machine => <MachineCard key={machine.id} machine={machine} />)}</div>{(!user || user.role === 'guest') && <div className="guest-callout"><WashingMachine size={19} /><span>Want help finding your moment? Join the smart queue.</span><Link to="/register" className="text-link">Create a student account →</Link></div>}</main></div>
}