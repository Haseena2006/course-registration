import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/authContext'
import AuthShell from '../components/layout/AuthShell'
import Alert from '../components/ui/Alert'
import Button from '../components/ui/Button'
import { TextField } from '../components/ui/Field'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function StaffLogin() {
  const { loginStaff, isAuthenticated, isStaff, loading } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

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
      await loginStaff({ email: email.trim(), password })
      navigate('/staff/dashboard', { replace: true })
    } catch (err) {
      setServerError(err.status === 401 ? 'Invalid staff email or password.' : err.message)
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      variant="staff"
      title="Staff sign in"
      subtitle="Use your staff or administrator account. Accounts are issued by an administrator."
      footer={<>Looking for the student portal? <Link to="/login">Student login</Link></>}
    >
      <Alert type="error">{serverError}</Alert>
      <form className="auth-form" style={{ margin: 0 }} onSubmit={handleSubmit} noValidate>
        <TextField label="Work email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
        <TextField label="Password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} />
        <Button type="submit" block size="lg" loading={submitting}>{submitting ? 'Signing in...' : 'Sign in'}</Button>
      </form>
    </AuthShell>
  )
}
