import { Bell, Home, Shirt, UserRound, Wrench } from 'lucide-react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { useInbox } from '../../pages/student/inbox'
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
  const { notices, dataReady, dataError, actionError } = useApp()
  const laundry = useStudentLaundryState()
  const inbox = useInbox(useApp().user!.id, notices)
  const navigate = useNavigate()
  const unread = inbox.items.some(item => !item.read)
  const popup = inbox.items.find(item => !item.read && !item.dismissed && notices.some(n => n.id === item.id))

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
      {popup && (
        <div role="alert" className="student-panel form-stack"
          style={{ position: 'fixed', top: 'calc(12px + env(safe-area-inset-top, 0px))', left: 12, right: 12, maxWidth: 420, margin: '0 auto', zIndex: 50, background: '#fff', boxShadow: '0 8px 30px rgba(0,0,0,.2)' }}>
          <p><strong>{popup.text}</strong></p>
          <button type="button" className="button button-primary" onClick={() => { inbox.markRead(popup.id); navigate('/student/notifications') }}>View</button>
          <button type="button" className="button button-outline" onClick={() => inbox.dismiss(popup.id)}>Dismiss</button>
        </div>
      )}
      <main className="student-content">
        {dataError && <p role="alert">{dataError}</p>}
        {actionError && <p role="alert">{actionError}</p>}
        {dataReady ? <Outlet context={{ ...laundry, inbox }} /> : !dataError && <p role="status">Loading laundry data…</p>}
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
