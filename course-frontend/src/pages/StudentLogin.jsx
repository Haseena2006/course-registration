import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/authContext'
import AuthShell from '../components/layout/AuthShell'
import Alert from '../components/ui/Alert'
import Button from '../components/ui/Button'
import { TextField } from '../components/ui/Field'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function StudentLogin() {
  const { loginStudent, isAuthenticated, isStaff, loading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const registered = location.state?.registered

  if (!loading && isAuthenticated) return <Navigate to={isStaff ? '/staff/dashboard' : '/dashboard'} replace />

  async function handleSubmit(e) {
    e.preventDefault()
    if (submitting) return
    const found = {}
    if (!EMAIL_RE.test(email.trim())) found.email = 'Enter a valid email address'
    if (!password) found.password = 'Password is required'
    setErrors(found)
    setServerError('')
    if (Object.keys(found).length) return
    setSubmitting(true)
    try {
      await loginStudent({ email: email.trim(), password })
      const from = location.state?.from
      navigate(from && !from.startsWith('/staff') ? from : '/dashboard', { replace: true })
    } catch (err) {
      setServerError(err.status === 401 ? 'Invalid email or password.' : err.message)
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      title="Student login"
      subtitle="Sign in to browse courses and manage your bookings."
      footer={<>New to CourseHub? <Link to="/register">Create an account</Link><br /><Link to="/staff/login" className="muted">Staff login</Link></>}
    >
      {registered && <Alert type="success">Registration successful. Please log in.</Alert>}
      <Alert type="error">{serverError}</Alert>
      <form className="auth-form" style={{ margin: 0 }} onSubmit={handleSubmit} noValidate>
        <TextField label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
        <TextField label="Password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} />
        <Button type="submit" block size="lg" loading={submitting}>{submitting ? 'Signing in...' : 'Log in'}</Button>
      </form>
    </AuthShell>
  )
}
