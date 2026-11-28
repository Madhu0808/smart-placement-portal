import { useState } from 'react'
import { apiFetch, getAccessToken, refreshSession } from '../../services/api'
import { Async, Btn, Card, Input, Select, Title, useLoad, useToast } from '../../components/ui'

export default function StudentProfile() {
  const s = useLoad(() => apiFetch('/users/me'))
  return <Async s={s}>{(me) => <Form me={me} />}</Async>
}

function Form({ me }) {
  const [f, setF] = useState({
    skills: me.skills || '',
    preferredRole: me.preferredRole || '',
    preferredLocation: me.preferredLocation || '',
    preferredJobType: me.preferredJobType || 'INTERNSHIP',
    resumeUrl: me.resumeUrl || ''
  })
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [toast, show] = useToast()

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)

      const upload = (token) =>
        fetch('/api/users/me/resume', {
          method: 'POST',
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          body: formData,
          credentials: 'include'
        })

      let res = await upload(getAccessToken())
      if (res.status === 401) {
        const session = await refreshSession()
        if (session) res = await upload(session.accessToken)
      }

      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Resume upload failed')

      setF((prev) => ({
        ...prev,
        skills: data.skills || prev.skills,
        resumeUrl: data.resumeUrl || file.name
      }))
      show('Resume analyzed! Skills extracted and saved.')
    } catch (er) {
      show(er.message, true)
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const save = (e) => {
    e.preventDefault()
    setBusy(true)
    apiFetch('/users/me/preferences', { method: 'PUT', body: f })
      .then(() => show('Profile saved'))
      .catch((er) => show(er.message, true))
      .finally(() => setBusy(false))
  }

  return (
    <>
      {toast}
      <Title>Profile</Title>
      <Card className="mb-4 text-sm grid sm:grid-cols-4 gap-3">
        <div><p className="text-slate-500">Name</p><b>{me.name}</b></div>
        <div><p className="text-slate-500">Branch</p><b>{me.branch || '-'}</b></div>
        <div><p className="text-slate-500">CGPA</p><b>{me.cgpa ?? '-'}</b></div>
        <div><p className="text-slate-500">Backlogs</p><b>{me.backlogs ?? '-'}</b></div>
      </Card>
      <Card>
        <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2 p-3 rounded-lg border border-dashed border-slate-300 bg-slate-50">
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Upload Resume (PDF or TXT — auto-extracts skills for Skill-Gap Analysis)
            </label>
            <input
              type="file"
              accept=".pdf,.txt"
              onChange={handleResumeUpload}
              disabled={uploading}
              className="block w-full text-sm text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-indigo-600 file:text-white hover:file:bg-indigo-700"
            />
            {uploading && <p className="text-xs text-indigo-600 mt-1.5">Analyzing resume…</p>}
            {!uploading && f.resumeUrl && (
              <p className="text-xs text-emerald-700 mt-1.5">
                Current resume: <b>{f.resumeUrl}</b>
              </p>
            )}
          </div>

          <Input
            className="sm:col-span-2"
            label="Skills (auto-filled from resume or edit manually)"
            value={f.skills}
            onChange={set('skills')}
            placeholder="Java, SQL, Spring Boot"
          />
          <Input label="Preferred role" value={f.preferredRole} onChange={set('preferredRole')} />
          <Input label="Preferred location" value={f.preferredLocation} onChange={set('preferredLocation')} />
          <Select
            label="Preferred job type"
            value={f.preferredJobType}
            onChange={set('preferredJobType')}
            options={[['INTERNSHIP', 'Internship'], ['FULL_TIME', 'Full time']]}
          />
          <Input
            label="Resume link (optional)"
            value={f.resumeUrl}
            onChange={set('resumeUrl')}
            placeholder="https://drive.google.com/…"
          />
          <div className="sm:col-span-2">
            <Btn disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</Btn>
          </div>
        </form>
      </Card>
    </>
  )
}