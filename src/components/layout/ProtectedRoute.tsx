import { Navigate, Outlet } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
export function ProtectedRoute({ role }: { role?: 'student' | 'admin' }) {
  const { user } = useApp()
  if (!user) return <Navigate to="/login" replace />
  if (user.role === 'guest') return <Navigate to="/availability" replace />
  if (role && user.role !== role) return <Navigate to={user.role === 'admin' ? '/admin' : '/student'} replace />
  return <Outlet />
}