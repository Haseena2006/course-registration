import { Link } from 'react-router-dom'
import { ArrowLeft, CalendarCheck, ClipboardList, Library, LockKeyhole, ShieldCheck, Users } from 'lucide-react'
import Logo from './Logo'

const PANELS = {
  student: {
    heading: 'Your courses, one place.',
    text: 'Find a course, reserve a seat and keep track of every booking from your student account.',
    points: [[Library, 'Browse the full course catalog'], [CalendarCheck, 'Enroll and see seat availability'], [ClipboardList, 'Track and cancel your bookings']],
  },
  staff: {
    heading: 'Staff and administration.',
    text: 'Manage the course catalog and student bookings from a secure administrative workspace.',
    points: [[Library, 'Create, edit and publish courses'], [Users, 'Review and update student bookings'], [ShieldCheck, 'Role-based, token-secured access']],
  },
}

export default function AuthShell({ variant = 'student', title, subtitle, children, footer }) {
  const panel = PANELS[variant]
  return (
    <div className="auth">
      <aside className="auth-panel">
        <Logo inverse />
        <div className="auth-panel-body">
          <h2>{panel.heading}</h2>
          <p>{panel.text}</p>
          <ul>
            {panel.points.map(([Icon, text]) => (
              <li key={text}><Icon size={18} aria-hidden="true" />{text}</li>
            ))}
          </ul>
        </div>
        <p className="auth-panel-foot"><LockKeyhole size={14} aria-hidden="true" /> Passwords are hashed and sessions use signed tokens.</p>
      </aside>
      <main className="auth-main">
        <Link to="/" className="auth-back"><ArrowLeft size={16} aria-hidden="true" />Back to home</Link>
        <div className="auth-card">
          <div className="auth-mobile-logo"><Logo /></div>
          {variant === 'staff' && <span className="tag" style={{ marginBottom: 'var(--sp-3)', display: 'inline-block' }}>Staff / Admin</span>}
          <h1>{title}</h1>
          {subtitle && <p className="muted">{subtitle}</p>}
          <div className="auth-form">{children}</div>
          {footer && <div className="auth-footer">{footer}</div>}
        </div>
      </main>
    </div>
  )
}
