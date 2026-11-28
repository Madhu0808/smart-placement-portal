import { useState } from 'react'
import { apiFetch, apiUrl } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { Async, Badge, Btn, Card, Input, Modal, Select, Title, skillList, useLoad, useToast } from '../../components/ui'

const today = () => new Date().toISOString().slice(0, 10)
const EMPTY = { title: '', company: '', experience: '', description: '', allSkills: '', highlightedSkills: '', stipendOrSalary: '', location: '', jobType: 'INTERNSHIP', postedDate: today(), closingDate: '', openings: 1, minCgpa: 6, allowedBranches: '', maxBacklogs: 0 }
const ACTIONS = [['SHORTLISTED', 'Shortlist', 'ghost'], ['INTERVIEW', 'Schedule interview', 'ghost'], ['SELECTED', 'Select / hire', 'ok'], ['REJECTED', 'Reject', 'danger']]
const HINT = { SHORTLISTED: 'Optional note, e.g. what happens next', INTERVIEW: 'Interview date, time and link', SELECTED: 'Offer details', REJECTED: '' }

const resolveResumeUrl = (url) => {
  if (!url) return ''
  const path = url.startsWith('http://') || url.startsWith('https://')
    ? new URL(url).pathname
    : url
  if (path.startsWith('/api/')) return apiUrl(path.slice('/api'.length))
  if (path.startsWith('/')) return path
  return apiUrl(`/resumes/${encodeURIComponent(path)}`)
}

export default function RecruiterDashboard() {
  const { user } = useAuth()
  const s = useLoad(() => Promise.all([apiFetch('/recruiter/jobs'), apiFetch('/recruiter/applications')]))
  const [modal, setModal] = useState(null) // 'post' | 'stats' | 'jobs' | { app, status }
  const [toast, show] = useToast()
  const done = (msg) => { setModal(null); show(msg); s.reload() }

  const handleDeleteJob = (job) => {
    if (!window.confirm(`Delete "${job.title}"? Students will no longer see or apply to this job.`)) return
    apiFetch(`/recruiter/jobs/${job.id}`, { method: 'DELETE' })
      .then(() => { show('Job deleted'); s.reload() })
      .catch((er) => show(er.message, true))
  }

  return (
    <Async s={s}>{([jobs, apps]) => {
      const n = (st) => apps.filter((a) => st.includes(a.status)).length
      const kpi = [
        ['Total jobs posted', jobs.length],
        ['Active applicants', n(['APPLIED', 'SHORTLISTED', 'INTERVIEW'])],
        ['Interviews scheduled', n(['INTERVIEW'])],
        ['Successfully hired', n(['SELECTED'])],
      ]
      return (<>
        {toast}
        <Title subtitle="Your hiring activity, applicant pipeline, and posted roles in one view."
          right={
            <div className="flex flex-wrap gap-2">
              <Btn kind="ghost" onClick={() => setModal('jobs')}>Posted jobs ({jobs.length})</Btn>
              <Btn kind="ghost" onClick={() => setModal('stats')}>Placement stats</Btn>
              <Btn onClick={() => setModal('post')}>Post a job</Btn>
            </div>
          }
        >
          Recruiter dashboard
        </Title>

        <section className="relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-[#202552] p-6 text-white shadow-xl shadow-indigo-950/10 sm:p-7">
          <div aria-hidden="true" className="absolute -right-10 -top-20 h-64 w-64 rounded-full border border-white/10" />
          <div className="relative flex flex-wrap items-end justify-between gap-5">
            <div><p className="text-xs font-bold uppercase tracking-[.2em] text-indigo-200">Recruiter workspace</p><h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">Build your next great team{user?.name ? `, ${user.name.split(' ')[0]}` : ''}.</h2><p className="mt-2 max-w-xl text-sm leading-6 text-indigo-100">Review candidates, keep decisions moving, and make every opportunity count.</p></div>
            <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur"><p className="text-2xl font-bold">{n(['APPLIED', 'SHORTLISTED', 'INTERVIEW'])}</p><p className="text-xs text-indigo-100">Candidates in progress</p></div>
          </div>
        </section>

        <div className="mb-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {kpi.map(([l, v], i) => <Card key={l} className="relative overflow-hidden"><span className={`absolute inset-x-0 top-0 h-1 ${['bg-indigo-500', 'bg-cyan-500', 'bg-violet-500', 'bg-emerald-500'][i]}`} /><p className="text-3xl font-bold tracking-tight">{v}</p><p className="mt-1 text-sm text-slate-500">{l}</p></Card>)}
        </div>

        <div className="mb-3 flex items-end justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-indigo-600">Hiring pipeline</p><h3 className="mt-1 text-lg font-bold tracking-tight">Applicant activity</h3></div><span className="text-xs text-slate-500">{apps.length} total applicants</span></div>
        {apps.length === 0 && <Card className="text-slate-500 text-sm mb-6">No applications yet. Students can apply once an admin approves your job.</Card>}
        <div className="space-y-3 mb-8">
          {apps.map((a) => {
            const open = ['APPLIED', 'SHORTLISTED', 'INTERVIEW'].includes(a.status)
            return (
              <Card key={a.id}>
                <div className="flex justify-between gap-3 flex-wrap">
                  <div>
                    <p className="font-bold">{a.studentName} <span className="font-normal text-sm text-slate-500">{a.studentEmail}</span></p>
                    <p className="text-sm text-slate-500">
                      {a.jobTitle} · Match {a.matchScore}%{' '}
                      {a.resumeUrl
                        ? <a className="text-indigo-600 underline ml-2" href={resolveResumeUrl(a.resumeUrl)} target="_blank" rel="noreferrer noopener">View resume</a>
                        : <span className="ml-2">No resume</span>}
                    </p>
                  </div>
                  <Badge s={a.status} />
                </div>
                {a.recruiterMessage && <p className="text-sm mt-2 text-slate-600">Sent: {a.recruiterMessage}</p>}
                {a.rejectionReason && <p className="text-sm mt-2 text-red-700">Reason: {a.rejectionReason}</p>}
                {open && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {ACTIONS.filter(([st]) => st !== a.status).map(([st, label, kind]) => (
                      <Btn key={st} kind={kind} onClick={() => setModal({ app: a, status: st })}>{label}</Btn>
                    ))}
                  </div>
                )}
              </Card>
            )
          })}
        </div>

        {modal === 'jobs' && <ManageJobsModal jobs={jobs} apps={apps} onDelete={handleDeleteJob} onClose={() => setModal(null)} />}
        {modal === 'post' && <PostJob onClose={() => setModal(null)} onDone={() => done('Job submitted for admin approval')} />}
        {modal === 'stats' && <Stats jobs={jobs} apps={apps} onClose={() => setModal(null)} />}
        {modal?.app && <StatusModal {...modal} onClose={() => setModal(null)} onDone={() => done('Applicant notified')} />}
      </>)
    }}</Async>)
}

