import { useState } from 'react'
import { apiFetch } from '../../services/api'
import { Async, Badge, Btn, Card, Input, Select, Table, Title, skillList, useLoad, useToast } from '../../components/ui'

const num = (s) => { const m = String(s || '').replace(/,/g, '').match(/\d+(\.\d+)?/); return m ? +m[0] : null }

export function AdminOverview() {
  const s = useLoad(() => Promise.all([apiFetch('/admin/users?role=STUDENT'), apiFetch('/admin/applications'), apiFetch('/admin/jobs'), apiFetch('/admin/drives')]))
  return (
    <Async s={s}>{([students, apps, jobs, drives]) => {
      const placed = new Set(apps.filter((a) => a.status === 'SELECTED').map((a) => a.studentEmail || a.studentName)).size
      const pay = jobs.filter((j) => j.approvalStatus === 'APPROVED').map((j) => num(j.stipendOrSalary)).filter((x) => x != null)
      const kpi = [['Students placed', placed], ['Placement rate', students.length ? `${Math.round((placed / students.length) * 100)}%` : '0%'],
        ['Average pay listed', pay.length ? Math.round(pay.reduce((a, b) => a + b, 0) / pay.length).toLocaleString() : '-'], ['Highest pay listed', pay.length ? Math.max(...pay).toLocaleString() : '-'],
        ['Active drives', drives.filter((d) => d.status !== 'COMPLETED').length], ['Registered students', students.length]]
      const pipeline = [['Applied', apps.filter((a) => a.status === 'APPLIED').length, 'bg-blue-500'], ['Shortlisted', apps.filter((a) => a.status === 'SHORTLISTED').length, 'bg-amber-500'], ['Interviews', apps.filter((a) => a.status === 'INTERVIEW').length, 'bg-violet-500'], ['Offers', apps.filter((a) => a.status === 'SELECTED').length, 'bg-emerald-500']]
      const maxPipeline = Math.max(1, ...pipeline.map(([, value]) => value))
      const pendingJobs = jobs.filter((j) => j.approvalStatus === 'PENDING').length
      return (<>
        <Title subtitle="A live snapshot of student outcomes, hiring activity, and campus opportunities.">Placement overview</Title>
        <section className="relative mb-6 overflow-hidden rounded-3xl bg-[#111936] p-6 text-white shadow-xl shadow-indigo-950/10 sm:p-8">
          <div aria-hidden="true" className="absolute -right-12 -top-24 h-72 w-72 rounded-full border border-white/10" />
          <div className="relative flex flex-wrap items-end justify-between gap-5"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-teal-300">Placement command center</p><h2 className="mt-2 text-3xl font-bold tracking-tight">See the whole picture.</h2><p className="mt-2 max-w-xl text-sm leading-6 text-slate-300">Track outcomes and keep the placement cycle moving with one clear view of your campus.</p></div>
            <div className="flex gap-3"><div className="rounded-2xl border border-white/10 bg-white/[.06] px-4 py-3"><p className="text-2xl font-bold">{pendingJobs}</p><p className="text-xs text-slate-300">Jobs to review</p></div><div className="rounded-2xl border border-white/10 bg-white/[.06] px-4 py-3"><p className="text-2xl font-bold">{apps.length}</p><p className="text-xs text-slate-300">Applications</p></div></div>
          </div>
        </section>
        <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-3">{kpi.map(([l, v], index) => <Card key={l} className="relative overflow-hidden"><span className={`absolute inset-x-0 top-0 h-1 ${['bg-indigo-500', 'bg-emerald-500', 'bg-sky-500', 'bg-violet-500', 'bg-amber-500', 'bg-slate-400'][index]}`} /><p className="text-3xl font-bold tracking-tight">{v}</p><p className="mt-1 text-sm text-slate-500">{l}</p></Card>)}</div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Card><div className="mb-5"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-indigo-600">Candidate journey</p><h3 className="mt-1 text-lg font-bold">Application pipeline</h3></div>
            <div className="space-y-4">{pipeline.map(([label, value, color]) => <div key={label}><div className="mb-1.5 flex justify-between text-sm"><span className="font-medium text-slate-700">{label}</span><b>{value}</b></div><div className="h-2.5 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${color} transition-all duration-700`} style={{ width: `${(value / maxPipeline) * 100}%` }} /></div></div>)}</div>
          </Card>
          <Card><div className="mb-5"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-indigo-600">Campus activity</p><h3 className="mt-1 text-lg font-bold">Drives at a glance</h3></div>
            <div className="space-y-3">{[['Upcoming', drives.filter((d) => d.status === 'UPCOMING').length, 'bg-blue-500'], ['Ongoing', drives.filter((d) => d.status === 'ONGOING').length, 'bg-emerald-500'], ['Completed', drives.filter((d) => d.status === 'COMPLETED').length, 'bg-slate-400']].map(([label, value, color]) => <div key={label} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3"><span className="flex items-center gap-2 text-sm font-medium"><span className={`h-2.5 w-2.5 rounded-full ${color}`} />{label}</span><span className="text-lg font-bold">{value}</span></div>)}</div>
            <p className="mt-4 text-xs leading-5 text-slate-500">Pay figures use the first number in each approved job's stipend or salary text, as entered by recruiters.</p>
          </Card>
        </div>
      </>)
    }}</Async>)
}

export function AdminStudents() {
  const s = useLoad(() => apiFetch('/admin/users?role=STUDENT'))
  return <Async s={s}>{(rows) => (<><Title>Students</Title>
    <Table rows={rows} empty="No students have registered yet." cols={[['Name', (r) => <><b>{r.name}</b><br /><span className="text-slate-500">{r.email}</span></>], ['Branch', (r) => r.branch || '-'], ['CGPA', (r) => r.cgpa ?? '-'], ['Backlogs', (r) => r.backlogs ?? '-'],
      ['Skills', (r) => <div className="flex flex-wrap gap-1">{skillList(r.skills).map((k) => <span key={k} className="px-1.5 border rounded text-xs">{k}</span>)}</div>]]} /></>)}</Async>
}

export function AdminRecruiters() {
  const s = useLoad(() => apiFetch('/admin/users?role=RECRUITER'))
  const [toast, show] = useToast()
  const verify = (r) => apiFetch(`/admin/recruiters/${r.id}/verify`, { method: 'PUT' }).then(() => { show(`${r.name} verified`); s.reload() }).catch((e) => show(e.message, true))
  return <Async s={s}>{(rows) => (<>{toast}<Title>Recruiters</Title>
    <Table rows={rows} empty="No recruiters have registered yet." cols={[['Name', (r) => <><b>{r.name}</b><br /><span className="text-slate-500">{r.email}</span></>], ['Company', (r) => r.companyName || '-'],
      ['Status', (r) => (r.verified || r.status === 'ACTIVE') ? <Badge s="APPROVED">Verified</Badge> : <Badge s="PENDING">Pending approval</Badge>],
      ['', (r) => !(r.verified || r.status === 'ACTIVE') && <Btn kind="ok" onClick={() => verify(r)}>Verify</Btn>]]} /></>)}</Async>
}

export function AdminJobs() {
  const s = useLoad(() => apiFetch('/admin/jobs'))
  const [toast, show] = useToast()
  const setStatus = (j, st) => apiFetch(`/admin/jobs/${j.id}/status?status=${st}`, { method: 'PUT' }).then(() => { show(`${j.title}: ${st.toLowerCase()}`); s.reload() }).catch((e) => show(e.message, true))
  return <Async s={s}>{(rows) => (<>{toast}<Title>Jobs and eligibility</Title>
    <Table rows={rows} empty="No jobs have been posted yet." cols={[['Job', (r) => <><b>{r.title}</b><br /><span className="text-slate-500">{r.company} · {r.location}</span></>],
      ['Eligibility', (r) => <span className="text-xs">CGPA {r.minCgpa}+<br />{r.allowedBranches}<br />Max {r.maxBacklogs} backlogs</span>], ['Closes', (r) => r.closingDate], ['Status', (r) => <Badge s={r.approvalStatus} />],
      ['Actions', (r) => <div className="flex gap-1.5">{r.approvalStatus !== 'APPROVED' && <Btn kind="ok" onClick={() => setStatus(r, 'APPROVED')}>Approve</Btn>}
        {r.approvalStatus !== 'REJECTED' && <Btn kind="danger" onClick={() => setStatus(r, 'REJECTED')}>Reject</Btn>}
        {r.approvalStatus === 'APPROVED' && <Btn kind="ghost" onClick={() => setStatus(r, 'CLOSED')}>Close</Btn>}</div>]]} /></>)}</Async>
}

export function AdminDrives() {
  const s = useLoad(() => apiFetch('/admin/drives'))
  const blank = { driveName: '', companyName: '', driveDate: '', minCgpa: 6, eligibleBranches: '', status: 'UPCOMING' }
  const [f, setF] = useState(blank)
  const [toast, show] = useToast()
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const create = (e) => { e.preventDefault()
    apiFetch('/admin/drives', { method: 'POST', body: { ...f, minCgpa: +f.minCgpa } }).then(() => { show('Drive created'); setF(blank); s.reload() }).catch((er) => show(er.message, true)) }
  return (<>{toast}<Title>Placement drives</Title>
    <Card className="mb-5"><form onSubmit={create} className="grid sm:grid-cols-3 gap-3 items-end">
      <Input label="Drive name" value={f.driveName} onChange={set('driveName')} required /><Input label="Company" value={f.companyName} onChange={set('companyName')} required />
      <Input label="Date" type="date" value={f.driveDate} onChange={set('driveDate')} required /><Input label="Minimum CGPA" type="number" step="0.1" value={f.minCgpa} onChange={set('minCgpa')} required />
      <Input label="Eligible branches" value={f.eligibleBranches} onChange={set('eligibleBranches')} placeholder="CSE, IT" required />
      <Select label="Status" value={f.status} onChange={set('status')} options={[['UPCOMING', 'Upcoming'], ['ONGOING', 'Ongoing'], ['COMPLETED', 'Completed']]} />
      <div><Btn>Create drive</Btn></div></form></Card>
    <Async s={s}>{(rows) => <Table rows={rows} empty="No drives yet. Create the first one above." cols={[['Drive', (r) => <b>{r.driveName}</b>], ['Company', (r) => r.companyName], ['Date', (r) => r.driveDate], ['Min CGPA', (r) => r.minCgpa], ['Branches', (r) => r.eligibleBranches], ['Status', (r) => <Badge s={r.status} />]]} />}</Async></>)
}

export function AdminApplications() {
  const s = useLoad(() => apiFetch('/admin/applications'))
  return <Async s={s}>{(rows) => (<><Title>All applications</Title>
    <Table rows={rows} empty="No applications yet." cols={[['Student', (r) => <><b>{r.studentName}</b><br /><span className="text-slate-500">{r.studentEmail}</span></>], ['Job', (r) => <>{r.jobTitle}<br /><span className="text-slate-500">{r.company}</span></>], ['Match', (r) => `${r.matchScore}%`], ['Status', (r) => <Badge s={r.status} />]]} /></>)}</Async>
}

export function AdminBroadcast() {
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [toast, show] = useToast()
  const send = (e) => { e.preventDefault(); setBusy(true)
    apiFetch('/admin/notifications', { method: 'POST', body: { message: message.trim() } }).then(() => { show('Sent to all students'); setMessage('') }).catch((er) => show(er.message, true)).finally(() => setBusy(false)) }
  return (<>{toast}<Title>Broadcast</Title>
    <Card><form onSubmit={send} className="space-y-3">
      <label className="block text-sm text-slate-600">Announcement for all students. It scrolls in their notification bar.
        <textarea className="mt-1 w-full border rounded-lg p-2 text-slate-900" rows={3} value={message} onChange={(e) => setMessage(e.target.value)} required maxLength={500} /></label>
      <Btn disabled={busy || !message.trim()}>{busy ? 'Sending…' : 'Send announcement'}</Btn></form></Card></>)
}
