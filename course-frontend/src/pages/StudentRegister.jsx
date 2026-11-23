import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/authContext'
import AuthShell from '../components/layout/AuthShell'
import Alert from '../components/ui/Alert'
import Button from '../components/ui/Button'
import { TextField } from '../components/ui/Field'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Mirrors the backend rules for AccountRequest (fullName, email, password).
function validate({ fullName, email, password, confirm }) {
  const e = {}
  if (!fullName.trim()) e.fullName = 'Full name is required'
  else if (fullName.trim().length > 100) e.fullName = 'Full name must be at most 100 characters'
  if (!EMAIL_RE.test(email.trim())) e.email = 'Enter a valid email address'
  if (password.length < 8 || password.length > 72) e.password = 'Password must be 8-72 characters'
  else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) e.password = 'Password must contain a letter and a number'
  if (confirm !== password) e.confirm = 'Passwords do not match'
  return e
}

export default function StudentRegister() {
  const { registerStudent, isAuthenticated, isStaff, loading } = useAuth()
  const navigate = useNavigate()
  const [values, setValues] = useState({ fullName: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!loading && isAuthenticated) return <Navigate to={isStaff ? '/staff/dashboard' : '/dashboard'} replace />

  const bind = (k) => ({ value: values[k], onChange: (e) => setValues((v) => ({ ...v, [k]: e.target.value })), error: errors[k] })

  async function handleSubmit(e) {
    e.preventDefault()
    if (submitting) return
    const found = validate(values)
    setErrors(found)
    setServerError('')
    if (Object.keys(found).length) return
    setSubmitting(true)
    try {
      await registerStudent({ fullName: values.fullName.trim(), email: values.email.trim(), password: values.password })
      navigate('/login', { replace: true, state: { registered: true } })
    } catch (err) {
      setErrors(err.fieldErrors || {})
      setServerError(err.status === 400 ? 'Please correct the highlighted fields.' : err.message)
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Register as a student to enroll in courses."
      footer={<>Already have an account? <Link to="/login">Log in</Link></>}
    >
      <Alert type="error">{serverError}</Alert>
      <form className="auth-form" style={{ margin: 0 }} onSubmit={handleSubmit} noValidate>
        <TextField label="Full name" autoComplete="name" maxLength={100} required {...bind('fullName')} />
        <TextField label="Email" type="email" autoComplete="email" required {...bind('email')} />
        <TextField label="Password" type="password" autoComplete="new-password" required hint="8-72 characters with at least one letter and one number." {...bind('password')} />
        <TextField label="Confirm password" type="password" autoComplete="new-password" required {...bind('confirm')} />
        <Button type="submit" block size="lg" loading={submitting}>{submitting ? 'Creating account...' : 'Create account'}</Button>
      </form>
    </AuthShell>
  )
}
