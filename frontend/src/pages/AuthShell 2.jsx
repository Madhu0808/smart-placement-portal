// Shared card layout for login / register pages
export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-[#f6f7fb] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border p-7">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">P</div>
          <div><h1 className="font-bold text-lg leading-none">{title}</h1><p className="text-xs text-slate-500">{subtitle}</p></div>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Field({ label, error, ...props }) {
  return (
    <label className="block">
      <span className="text-sm text-slate-600">{label}</span>
      <input {...props} className={`mt-1 w-full border p-3 rounded-xl ${error ? 'border-red-400' : ''}`} />
      {error && <span className="text-xs text-red-600">{error}</span>}
    </label>
  )
}
