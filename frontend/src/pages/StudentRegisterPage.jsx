import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import AuthShell from './AuthShell'
import { Btn, Input } from '../components/ui'

export default function StudentRegisterPage() {
  const { registerStudent } = useAuth()
  const navigate = useNavigate()
  const [f, setF] = useState({ name: '', email: '', password: '', confirm: '', college: '', branch: '', graduationYear: '2026' })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    if (f.password !== f.confirm) return setErr('Passwords do not match')
    setErr(''); setBusy(true)
    try {
      await registerStudent({ name: f.name, email: f.email, password: f.password, branch: f.branch })
      navigate('/login', { replace: true })
    } catch (er) {
      setErr(er.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell title="Student Registration" subtitle="Create your placement account">
      <form onSubmit={submit} className="space-y-3">
        <Input label="Full name" required value={f.name} onChange={set('name')} />
        <Input label="Email" type="email" required value={f.email} onChange={set('email')} />
        <Input label="Password" type="password" required value={f.password} onChange={set('password')} />
        <Input label="Confirm password" type="password" required value={f.confirm} onChange={set('confirm')} />
        <Input label="College" value={f.college} onChange={set('college')} />
        <Input label="Branch" value={f.branch} onChange={set('branch')} />
        <Input label="Graduation year" value={f.graduationYear} onChange={set('graduationYear')} />
        {err && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{err}</p>}
        <Btn className="w-full" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</Btn>
        <p className="text-center text-sm text-slate-600">Already registered? <Link to="/login" className="text-indigo-600 font-medium">Login</Link></p>
      </form>
    </AuthShell>
  )
}