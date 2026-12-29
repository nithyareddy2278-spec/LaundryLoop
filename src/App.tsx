import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import { LiveApp } from './LiveApp'
import { ProtectedRoute } from './components/layout/ProtectedRoute'
import { StudentLayout } from './components/layout/StudentLayout'
import { AppLayout } from './components/layout/AppLayout'
import { AvailabilityPage } from './pages/public/AvailabilityPage'
import { MachineDetailPage } from './pages/public/MachineDetailPage'
import { LoginPage } from './pages/auth/LoginPage'
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage'
import { RegisterPage } from './pages/auth/RegisterPage'
import { StudentDashboard } from './pages/student/StudentDashboard'
import { QueuePage } from './pages/student/QueuePage'
import { MyLaundryPage } from './pages/student/MyLaundryPage'
import { NotificationsPage } from './pages/student/NotificationsPage'
import { ReportIssuePage } from './pages/student/ReportIssuePage'
import { ProfilePage } from './pages/student/ProfilePage'
import { AdminDashboard } from './pages/admin/AdminDashboard'
import { MachineManagementPage } from './pages/admin/MachineManagementPage'
import { QueueManagementPage } from './pages/admin/QueueManagementPage'
import { ReportsPage } from './pages/admin/ReportsPage'
import { StudentManagementPage } from './pages/admin/StudentManagementPage'
import { FacilitySettingsPage } from './pages/admin/FacilitySettingsPage'

export default function App() {
  return <BrowserRouter><AppProvider><Routes>
    <Route path="/" element={<LiveApp />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/register" element={<RegisterPage />} />
    <Route path="/reset-password" element={<ResetPasswordPage />} />
    <Route path="/availability" element={<AvailabilityPage />} />
    <Route path="/machine/:machineId" element={<LiveApp />} />
    <Route element={<ProtectedRoute role="student" />}><Route path="/student" element={<StudentLayout />}>
      <Route index element={<StudentDashboard />} /><Route path="machine/:machineId" element={<MachineDetailPage student />} /><Route path="queue" element={<QueuePage />} /><Route path="laundry" element={<MyLaundryPage />} /><Route path="notifications" element={<NotificationsPage />} /><Route path="report" element={<ReportIssuePage />} /><Route path="profile" element={<ProfilePage />} />
    </Route></Route>
    <Route element={<ProtectedRoute role="admin" />}><Route path="/admin" element={<AppLayout kind="admin" />}>
      <Route index element={<AdminDashboard />} /><Route path="machines" element={<MachineManagementPage />} /><Route path="queue" element={<QueueManagementPage />} /><Route path="reports" element={<ReportsPage />} /><Route path="students" element={<StudentManagementPage />} /><Route path="settings" element={<FacilitySettingsPage />} />
    </Route></Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></AppProvider></BrowserRouter>
}
