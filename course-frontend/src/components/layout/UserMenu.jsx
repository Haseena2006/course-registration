import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, LayoutDashboard, LogOut } from 'lucide-react'

function initials(name) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('')
}

/** Profile dropdown shared by the public navbar and the dashboard top bar. */
export default function UserMenu({ user, dashboardTo, onLogout }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const staff = user.role === 'ADMIN'

  useEffect(() => {
    if (!open) return undefined
    const onDown = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="user-menu" ref={ref}>
      <button type="button" className="user-trigger" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="avatar" aria-hidden="true">{initials(user.fullName)}</span>
        <span className="user-trigger-name">{user.fullName}</span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      {open && (
        <div className="menu" role="menu">
          <div className="menu-head">
            <strong>{user.fullName}</strong>
            <span className="muted text-xs">{user.email}</span>
            <span className="tag" style={{ alignSelf: 'flex-start', marginTop: 4 }}>{staff ? 'Staff / Admin' : 'Student'}</span>
          </div>
          {dashboardTo && (
            <Link to={dashboardTo} role="menuitem" className="menu-item" onClick={() => setOpen(false)}>
              <LayoutDashboard size={16} aria-hidden="true" />{staff ? 'Staff dashboard' : 'My dashboard'}
            </Link>
          )}
          <button type="button" role="menuitem" className="menu-item menu-danger" onClick={() => { setOpen(false); onLogout() }}>
            <LogOut size={16} aria-hidden="true" />Log out
          </button>
        </div>
      )}
    </div>
  )
}
