import { Navigate, Route, Routes } from 'react-router-dom'
import { homePathFor, useAuth } from './context/AuthContext'
import ProtectedRoute from './routes/ProtectedRoute'
import DashboardLayout from './layouts/DashboardLayout'
import LoginPage from './pages/LoginPage'
import StudentRegisterPage from './pages/StudentRegisterPage'
import RecruiterRegisterPage from './pages/RecruiterRegisterPage'
import StudentJobs from './pages/student/StudentJobs'
import StudentApplications from './pages/student/StudentApplications'
import StudentProfile from './pages/student/StudentProfile'
import RecruiterDashboard from './pages/recruiter/RecruiterDashboard'
import { AdminApplications, AdminBroadcast, AdminDrives, AdminJobs, AdminOverview, AdminRecruiters, AdminStudents } from './pages/admin/AdminPages'

function RootRedirect() {
  const { user, loading } = useAuth()
  if (loading) return null
  return <Navigate to={user ? homePathFor(user.role) : '/login'} replace />
}

// Each role has its own guarded route tree and its own menu; other roles' screens are never mounted.
const ROUTES = {
  student: [['', StudentJobs], ['applications', StudentApplications], ['profile', StudentProfile]],
  recruiter: [['', RecruiterDashboard]],
  admin: [['', AdminOverview], ['students', AdminStudents], ['recruiters', AdminRecruiters], ['jobs', AdminJobs], ['drives', AdminDrives], ['applications', AdminApplications], ['broadcast', AdminBroadcast]],
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register/student" element={<StudentRegisterPage />} />
      <Route path="/register/recruiter" element={<RecruiterRegisterPage />} />
      {Object.entries(ROUTES).map(([role, pages]) => (
        <Route key={role} element={<ProtectedRoute role={role.toUpperCase()} />}>
          <Route element={<DashboardLayout />}>
            {pages.map(([path, Page]) => <Route key={path} path={`/${role}${path && '/' + path}`} element={<Page />} />)}
          </Route>
        </Route>
      ))}
      <Route path="*" element={<RootRedirect />} />
    </Routes>
  )
}
