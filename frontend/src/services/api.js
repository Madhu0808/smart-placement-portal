// One place that talks to Spring Boot.
// The access token lives only in this variable (memory) - NOT in localStorage - so scripts/XSS cannot steal a stored token.
// The refresh token lives in an HttpOnly cookie that JavaScript cannot read.

let accessToken = null
let onSessionExpired = () => {}

// In production this can point at a separately hosted API; in local development
// Vite proxies the default /api path to Spring Boot.
export const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '')
export const apiUrl = (path = '') => `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`

export const getAccessToken = () => accessToken
export const setAccessToken = (token) => { accessToken = token }
export const setSessionExpiredHandler = (fn) => { onSessionExpired = fn }

async function send(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) }
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`
  try {
    return await fetch(apiUrl(path), { ...options, headers, credentials: 'include' })
  } catch {
    throw new Error('Cannot reach the server. Check that the backend is running on port 8080.')
  }
}

async function parse(res) {
  const text = await res.text()
  let data = null
  try { data = text ? JSON.parse(text) : null } catch { data = null }
  if (!res.ok) {
    const error = new Error(data?.message || 'Something went wrong')
    error.status = res.status
    error.fieldErrors = data?.fieldErrors || null
    throw error
  }
  return data
}

// Many requests may fail with 401 at the same moment; share ONE refresh call between them.
let refreshing = null
export function refreshSession() {
  if (!refreshing) {
    refreshing = fetch(apiUrl('/auth/refresh'), { method: 'POST', credentials: 'include' })
      .then(async (res) => {
        if (!res.ok) return null
        const data = await res.json()
        accessToken = data.accessToken
        return data
      })
      .catch(() => null)
      .finally(() => { refreshing = null })
  }
  return refreshing
}

export async function api(path, { method = 'GET', body } = {}) {
  const options = { method, body: body ? JSON.stringify(body) : undefined }
  let res = await send(path, options)

  // access token expired -> silently get a new one and retry once
  if (res.status === 401 && !path.startsWith('/auth/')) {
    const session = await refreshSession()
    if (session) res = await send(path, options)
    else { accessToken = null; onSessionExpired() }
  }
  return parse(res)
}

// Centralized helper used by every screen: apiFetch('/jobs'), apiFetch('/jobs/3/apply', { method: 'POST' }).
// It always sends Authorization: Bearer <token>, refreshes an expired token once, and never sends user IDs.
export const apiFetch = (endpoint, { method = 'GET', body } = {}) => api(endpoint, { method, body })
