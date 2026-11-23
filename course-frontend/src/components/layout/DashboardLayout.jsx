import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronRight, LogOut, Menu } from 'lucide-react'
import { useAuth } from '../../context/authContext'
import Logo from './Logo'
import UserMenu from './UserMenu'

/**
 * Shared shell for the student and staff portals: navy sidebar, top bar with breadcrumbs,
 * profile menu and a slide-in drawer on small screens.
 * nav: [{ key, label, icon }]; breadcrumbs: [{ label, onClick? }] (last item is the current page).
 */
export default function DashboardLayout({ portal, nav, active, onNavigate, title, breadcrumbs, children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [drawer, setDrawer] = useState(false)

  useEffect(() => {
    if (!drawer) return undefined
    const onKey = (e) => { if (e.key === 'Escape') setDrawer(false) }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [drawer])

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <div className="portal">
      {drawer && <div className="portal-scrim" onClick={() => setDrawer(false)} aria-hidden="true" />}
      <aside className={`sidebar ${drawer ? 'open' : ''}`} aria-label={`${portal} navigation`}>
        <div className="sidebar-head">
          <Logo inverse />
          <span className="sidebar-portal">{portal}</span>
        </div>
        <nav className="sidebar-nav">
          {nav.map(({ key, label, icon: Icon }) => (
            <button key={key} type="button" className={`sidebar-link ${active === key ? 'active' : ''}`}
              aria-current={active === key ? 'page' : undefined}
              onClick={() => { onNavigate(key); setDrawer(false) }}>
              <Icon size={18} aria-hidden="true" />{label}
            </button>
          ))}
        </nav>
        <button type="button" className="sidebar-link sidebar-logout" onClick={handleLogout}>
          <LogOut size={18} aria-hidden="true" />Logout
        </button>
      </aside>

      <div className="portal-main">
        <header className="topbar">
          <button type="button" className="topbar-menu" aria-label="Open navigation" aria-expanded={drawer} onClick={() => setDrawer(true)}>
            <Menu size={22} aria-hidden="true" />
          </button>
          <div className="topbar-title">
            <nav aria-label="Breadcrumb">
              <ol className="crumbs">
                {breadcrumbs.map((c, i) => {
                  const last = i === breadcrumbs.length - 1
                  return (
                    <li key={c.label}>
                      {i > 0 && <ChevronRight size={14} aria-hidden="true" />}
                      {last || !c.onClick
                        ? <span aria-current={last ? 'page' : undefined}>{c.label}</span>
                        : <button type="button" onClick={c.onClick}>{c.label}</button>}
                    </li>
                  )
                })}
              </ol>
            </nav>
            <h1>{title}</h1>
          </div>
          <UserMenu user={user} onLogout={handleLogout} />
        </header>
        <main className="portal-content" id="main">{children}</main>
      </div>
    </div>
  )
}
