import { GraduationCap, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'

export function PortalSelectionPage() {
  return (
    <main className="portal-home">
      <div className="portal-home-content">
        <h1 className="portal-brand">LaundryLoop</h1>
        <nav className="portal-selection" aria-label="Choose a portal">
          <Link to="/login" className="portal-option">
            <GraduationCap size={31} strokeWidth={1.5} aria-hidden="true" />
            <h2>Student</h2>
          </Link>
          <Link to="/admin/login" className="portal-option">
            <ShieldCheck size={31} strokeWidth={1.5} aria-hidden="true" />
            <h2>Admin</h2>
          </Link>
        </nav>
      </div>
    </main>
  )
}
