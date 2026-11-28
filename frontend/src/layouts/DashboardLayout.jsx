import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { NAV } from '../config/navigation'
import Ticker from '../components/Ticker'

const ICONS = {
  'Find jobs': 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm6-2 4 4',
  'My applications': 'M8 6h12M8 12h12M8 18h12M3 6h.01M3 12h.01M3 18h.01',
  Dashboard: 'M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z',
  Overview: 'M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z',
  Students: 'M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m6-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm6-7a4 4 0 0 1 0 8m2 3h1a4 4 0 0 1 4 4v2',
  Recruiters: 'M3 7h18v14H3zM8 7V4h8v3M3 12h18m-11 0v2h4v-2',
  'Jobs & eligibility': 'M6 2h9l5 5v15H6zM14 2v6h6M9 13h8M9 17h8',
  'Placement drives': 'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M8 14h3m-3 4h6',
  Applications: 'M5 3h14v18H5zM8 8h8M8 12h8M8 16h5',
  Broadcast: 'M3 11v2a2 2 0 0 0 2 2h2l9 5V4l-9 5H5a2 2 0 0 0-2 2Zm4 4 2 6h3l-2-5m9-6a4 4 0 0 1 0 6',
}

function Icon({ label, className = '' }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}><path d={ICONS[label] || ICONS.Dashboard} /></svg>
}

export default function DashboardLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const links = NAV[user.role] || []
  const active = links.find((link) => link.end ? location.pathname === link.to : location.pathname.startsWith(link.to))
  const heading = location.pathname.endsWith('/profile') ? 'Profile' : active?.label || 'Dashboard'
  const firstName = user.name?.trim().split(/\s+/)[0] || 'there'
  const date = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-[#f4f6fb] text-slate-900 md:flex">
      {open && <button aria-label="Close navigation" className="fixed inset-0 z-30 bg-slate-950/40 md:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[278px] shrink-0 flex-col bg-[#111936] px-5 py-6 text-white transition-transform duration-300 md:sticky md:top-0 md:h-screen md:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center gap-3 px-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-500 text-lg font-black shadow-lg shadow-indigo-950/40">P</div>
          <div><p className="font-bold tracking-wide">Placement Portal</p><p className="text-xs text-indigo-200">Campus careers, connected</p></div>
        </div>

        <div className="mt-10 px-3 text-[10px] font-bold uppercase tracking-[.22em] text-slate-500">Workspace</div>
        <nav aria-label="Main navigation" className="mt-3 space-y-1">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} onClick={() => setOpen(false)}
              className={({ isActive }) => `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${isActive ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-950/30' : 'text-slate-300 hover:bg-white/8 hover:text-white'}`}>
              <Icon label={link.label} className="h-[18px] w-[18px] shrink-0 opacity-85" />
              <span>{link.label}</span>
              {link.end && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-teal-300 opacity-0 group-[.active]:opacity-100" />}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto rounded-2xl border border-white/10 bg-white/[.05] p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-teal-300 to-indigo-400 font-bold text-slate-950">{firstName.slice(0, 1).toUpperCase()}</div>
            <div className="min-w-0"><p className="truncate text-sm font-semibold">{user.name}</p><p className="truncate text-xs text-slate-400">{user.role.toLowerCase()}</p></div>
          </div>
          <button onClick={handleLogout} className="mt-4 w-full rounded-lg border border-white/10 px-3 py-2 text-left text-xs font-semibold text-slate-300 transition hover:border-white/20 hover:bg-white/5 hover:text-white">Sign out</button>
        </div>
        <p className="mt-4 px-2 text-[10px] text-slate-500">A clearer path from campus to career.</p>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 border-b border-slate-200/70 bg-white/85 px-4 py-3 backdrop-blur-xl sm:px-7 lg:px-10">
          <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <button className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-50 md:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><span className="text-xl leading-none">☰</span></button>
              <div className="min-w-0"><p className="truncate text-sm font-bold text-slate-900">{heading}</p><p className="hidden truncate text-xs text-slate-500 sm:block">Welcome back, {firstName}. Here’s your placement workspace.</p></div>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block"><p className="text-xs font-semibold text-slate-700">{date}</p><p className="text-[11px] text-slate-400">Your workspace is up to date</p></div>
              {user.role === 'STUDENT' && <NavLink to="/student/profile" aria-label="Open profile" className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-50 text-sm font-bold text-indigo-700 ring-1 ring-indigo-100 transition hover:bg-indigo-100">{firstName.slice(0, 1).toUpperCase()}</NavLink>}
            </div>
          </div>
        </header>
        {user.role === 'STUDENT' && <Ticker />}
        <main className="mx-auto max-w-[1500px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10"><Outlet /></main>
      </div>
    </div>
  )
}