function ManageJobsModal({ jobs, apps, onDelete, onClose }) {
  return (
    <Modal title="Manage posted jobs" onClose={onClose} wide>
      {jobs.length === 0 ? (
        <p className="text-sm text-slate-500">You have not posted any jobs yet.</p>
      ) : (
        <div className="space-y-3">
          {jobs.map((j) => {
            const jobApps = apps.filter((a) => a.jobId === j.id)
            const hiredCount = jobApps.filter((a) => a.status === 'SELECTED').length
            return (
              <div key={j.id} className="border rounded-lg p-3 flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <div className="flex items-center gap-2">
                    <b>{j.title}</b>
                    <Badge s={j.approvalStatus} />
                  </div>
                  <p className="text-sm text-slate-500 mt-0.5">
                    {j.location} · closes {j.closingDate} · {jobApps.length} applicants · <b>{hiredCount}/{j.openings} hired</b>
                  </p>
                  {j.approvalStatus === 'PENDING' && (
                    <p className="text-xs text-amber-700 mt-1">Waiting for admin approval before students can see it.</p>
                  )}
                </div>
                <Btn kind="danger" onClick={() => onDelete(j)}>Delete job</Btn>
              </div>
            )
          })}
        </div>
      )}
      <div className="mt-4 flex justify-end">
        <Btn kind="ghost" onClick={onClose}>Close</Btn>
      </div>
    </Modal>
  )
}

function StatusModal({ app, status, onClose, onDone }) {
  const [text, setText] = useState('')
  const [err, setErr] = useState('')
  const reject = status === 'REJECTED'
  const submit = (e) => {
    e.preventDefault()
    if (reject && !text.trim()) return setErr('Enter a reason. The student will see it.')
    apiFetch(`/recruiter/applications/${app.id}/status`, { method: 'PUT', body: reject ? { status, rejectionReason: text.trim() } : { status, recruiterMessage: text.trim() } })
      .then(onDone).catch((er) => setErr(er.message))
  }
  return (
    <Modal title={`${ACTIONS.find((x) => x[0] === status)[1]}: ${app.studentName}`} onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <label className="block text-sm text-slate-600">{reject ? 'Rejection reason (required)' : 'Message to the student'}
          <textarea className="mt-1 w-full border rounded-lg p-2 text-slate-900" rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder={HINT[status]} autoFocus /></label>
        {err && <p className="text-red-600 text-sm" role="alert">{err}</p>}
        <div className="flex justify-end gap-2"><Btn type="button" kind="ghost" onClick={onClose}>Cancel</Btn><Btn kind={reject ? 'danger' : 'primary'}>Confirm and notify</Btn></div>
      </form>
    </Modal>)
}

