import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { useAuth } from '../context/authContext'
import Logo from './layout/Logo'
import UserMenu from './layout/UserMenu'
import Button from './ui/Button'

export default function Navbar() {
  const { isAuthenticated, isStaff, user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const close = () => setOpen(false)
  const dashboardTo = isStaff ? '/staff/dashboard' : '/dashboard'

  function handleLogout() {
    close()
    logout()
    navigate('/')
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Logo onClick={close} />
        <button type="button" className="nav-toggle" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen((o) => !o)}>
          {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
        </button>
        <nav id="main-nav" className={`nav-panel ${open ? 'open' : ''}`} aria-label="Main">
          <ul className="nav-links">
            <li><NavLink to="/" end onClick={close}>Home</NavLink></li>
            <li><NavLink to="/courses" onClick={close}>Explore Courses</NavLink></li>
            <li><Link to="/#about" onClick={close}>About</Link></li>
          </ul>
          <div className="nav-actions">
            {isAuthenticated ? (
              <>
                <Button to={dashboardTo} variant="secondary" size="sm" onClick={close}>
                  {isStaff ? 'Staff Dashboard' : 'My Dashboard'}
                </Button>
                <UserMenu user={user} dashboardTo={dashboardTo} onLogout={handleLogout} />
              </>
            ) : (
              <>
                <Link to="/staff/login" className="nav-staff" onClick={close}>Staff Login</Link>
                <Button to="/login" variant="secondary" size="sm" onClick={close}>Student Login</Button>
                <Button to="/register" size="sm" onClick={close}>Register</Button>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  )
}
