import { GraduationCap, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'

export function PortalSelectionPage() {
  return (
    <main className="portal-home">
      <div className="portal-home-content">
        <h1 className="portal-brand">LaundryLoop</h1>
        <p className="portal-subtitle">Choose your portal to continue.</p>
        <nav className="portal-selection" aria-label="Choose a portal">
          <Link to="/login" className="portal-option">
            <GraduationCap size={31} strokeWidth={1.5} aria-hidden="true" />
            <h2>Student Portal</h2>
            <p>Check availability and manage your laundry.</p>
          </Link>
          <Link to="/admin/login" className="portal-option">
            <ShieldCheck size={31} strokeWidth={1.5} aria-hidden="true" />
            <h2>Admin Portal</h2>
            <p>Manage machines, queues and reports.</p>
          </Link>
        </nav>
      </div>
    </main>
  )
}
