import { useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Bell, ChevronDown, CircleHelp, LayoutDashboard, LogOut, Menu, Settings2, Shirt, Users, WashingMachine, X, UserRound, Wrench, Clock3 } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Brand } from '../common/Brand'
import { useApp } from '../../context/AppContext'
import { initials } from '../../utils/format'

type NavItem = { to: string; label: string; icon: LucideIcon; end?: boolean; count?: boolean }
const studentLinks: NavItem[] = [
  { to: '/student', label: 'Dashboard', icon: LayoutDashboard, end: true }, { to: '/student/queue', label: 'Smart Queue', icon: Clock3 }, { to: '/student/laundry', label: 'My Laundry', icon: Shirt }, { to: '/student/notifications', label: 'Notifications', icon: Bell, count: true }, { to: '/student/report', label: 'Report Issue', icon: CircleHelp }, { to: '/student/profile', label: 'Profile', icon: UserRound },
]
const adminLinks: NavItem[] = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true }, { to: '/admin/machines', label: 'Machine Management', icon: WashingMachine }, { to: '/admin/queue', label: 'Queue Management', icon: Clock3 }, { to: '/admin/reports', label: 'Reports & Maintenance', icon: Wrench }, { to: '/admin/students', label: 'Student Management', icon: Users }, { to: '/admin/settings', label: 'Facility Settings', icon: Settings2 },
]
export function AppLayout({ kind }: { kind: 'student' | 'admin' }) {
  const { user, logout, dataReady, dataError, actionError } = useApp()
  const [open, setOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const links = kind === 'admin' ? adminLinks : studentLinks
  const mobileLinks = kind === 'admin' ? adminLinks.slice(0, 5) : [studentLinks[0], studentLinks[1], studentLinks[2], studentLinks[3], studentLinks[5]]
  const title = [...studentLinks, ...adminLinks].find(item => item.to === location.pathname)?.label ?? (kind === 'admin' ? 'Overview' : 'Dashboard')
  const unread = 0
  return <div className="app-shell">
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <div className="sidebar-brand"><Brand to={kind === 'admin' ? '/admin' : '/student'} /><button className="icon-button sidebar-close" onClick={() => setOpen(false)} aria-label="Close navigation"><X size={19} /></button></div>
      <div className="sidebar-context"><span className="context-dot" />{kind === 'admin' ? 'FACILITY ADMIN' : `${user?.hostel ?? 'Maple Hall'} · ${user?.block ?? 'B'}`}</div>
      <nav className="side-nav" aria-label="Main navigation">{links.map(({ to, label, icon: Icon, end, count }) => <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}><Icon size={18} strokeWidth={1.8} /><span>{label}</span>{count && unread > 0 && <small className="nav-count">{unread}</small>}</NavLink>)}</nav>
      <div className="sidebar-account"><button onClick={() => setProfileOpen(!profileOpen)} className="account-button"><span className="avatar">{initials(user?.name ?? 'Maya Patel')}</span><span className="account-copy"><strong>{user?.name}</strong><small>{kind === 'admin' ? 'Facility administrator' : 'Student account'}</small></span><ChevronDown size={16} /></button>{profileOpen && <div className="account-menu"><button onClick={() => navigate(kind === 'admin' ? '/admin/settings' : '/student/profile')}>Account settings</button><button onClick={() => { logout(); navigate('/') }}><LogOut size={14} />Sign out</button></div>}</div>
    </aside>
    {open && <button className="sidebar-scrim" aria-label="Close navigation" onClick={() => setOpen(false)} />}
    <main className="main-area">
      <header className="topbar"><button className="icon-button menu-button" aria-label="Open navigation" onClick={() => setOpen(true)}><Menu size={21} /></button><div className="topbar-title">{title}</div><div className="topbar-right"><span className="live-dot" /> <span className="topbar-date">{new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span><button className="topbar-bell" aria-label="Notifications" onClick={() => navigate(kind === 'admin' ? '/admin/reports' : '/student/notifications')}><Bell size={18} />{unread > 0 && <i />}</button><button className="topbar-avatar" onClick={() => navigate(kind === 'admin' ? '/admin/settings' : '/student/profile')} aria-label="Open profile">{initials(user?.name ?? 'Maya Patel')}</button></div></header>
      <div className="content-area">
        {dataError && <p role="alert">{dataError}</p>}
        {actionError && <p role="alert">{actionError}</p>}
        {dataReady ? <Outlet /> : !dataError && <p role="status">Loading laundry data…</p>}
      </div>
    </main>
    <nav className="mobile-nav" aria-label="Mobile navigation">{mobileLinks.map(({ to, label, icon: Icon, end, count }) => <NavLink key={to} to={to} end={end} className={({ isActive }) => `mobile-link ${isActive ? 'active' : ''}`}><span className="mobile-icon"><Icon size={19} />{count && unread > 0 && <i />}</span><small>{label === 'My Laundry' ? 'Laundry' : label === 'Notifications' ? 'Alerts' : label === 'Overview' ? 'Home' : label === 'Machine Management' ? 'Machines' : label === 'Queue Management' ? 'Queue' : label === 'Reports & Maintenance' ? 'Reports' : label === 'Facility Settings' ? 'Settings' : label}</small></NavLink>)}</nav>
  </div>
}