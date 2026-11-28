import { useState } from 'react'
import { apiFetch } from '../../services/api'
import { Async, Badge, Btn, Card, Input, Modal, Select, Title, daysLeft, skillList, useLoad, useToast } from '../../components/ui'

export default function StudentJobs() {
  const s = useLoad(() => Promise.all([apiFetch('/jobs'), apiFetch('/applications/me'), apiFetch('/users/me')]))
  const [f, setF] = useState({ q: '', loc: '', role: '', type: '', match: false })
  const [gap, setGap] = useState(null)
  const [toast, show] = useToast()
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const openGap = (job) => {
    setGap({ job, loading: true })
    apiFetch(`/jobs/${job.id}/skill-gap`).then((data) => setGap({ job, data })).catch((e) => setGap({ job, error: e.message }))
  }
  const apply = (job) => apiFetch(`/jobs/${job.id}/apply`, { method: 'POST' })
    .then(() => { show(`Applied to ${job.title}`); s.reload() }).catch((e) => show(e.message, true))

  return (
    <Async s={s}>{([jobs, apps, me]) => {
      const applied = new Set(apps.filter((a) => a.status !== 'WITHDRAWN').map((a) => a.jobId))
      const has = (a, b) => (a || '').toLowerCase().includes((b || '').toLowerCase())
      const list = jobs.filter((j) => j.approvalStatus === 'APPROVED')
        .filter((j) => !f.q || [j.title, j.company, j.description, j.allSkills].some((x) => has(x, f.q)))
        .filter((j) => has(j.location, f.loc) && has(j.title, f.role) && (!f.type || j.jobType === f.type))
        .filter((j) => !f.match || ((!me.preferredRole || has(j.title, me.preferredRole)) && (!me.preferredLocation || has(j.location, me.preferredLocation)) && (!me.preferredJobType || j.jobType === me.preferredJobType)))
      return (<>
        {toast}
        <section className="relative mb-7 overflow-hidden rounded-3xl bg-[#111936] p-6 text-white shadow-xl shadow-indigo-950/10 sm:p-8">
          <div aria-hidden="true" className="absolute -right-12 -top-24 h-72 w-72 rounded-full border border-white/10" />
          <div aria-hidden="true" className="absolute -right-2 -top-12 h-52 w-52 rounded-full border border-teal-300/15" />
          <div className="relative grid gap-7 lg:grid-cols-[1.2fr_.8fr] lg:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.2em] text-teal-300">Your opportunity board</p>
              <h1 className="mt-3 max-w-xl text-3xl font-bold leading-tight tracking-tight sm:text-4xl">Make your next move.</h1>
              <p className="mt-3 max-w-lg text-sm leading-6 text-slate-300">Explore roles, see how your skills line up, and find the opportunity that fits your next step.</p>
            </div>
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {[[jobs.filter((j) => j.approvalStatus === 'APPROVED').length, 'Open roles'], [apps.length, 'Applications'], [list.length, 'Showing now']].map(([value, label]) => (
                <div key={label} className="rounded-2xl border border-white/10 bg-white/[.06] p-3 backdrop-blur sm:p-4"><p className="text-2xl font-bold sm:text-3xl">{value}</p><p className="mt-1 text-[11px] leading-4 text-slate-300 sm:text-xs">{label}</p></div>
              ))}
            </div>
          </div>
        </section>
        <Title subtitle="Filter by role, location, or skills. Your skill analysis updates for each opportunity." >Explore opportunities</Title>
        <Card className="mb-5 grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Input label="Search" value={f.q} onChange={set('q')} placeholder="Keyword, company, skill" />
          <Input label="Location" value={f.loc} onChange={set('loc')} />
          <Input label="Job role" value={f.role} onChange={set('role')} />
          <Select label="Job type" value={f.type} onChange={set('type')} options={[['', 'All'], ['INTERNSHIP', 'Internship'], ['FULL_TIME', 'Full time']]} />
          <label className="flex items-center gap-2 text-sm pb-2"><input type="checkbox" checked={f.match} onChange={(e) => setF({ ...f, match: e.target.checked })} /> Match my profile preferences</label>
        </Card>
        {list.length === 0 && <Card className="text-slate-500 text-sm">No jobs match these filters. Clear a filter or turn off profile matching.</Card>}
        <div className="grid gap-4 lg:grid-cols-2">
          {list.map((j) => {
            const dl = daysLeft(j.closingDate), over = dl < 0
            const core = new Set(skillList(j.highlightedSkills).map((x) => x.toLowerCase()))
            return (
              <Card key={j.id}>
                <div className="flex justify-between gap-2">
                  <div><h3 className="font-bold">{j.title}</h3><p className="text-sm text-slate-500">{j.company} · {j.location} · {j.jobType === 'FULL_TIME' ? 'Full time' : 'Internship'}</p></div>
                  <div className="text-right space-y-1">
                    {!over && dl <= 3 && <Badge s="REJECTED">Closing soon</Badge>}
                    <div><Badge s={over ? 'CLOSED' : 'APPROVED'}>{over ? 'Closed' : 'Open'}</Badge></div>
                  </div>
                </div>
                <p className="text-sm mt-2 text-slate-700">{j.description}</p>
                <p className="text-sm mt-2"><b>{j.stipendOrSalary}</b> · {j.experience} · {j.openings} openings · Closes {j.closingDate}</p>
                <p className="text-xs text-slate-500 mt-1">Needs CGPA {j.minCgpa}+, {j.allowedBranches}, max {j.maxBacklogs} backlogs</p>
                <div className="flex flex-wrap gap-1.5 mt-3" aria-label="Skills">
                  {skillList(j.allSkills).map((k) => core.has(k.toLowerCase())
                    ? <span key={k} className="px-2 py-0.5 rounded-md text-xs font-semibold bg-indigo-600 text-white" title="Must-have skill">{k}</span>
                    : <span key={k} className="px-2 py-0.5 rounded-md text-xs border text-slate-600">{k}</span>)}
                </div>
                <p className="text-xs text-slate-500 mt-1">Filled tags are must-have skills.</p>
                <div className="flex gap-2 mt-4">
                  <Btn kind="ghost" onClick={() => openGap(j)}>Analyze skill gap</Btn>
                  <Btn disabled={over || applied.has(j.id)} onClick={() => apply(j)}>{applied.has(j.id) ? 'Applied' : 'Apply now'}</Btn>
                </div>
              </Card>)
          })}
        </div>
        {gap && <GapModal gap={gap} onClose={() => setGap(null)} />}
      </>)
    }}</Async>)
}

