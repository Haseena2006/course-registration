import { Link } from 'react-router-dom'
import { GraduationCap } from 'lucide-react'

export default function Logo({ to = '/', inverse = false, onClick }) {
  return (
    <Link to={to} className={`logo ${inverse ? 'logo-inverse' : ''}`} onClick={onClick} aria-label="CourseHub home">
      <span className="logo-mark"><GraduationCap size={18} aria-hidden="true" /></span>
      <span className="logo-text">CourseHub</span>
    </Link>
  )
}
