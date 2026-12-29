import { Bell, Home, Shirt, UserRound, Wrench } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { useStudentLaundryState } from '../../pages/student/studentLaundry'
import { Brand } from '../common/Brand'

const tabs = [
  { to: '/student', label: 'Home', icon: Home, end: true },
  { to: '/student/laundry', label: 'My Laundry', icon: Shirt, end: false },
  { to: '/student/notifications', label: 'Notifications', icon: Bell, end: true },
  { to: '/student/report', label: 'Report Issue', icon: Wrench, end: true },
  { to: '/student/profile', label: 'Profile', icon: UserRound, end: true },
]

function StudentShell() {
  const { mine, dataReady, dataError, actionError } = useApp()
  const laundry = useStudentLaundryState()
  const unread = mine?.status === 'offered' || mine?.status === 'collect'

  return (
    <div className="student-shell">
      <header className="student-header">
        <div className="student-header-inner">
          <Brand to="/student" />
          <NavLink className="student-bell" to="/student/notifications" aria-label={unread ? 'Notifications, unread updates' : 'Notifications'}>
            <Bell size={21} aria-hidden="true" />
            {unread && <span className="student-unread" />}
          </NavLink>
        </div>
      </header>
      <main className="student-content">
        {dataError && <p role="alert">{dataError}</p>}
        {actionError && <p role="alert">{actionError}</p>}
        {dataReady ? <Outlet context={laundry} /> : !dataError && <p role="status">Loading laundry data…</p>}
      </main>
      <nav className="student-tabs" aria-label="Student navigation">
        <div>
          {tabs.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end}>
              <Icon size={20} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}

export function StudentLayout() {
  const { user } = useApp()
  return user ? <StudentShell key={user.id} /> : null
}
