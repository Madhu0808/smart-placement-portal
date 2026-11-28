import { useEffect, useState } from 'react'
import { apiFetch } from '../services/api'

// Scrolling announcements for the student. Server decides whose notifications to return (from the JWT).
export default function Ticker() {
  const [items, setItems] = useState([])
  const [offline, setOffline] = useState(false)
  useEffect(() => {
    let on = true
    const get = () => apiFetch('/notifications/me')
      .then((d) => { if (on) { setItems(d || []); setOffline(false) } })
      .catch(() => on && setOffline(true))
    get()
    const t = setInterval(get, 30000)
    return () => { on = false; clearInterval(t) }
  }, [])
  return (
    <div className="bg-indigo-700 text-white text-sm overflow-hidden whitespace-nowrap py-1.5" role="status" aria-label="Notifications">
      {offline ? <span className="px-4">Notifications unavailable. Retrying every 30 seconds.</span>
        : items.length === 0 ? <span className="px-4">No new notifications.</span>
        : <div className="ticker">{items.map((n) => <span key={n.id} className="mx-8">{n.message}</span>)}</div>}
    </div>)
}