function GapModal({ gap: { job, data, loading, error }, onClose }) {
  const Chips = ({ items, cls }) => items?.length ? <div className="flex flex-wrap gap-1.5 mt-1">{items.map((k) => <span key={k} className={`px-2 py-0.5 rounded-md text-xs ${cls}`}>{k}</span>)}</div> : <p className="text-xs text-slate-400 mt-1">None</p>
  return (
    <Modal title={`Skill gap: ${job.title}`} onClose={onClose} wide>
      {loading && <p className="text-slate-500">Analyzing…</p>}
      {error && <p className="text-red-600 text-sm" role="alert">{error}</p>}
      {data && (<div className="space-y-4 text-sm">
        <div><div className="flex justify-between mb-1"><span>Readiness at {data.company}</span><b>{data.matchPercentage}%</b></div>
          <div className="h-3 bg-slate-100 rounded-full overflow-hidden" role="progressbar" aria-valuenow={data.matchPercentage} aria-valuemin={0} aria-valuemax={100}>
            <div className={`h-full ${data.matchPercentage >= 70 ? 'bg-green-500' : data.matchPercentage >= 40 ? 'bg-amber-500' : 'bg-red-500'}`} style={{ width: `${data.matchPercentage}%` }} /></div>
          <p className="text-xs text-slate-500 mt-1">Must-have skills count more than secondary skills.</p></div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div><b>Must-have skills you have</b><Chips items={data.matchedCoreSkills} cls="bg-green-100 text-green-800" /></div>
          <div><b>Must-have skills to learn</b><Chips items={data.missingCoreSkills} cls="bg-red-100 text-red-800" /></div>
          <div><b>Other skills you have</b><Chips items={data.matchedOtherSkills} cls="bg-green-50 text-green-700" /></div>
          <div><b>Other skills to learn</b><Chips items={data.missingOtherSkills} cls="bg-amber-100 text-amber-800" /></div>
        </div>
        <div><b>Learning roadmap</b>
          {data.learningRoadmap?.length ? <ol className="list-decimal ml-5 mt-1 space-y-1">{data.learningRoadmap.map((r, i) => <li key={i}>{r}</li>)}</ol>
            : <p className="text-slate-500 mt-1">You already cover this role's skills.</p>}</div>
      </div>)}
    </Modal>)
}
