import { Navigate, Outlet } from 'react-router-dom'
import { homePathFor, useAuth } from '../context/AuthContext'

// UI-level guard. The REAL protection is in Spring Security - this only gives a good user experience.
export default function ProtectedRoute({ role }) {
  const { user, loading } = useAuth()

  if (loading) return <div className="min-h-screen flex items-center justify-center text-slate-500">Loading...</div>
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== role) return <Navigate to={homePathFor(user.role)} replace /> // wrong dashboard -> send to own
  return <Outlet />
}
