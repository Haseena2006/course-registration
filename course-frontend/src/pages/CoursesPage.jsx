import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { bookingApi } from '../api/bookingApi'
import { useAuth } from '../context/authContext'
import CourseBrowser from '../components/CourseBrowser'
import Alert from '../components/ui/Alert'
import Button from '../components/ui/Button'
import useRefetchOnFocus from '../hooks/useRefetchOnFocus'

export default function CoursesPage() {
  const { isStudent } = useAuth()
  const [enrollmentStatus, setEnrollmentStatus] = useState(new Map())
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [actionError, setActionError] = useState('')
  const [busyId, setBusyId] = useState(null)

  const load = useCallback(async () => {
    try {
      const bookings = isStudent ? await bookingApi.myBookings() : []
      setEnrollmentStatus(new Map(bookings.filter((b) => b.status !== 'CANCELLED').map((b) => [b.course.id, b.status])))
      setError('')
    } catch (e) {
      setError(e.message)
    }
  }, [isStudent])

  useEffect(() => { load() }, [load])
  useRefetchOnFocus(load)

  async function enroll(course) {
    if (busyId) return
    setBusyId(course.id)
    setActionError('')
    setNotice('')
    try {
      await bookingApi.enroll(course.id)
      setNotice(`You are enrolled in ${course.title}.`)
      await load()
    } catch (e) {
      setActionError(e.message)
    } finally {
      setBusyId(null)
    }
  }

  const renderAction = isStudent
    ? (c) => (enrollmentStatus.has(c.id)
      ? <span className={`badge badge-${enrollmentStatus.get(c.id) === 'PENDING' ? 'warning' : 'success'}`}>
        {enrollmentStatus.get(c.id) === 'COMPLETED' ? 'Completed' : enrollmentStatus.get(c.id) === 'PENDING' ? 'Pending' : 'Enrolled'}
      </span>
      : <Button size="sm" onClick={() => enroll(c)} loading={busyId === c.id} disabled={c.availableSeats <= 0 || Boolean(busyId)}>
        {c.availableSeats <= 0 ? 'Full' : 'Enroll'}
      </Button>)
    : undefined

  return (
    <>
      <section className="page-band">
        <div className="container">
          <h1>Explore courses</h1>
          <p className="muted">Browse courses that are open for enrollment, check seat availability and enroll.</p>
        </div>
      </section>
      <main className="container page-body stack">
        {error && <Alert type="error">{error}</Alert>}
        {notice && <Alert type="success" onClose={() => setNotice('')}>{notice} <Link to="/dashboard?tab=bookings">View my bookings</Link></Alert>}
        <Alert type="error" onClose={() => setActionError('')}>{actionError}</Alert>
        <CourseBrowser renderAction={renderAction} />
      </main>
    </>
  )
}
