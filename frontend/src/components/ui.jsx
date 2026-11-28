import { useEffect, useRef, useState } from 'react'

export function useLoad(fn) {
  const ref = useRef(fn); ref.current = fn
  const [s, setS] = useState({ data: null, loading: true, error: '' })
  const load = () => {
    setS((x) => ({ ...x, loading: true, error: '' }))
    return ref.current().then((data) => setS({ data, loading: false, error: '' }))
      .catch((e) => setS({ data: null, loading: false, error: e.message }))
  }
  useEffect(() => { load() }, []) // eslint-disable-line
  return { ...s, reload: load }
}

export function Async({ s, children }) {
  if (s.loading && !s.data) return <p className="text-slate-500 p-6" role="status">Loading…</p>
  if (s.error) return (
    <div className="bg-red-50 text-red-700 rounded-xl p-4 text-sm" role="alert">
      {s.error} <button onClick={s.reload} className="underline ml-2 font-medium">Try again</button>
    </div>)
  return children(s.data)
}

export function useToast() {
  const [t, setT] = useState(null)
  const show = (text, bad) => { setT({ text, bad }); setTimeout(() => setT(null), 4000) }
  const el = t && <div role="status" className={`fixed bottom-4 right-4 z-50 px-4 py-2 rounded-xl text-sm shadow-lg text-white ${t.bad ? 'bg-red-600' : 'bg-slate-900'}`}>{t.text}</div>
  return [el, show]
}

const COLORS = {
  APPLIED: 'bg-blue-100 text-blue-800', SHORTLISTED: 'bg-amber-100 text-amber-800', INTERVIEW: 'bg-purple-100 text-purple-800',
  SELECTED: 'bg-green-100 text-green-800', REJECTED: 'bg-red-100 text-red-800', WITHDRAWN: 'bg-slate-200 text-slate-700',
  APPROVED: 'bg-green-100 text-green-800', PENDING: 'bg-amber-100 text-amber-800', CLOSED: 'bg-slate-200 text-slate-700',
  UPCOMING: 'bg-blue-100 text-blue-800', ONGOING: 'bg-green-100 text-green-800', COMPLETED: 'bg-slate-200 text-slate-700',
}
export const Badge = ({ s, children }) => (
  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${COLORS[s] || 'bg-slate-100 text-slate-700'}`}><span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />{children || s}</span>)

export const Card = ({ className = '', ...p }) => <div className={`rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${className}`} {...p} />
export const Btn = ({ kind = 'primary', className = '', ...p }) => (
  <button {...p} className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-100 disabled:cursor-not-allowed disabled:opacity-50 ${
    { primary: 'bg-indigo-600 text-white shadow-sm shadow-indigo-200 hover:-translate-y-0.5 hover:bg-indigo-700', ghost: 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50', danger: 'bg-red-600 text-white hover:bg-red-700', ok: 'bg-emerald-600 text-white hover:bg-emerald-700' }[kind]} ${className}`} />)
export const Input = ({ label, className = '', ...p }) => (
  <label className={`block text-sm font-medium text-slate-700 ${className}`}>{label}
    <input {...p} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100" /></label>)
export const Select = ({ label, options, className = '', ...p }) => (
  <label className={`block text-sm font-medium text-slate-700 ${className}`}>{label}
    <select {...p} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-slate-900 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100">
      {options.map((o) => <option key={o[0]} value={o[0]}>{o[1]}</option>)}</select></label>)
export const Title = ({ children, subtitle, right }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><p className="mb-1 text-[10px] font-bold uppercase tracking-[.2em] text-indigo-600">Placement workspace</p><h2 className="text-2xl font-bold tracking-tight text-slate-950">{children}</h2>{subtitle && <p className="mt-1.5 max-w-2xl text-sm text-slate-500">{subtitle}</p>}</div>{right}</div>)

export function Modal({ title, onClose, children, wide }) {
  useEffect(() => { const k = (e) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [onClose])
  return (
    <div className="fixed inset-0 z-40 bg-slate-900/50 flex items-start justify-center p-4 overflow-y-auto" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}
        className={`bg-white rounded-2xl p-6 w-full mt-8 ${wide ? 'max-w-2xl' : 'max-w-md'}`}>
        <div className="flex justify-between items-center mb-4"><h3 className="font-bold text-lg">{title}</h3>
          <button onClick={onClose} aria-label="Close" className="text-2xl leading-none text-slate-500">×</button></div>
        {children}
      </div>
    </div>)
}

export function Table({ cols, rows, empty = 'Nothing here yet.' }) {
  if (!rows?.length) return <Card className="text-slate-500 text-sm">{empty}</Card>
  return (
    <div className="bg-white border rounded-2xl overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50/80 text-[11px] uppercase tracking-wide text-slate-500"><tr>{cols.map((c) => <th key={c[0]} className="px-4 py-3 font-bold">{c[0]}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={r.id ?? i} className="border-t border-slate-100 transition-colors hover:bg-indigo-50/30">{cols.map((c) => <td key={c[0]} className="px-4 py-3.5 align-top">{c[1](r)}</td>)}</tr>)}</tbody>
      </table>
    </div>)
}

export const skillList = (s) => (s || '').split(',').map((x) => x.trim()).filter(Boolean)
export const daysLeft = (d) => Math.ceil((new Date(d) - new Date().setHours(0, 0, 0, 0)) / 864e5)
