import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { NAV } from '../config/navigation'
import Ticker from '../components/Ticker'

export default function DashboardLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const links = NAV[user.role] || [] // menu comes from the logged-in role only

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-[#f6f7fb] text-slate-900 flex">
      <aside className={`fixed md:static inset-y-0 left-0 z-20 w-60 bg-white border-r p-4 transition-transform ${open ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <div className="flex items-center gap-2 mb-8">
          <div className="w-9 h-9 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">P</div>
          <div><h1 className="font-bold leading-none">Campus Portal</h1><p className="text-xs text-slate-500 capitalize">{user.role.toLowerCase()}</p></div>
        </div>
        <nav className="space-y-1">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} onClick={() => setOpen(false)}
              className={({ isActive }) => `block px-3 py-2 rounded-lg text-sm font-medium ${isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}>
              {l.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="flex-1 min-w-0">
        <header className="bg-white shadow-sm sticky top-0 z-10 px-4 py-3 flex items-center justify-between">
          <button className="md:hidden text-2xl leading-none" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
          <div className="hidden md:block" />
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-medium leading-none">{user.name}</p>
              <p className="text-xs text-slate-500">{user.email}</p>
            </div>
            {user.role === 'STUDENT' && (
              <NavLink
                to="/student/profile"
                className={({ isActive }) =>
                  `px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-indigo-600 text-white'
                      : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                  }`
                }
              >
                Profile
              </NavLink>
            )}
            <button onClick={handleLogout} className="bg-slate-100 hover:bg-slate-200 px-4 py-1.5 rounded-full text-sm font-medium">
              Logout
            </button>
          </div>
        </header>
        {user.role === 'STUDENT' && <Ticker />}
        <main className="max-w-7xl mx-auto px-4 py-6"><Outlet /></main>
      </div>
    </div>
  )
}