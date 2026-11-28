import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api, refreshSession, setAccessToken, setSessionExpiredHandler } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true) // true while we check for an existing session

  // On page load / refresh: the HttpOnly cookie may still hold a valid session
  useEffect(() => {
    refreshSession().then((session) => {
      if (session) setUser(session.user)
      setLoading(false)
    })
    setSessionExpiredHandler(() => setUser(null))
  }, [])

  const login = useCallback(async (email, password) => {
    const data = await api('/auth/login', { method: 'POST', body: { email, password } })
    setAccessToken(data.accessToken)
    setUser(data.user)
    return data.user
  }, [])

  const logout = useCallback(async () => {
    try { await api('/auth/logout', { method: 'POST' }) } catch { /* even if the call fails, clear the screen */ }
    setAccessToken(null)
    setUser(null)
  }, [])

  const registerStudent = (form) => api('/auth/register/student', { method: 'POST', body: form })
  const registerRecruiter = (form) => api('/auth/register/recruiter', { method: 'POST', body: form })

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, registerStudent, registerRecruiter }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)

export const homePathFor = (role) => `/${role.toLowerCase()}`
