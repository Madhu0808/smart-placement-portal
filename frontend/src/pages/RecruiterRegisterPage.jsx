import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import AuthShell, { Field } from './AuthShell'

export default function RecruiterRegisterPage() {
  const { registerRecruiter } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', companyName: '', email: '', password: '', confirmPassword: '', contactNumber: '', companyDetails: '' })
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError(''); setFieldErrors({})
    if (form.password !== form.confirmPassword) return setError('Passwords do not match')
    setBusy(true)
    try {
      const res = await registerRecruiter(form)
      navigate('/login', { state: { message: res.message } })
    } catch (err) {
      setError(err.message); setFieldErrors(err.fieldErrors || {})
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell title="Recruiter Registration" subtitle="Your account is activated after admin approval">
      <form onSubmit={submit} className="space-y-3">
        <Field label="Your name" value={form.name} onChange={set('name')} error={fieldErrors.name} required />
        <Field label="Company name" value={form.companyName} onChange={set('companyName')} error={fieldErrors.companyName} required />
        <Field label="Official email" type="email" value={form.email} onChange={set('email')} error={fieldErrors.email} required />
        <Field label="Password (min 8 characters)" type="password" value={form.password} onChange={set('password')} error={fieldErrors.password} required />
        <Field label="Confirm password" type="password" value={form.confirmPassword} onChange={set('confirmPassword')} required />
        <Field label="Contact number" value={form.contactNumber} onChange={set('contactNumber')} error={fieldErrors.contactNumber} required />
        <label className="block">
          <span className="text-sm text-slate-600">Company details</span>
          <textarea value={form.companyDetails} onChange={set('companyDetails')} rows={3} className="mt-1 w-full border p-3 rounded-xl" />
          {fieldErrors.companyDetails && <span className="text-xs text-red-600">{fieldErrors.companyDetails}</span>}
        </label>
        {error && <p className="text-red-600 text-sm bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
        <button disabled={busy} className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white py-3 rounded-xl font-bold">{busy ? 'Submitting...' : 'Submit for approval'}</button>
      </form>
      <p className="text-sm text-center text-slate-500 mt-4">Already approved? <Link to="/login" className="text-indigo-600 font-medium">Login</Link></p>
    </AuthShell>
  )
}