function PostJob({ onClose, onDone }) {
  const [f, setF] = useState(EMPTY)
  const [err, setErr] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const all = skillList(f.allSkills), core = skillList(f.highlightedSkills).filter((k) => all.includes(k))
  const toggle = (k) => setF({ ...f, highlightedSkills: (core.includes(k) ? core.filter((x) => x !== k) : core.length < 3 ? [...core, k] : core).join(', ') })
  const submit = (e) => {
    e.preventDefault()
    if (core.length < 2) return setErr('Pick 2 or 3 must-have skills from the skills list.')
    if (f.closingDate < f.postedDate) return setErr('Closing date must be after the posted date.')
    apiFetch('/recruiter/jobs', { method: 'POST', body: { ...f, highlightedSkills: core.join(', '), openings: +f.openings, minCgpa: +f.minCgpa, maxBacklogs: +f.maxBacklogs } })
      .then(onDone).catch((er) => setErr(er.message))
  }
  return (
    <Modal title="Post a job" onClose={onClose} wide>
      <form onSubmit={submit} className="grid sm:grid-cols-2 gap-3">
        <Input label="Position" value={f.title} onChange={set('title')} required />
        <Input label="Company" value={f.company} onChange={set('company')} required />
        <Input label="Experience" value={f.experience} onChange={set('experience')} placeholder="Freshers" required />
        <Select label="Job type" value={f.jobType} onChange={set('jobType')} options={[['INTERNSHIP', 'Internship'], ['FULL_TIME', 'Full time']]} />
        <label className="sm:col-span-2 block text-sm text-slate-600">Description
          <textarea className="mt-1 w-full border rounded-lg p-2 text-slate-900" rows={3} value={f.description} onChange={set('description')} required /></label>
        <Input className="sm:col-span-2" label="All skills (comma separated)" value={f.allSkills} onChange={set('allSkills')} placeholder="Java, SQL, Spring Boot, Git" required />
        <div className="sm:col-span-2 text-sm"><p className="text-slate-600">Must-have skills ({core.length}/3). Click to select 2 or 3.</p>
          <div className="flex flex-wrap gap-1.5 mt-1">{all.length === 0 && <span className="text-slate-400">Add skills above first.</span>}
            {all.map((k) => <button type="button" key={k} aria-pressed={core.includes(k)} onClick={() => toggle(k)} className={`px-2 py-0.5 rounded-md text-xs border ${core.includes(k) ? 'bg-indigo-600 text-white border-indigo-600' : ''}`}>{k}</button>)}</div></div>
        <Input label="Stipend / salary" value={f.stipendOrSalary} onChange={set('stipendOrSalary')} placeholder="₹25,000 per month" required />
        <Input label="Location" value={f.location} onChange={set('location')} required />
        <Input label="Posted date" type="date" value={f.postedDate} onChange={set('postedDate')} required />
        <Input label="Closing date" type="date" value={f.closingDate} onChange={set('closingDate')} required />
        <Input label="Openings" type="number" min="1" value={f.openings} onChange={set('openings')} required />
        <Input label="Minimum CGPA" type="number" step="0.1" min="0" max="10" value={f.minCgpa} onChange={set('minCgpa')} required />
        <Input label="Allowed branches" value={f.allowedBranches} onChange={set('allowedBranches')} placeholder="CSE, IT" required />
        <Input label="Max backlogs" type="number" min="0" value={f.maxBacklogs} onChange={set('maxBacklogs')} required />
        {err && <p className="sm:col-span-2 text-red-600 text-sm" role="alert">{err}</p>}
        <div className="sm:col-span-2 flex justify-end gap-2"><Btn type="button" kind="ghost" onClick={onClose}>Cancel</Btn><Btn>Submit for approval</Btn></div>
      </form>
    </Modal>)
}

function Stats({ jobs, apps, onClose }) {
  const rows = [['SHORTLISTED', 'bg-amber-500'], ['INTERVIEW', 'bg-purple-500'], ['SELECTED', 'bg-green-500'], ['REJECTED', 'bg-red-500']]
  const max = Math.max(1, ...rows.map(([s]) => apps.filter((a) => a.status === s).length))
  const labels = { SHORTLISTED: 'Shortlisted', INTERVIEW: 'Interviewed', SELECTED: 'Hired', REJECTED: 'Rejected' }
  return (
    <Modal title="Placement stats" onClose={onClose} wide>
      <div className="space-y-2">{rows.map(([s, c]) => { const v = apps.filter((a) => a.status === s).length
        return <div key={s} className="flex items-center gap-3 text-sm"><span className="w-24">{labels[s]}</span><div className="flex-1 bg-slate-100 rounded h-5"><div className={`${c} h-5 rounded`} style={{ width: `${(v / max) * 100}%` }} /></div><b className="w-6 text-right">{v}</b></div> })}</div>
      <h4 className="font-bold mt-5 mb-2 text-sm">By job</h4>
      <table className="w-full text-sm"><thead><tr className="text-left text-slate-500"><th>Job</th><th>Applied</th><th>Shortlisted</th><th>Interview</th><th>Hired</th><th>Rejected</th></tr></thead>
        <tbody>{jobs.map((j) => { const c = (s) => apps.filter((a) => a.jobId === j.id && a.status === s).length
          return <tr key={j.id} className="border-t"><td className="py-1.5">{j.title}</td>{['APPLIED', 'SHORTLISTED', 'INTERVIEW', 'SELECTED', 'REJECTED'].map((s) => <td key={s}>{c(s)}</td>)}</tr> })}</tbody></table>
    </Modal>)
}
