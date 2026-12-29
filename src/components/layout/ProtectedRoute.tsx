import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
export function ProtectedRoute({ role }: { role?: 'student' | 'admin' }) {
  const { user, authReady, profileError } = useApp()
  const { pathname, search, hash } = useLocation()
  if (!authReady) return <main className="entry-page"><p role="status">Checking your session…</p></main>
  if (profileError) return <main className="entry-page"><p role="alert">Could not load your account. {profileError}</p></main>
  if (!user) return <Navigate to={role === 'admin' ? '/admin/login' : '/login'} state={{ returnTo: pathname + search + hash }} replace />
  if (user.role === 'guest') return <Navigate to="/availability" replace />
  if (role && user.role !== role) return <Navigate to={user.role === 'admin' ? '/admin' : '/student'} replace />
  return <Outlet />
}
