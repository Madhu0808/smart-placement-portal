const features = [
  ['01', 'Explore opportunities', 'Find roles that fit your skills and goals.'],
  ['02', 'Track every application', 'Know what is happening at each step.'],
  ['03', 'Meet the right people', 'Keep students, recruiters, and campus teams in sync.'],
]

export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-2">
      <aside className="relative hidden min-h-screen overflow-hidden bg-[#111936] px-12 py-10 text-white lg:flex lg:flex-col xl:px-16">
        <div aria-hidden="true" className="absolute inset-0 opacity-70 [background:radial-gradient(circle_at_18%_18%,rgba(99,102,241,.34),transparent_34%),radial-gradient(circle_at_85%_78%,rgba(20,184,166,.2),transparent_32%)]" />
        <div aria-hidden="true" className="absolute -right-28 top-1/4 h-96 w-96 rounded-full border border-white/10" />
        <div aria-hidden="true" className="absolute -right-12 top-[31%] h-64 w-64 rounded-full border border-white/10" />

        <div className="relative flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-500 text-lg font-black shadow-lg shadow-indigo-950/30">P</div>
          <div>
            <p className="font-bold tracking-wide">Placement Portal</p>
            <p className="text-xs text-indigo-200">Campus careers, connected</p>
          </div>
        </div>

        <div className="relative my-auto max-w-xl py-16">
          <p className="mb-5 text-xs font-bold uppercase tracking-[0.24em] text-teal-300">Your next chapter starts here</p>
          <h2 className="max-w-lg text-4xl font-bold leading-tight tracking-tight xl:text-5xl">Bring your campus career journey into focus.</h2>
          <p className="mt-5 max-w-md text-base leading-7 text-slate-300">One place to discover opportunities, understand your fit, and keep every application moving.</p>

          <div className="mt-10 space-y-3">
            {features.map(([number, heading, detail]) => (
              <div key={number} className="flex items-start gap-4 rounded-2xl border border-white/10 bg-white/[0.045] p-4 backdrop-blur-sm">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-400/15 text-xs font-bold text-indigo-200">{number}</span>
                <div>
                  <p className="text-sm font-semibold text-white">{heading}</p>
                  <p className="mt-1 text-xs leading-5 text-slate-400">{detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-slate-400">A clearer path from campus to career.</p>
      </aside>

      <main className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-6 flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-lg font-black text-white">P</div>
            <div>
              <p className="font-bold text-slate-900">Placement Portal</p>
              <p className="text-xs text-slate-500">Campus careers, connected</p>
            </div>
          </div>

          <section className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-[0_24px_70px_-35px_rgba(15,23,42,.28)] sm:p-9">
            <div className="mb-8">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Campus placements</p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">{title}</h1>
              <p className="mt-2 text-sm leading-6 text-slate-500">{subtitle}</p>
            </div>
            {children}
          </section>

          <p className="mt-6 text-center text-xs text-slate-400">A shared space for students, recruiters, and placement teams.</p>
        </div>
      </main>
    </div>
  )
}

export function Field({ label, error, ...props }) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-slate-700">{label}</span>
      <input
        {...props}
        aria-invalid={error ? 'true' : undefined}
        className={`mt-1.5 w-full rounded-xl border bg-white px-4 py-3 text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 ${error ? 'border-red-400' : 'border-slate-200'}`}
      />
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  )
}
