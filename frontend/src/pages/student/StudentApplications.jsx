import { apiFetch } from '../../services/api'
import { Async, Badge, Btn, Card, Title, useLoad, useToast } from '../../components/ui'

const ACTIVE = ['APPLIED', 'SHORTLISTED', 'INTERVIEW']

export default function StudentApplications() {
  const s = useLoad(() => apiFetch('/applications/me'))
  const [toast, show] = useToast()
  const withdraw = (a) => {
    if (!window.confirm(`Withdraw your application to ${a.company}?`)) return
    apiFetch(`/applications/${a.id}/withdraw`, { method: 'PUT' }).then(() => { show('Application withdrawn'); s.reload() }).catch((e) => show(e.message, true))
  }
  return (
    <Async s={s}>{(apps) => (<>
      {toast}
      <Title subtitle="Follow every application from submission through the recruiter’s decision.">My applications</Title>
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ['All applications', apps.length, 'bg-indigo-500'],
          ['In review', apps.filter((a) => ['APPLIED', 'SHORTLISTED'].includes(a.status)).length, 'bg-amber-500'],
          ['Interviews', apps.filter((a) => a.status === 'INTERVIEW').length, 'bg-violet-500'],
          ['Offers', apps.filter((a) => a.status === 'SELECTED').length, 'bg-emerald-500'],
        ].map(([label, value, color]) => <Card key={label} className="flex items-center gap-3 p-4 sm:p-5"><span className={`h-10 w-1.5 rounded-full ${color}`} /><div><p className="text-2xl font-bold tracking-tight">{value}</p><p className="text-xs text-slate-500">{label}</p></div></Card>)}
      </div>
      {apps.length === 0 && <Card className="text-slate-500 text-sm">You have not applied anywhere yet. Open Find jobs to start.</Card>}
      <div className="space-y-3">
        {apps.map((a) => (
          <Card key={a.id} className="overflow-hidden">
            <div className="flex justify-between gap-3 flex-wrap">
              <div><p className="text-[10px] font-bold uppercase tracking-[.16em] text-indigo-600">{a.company}</p><h3 className="mt-1 text-lg font-bold tracking-tight">{a.jobTitle}</h3><p className="mt-1 text-sm text-slate-500">Skills match: {a.matchScore}%</p></div>
              <div className="flex items-center gap-3"><Badge s={a.status} />
                {ACTIVE.includes(a.status) && <Btn kind="ghost" onClick={() => withdraw(a)}>Withdraw</Btn>}</div>
            </div>
            <div className="mt-5">
              {a.status === 'REJECTED' || a.status === 'WITHDRAWN' ? (
                <div className={`rounded-xl px-4 py-3 text-xs font-medium ${a.status === 'REJECTED' ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-slate-600'}`}>{a.status === 'REJECTED' ? 'This application is closed' : 'You withdrew this application'}</div>
              ) : (
                <div className="grid grid-cols-4 gap-2" aria-label={`Application progress: ${a.status.toLowerCase()}`}>
                  {['APPLIED', 'SHORTLISTED', 'INTERVIEW', 'SELECTED'].map((step, index) => {
                    const current = ['APPLIED', 'SHORTLISTED', 'INTERVIEW', 'SELECTED'].indexOf(a.status)
                    const complete = index <= current
                    return <div key={step}><div className={`h-1.5 rounded-full transition-colors ${complete ? 'bg-indigo-500' : 'bg-slate-100'}`} /><p className={`mt-2 text-[10px] font-semibold sm:text-xs ${complete ? 'text-indigo-700' : 'text-slate-400'}`}>{['Applied', 'Review', 'Interview', 'Decision'][index]}</p></div>
                  })}
                </div>
              )}
            </div>
            {a.recruiterMessage && <p className="mt-3 text-sm bg-indigo-50 text-indigo-900 rounded-lg p-3"><b>Message from recruiter:</b> {a.recruiterMessage}</p>}
            {a.status === 'REJECTED' && a.rejectionReason && <p className="mt-3 text-sm bg-red-50 text-red-800 rounded-lg p-3"><b>Reason:</b> {a.rejectionReason}</p>}
          </Card>))}
      </div>
    </>)}</Async>)
}
