import { Link } from 'react-router-dom'
import { useAuth } from '../context/authContext'
import Logo from './layout/Logo'

export default function Footer() {
  const { isAuthenticated, isStaff } = useAuth()
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Logo inverse />
          <p>CourseHub makes it easier to discover courses, enroll, and keep track of your learning.</p>
          <p className="footer-contact">Need help with enrollment? Contact your course administrator.</p>
        </div>
        <nav aria-label="Platform">
          <h2 className="footer-title">Platform</h2>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/courses">Explore Courses</Link></li>
            <li><Link to="/#about">About</Link></li>
          </ul>
        </nav>
        <nav aria-label="Account">
          <h2 className="footer-title">Account</h2>
          <ul>
            {isAuthenticated ? (
              <li><Link to={isStaff ? '/staff/dashboard' : '/dashboard'}>{isStaff ? 'Staff Dashboard' : 'My Dashboard'}</Link></li>
            ) : (
              <>
                <li><Link to="/login">Student Login</Link></li>
                <li><Link to="/register">Register</Link></li>
                <li><Link to="/staff/login">Staff Login</Link></li>
              </>
            )}
          </ul>
        </nav>
      </div>
      <div className="container footer-bottom">&copy; {new Date().getFullYear()} CourseHub. All rights reserved.</div>
    </footer>
  )
}
