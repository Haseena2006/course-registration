import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/authContext'
import Spinner from './ui/Spinner'

/** role: 'STUDENT' | 'ADMIN'. Unauthenticated users go to the matching login page. */
export default function ProtectedRoute({ role, children }) {
  const { isAuthenticated, user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <Spinner label="Checking your session..." />

  if (!isAuthenticated) {
    const login = role === 'ADMIN' ? '/staff/login' : '/login'
    return <Navigate to={login} replace state={{ from: location.pathname }} />
  }
  if (user.role !== role) {
    return <Navigate to={user.role === 'ADMIN' ? '/staff/dashboard' : '/dashboard'} replace />
  }
  return children
}
