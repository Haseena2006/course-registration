import { ArrowRight, BookOpenCheck, CircleCheck, CircleX, GraduationCap, Hourglass } from 'lucide-react'
import { bookingApi } from '../../api/bookingApi'
import { courseApi } from '../../api/courseApi'
import { useAuth } from '../../context/authContext'
import useResource from '../../hooks/useResource'
import useEnroll from '../../hooks/useEnroll'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import StatCard from '../../components/ui/StatCard'
import { Skeleton } from '../../components/ui/Skeleton'
import BookingsTable from '../../components/BookingsTable'
import CourseCard from '../../components/CourseCard'
import EnrollAction from '../../components/EnrollAction'

export default function StudentOverview({ onNavigate }) {
  const { user } = useAuth()
  const { data, loading, error, reload } = useResource(async () => {
    const [bookings, courses] = await Promise.all([bookingApi.myBookings(), courseApi.listActive()])
    return { bookings, courses }
  })
  const enrollment = useEnroll(() => reload(true))

  const bookings = data?.bookings ?? []
  const active = bookings.filter((b) => b.status !== 'CANCELLED')
  const enrolledIds = new Set(active.map((b) => b.course.id))
  const available = (data?.courses ?? []).filter((c) => !enrolledIds.has(c.id) && c.availableSeats > 0).slice(0, 3)
  const count = (status) => bookings.filter((b) => b.status === status).length

  return (
    <div className="stack" style={{ gap: 'var(--sp-5)' }}>
      <section className="welcome">
        <div>
          <h2>Welcome back, {user.fullName.split(' ')[0]}</h2>
          <p>Signed in as {user.email}</p>
        </div>
        <div className="row">
          <Button variant="on-dark" iconRight={ArrowRight} onClick={() => onNavigate('learning')}>Continue learning</Button>
          <Button variant="on-dark" onClick={() => onNavigate('courses')}>Explore courses</Button>
        </div>
      </section>

      <Alert type="success" onClose={enrollment.clearNotice}>{enrollment.notice}</Alert>
      <Alert type="error" onClose={enrollment.clearError}>{enrollment.error}</Alert>

      {error ? (
        <Alert type="error"><strong>Your dashboard could not be loaded.</strong> {error}{' '}
          <button type="button" className="link-btn" onClick={() => reload()}>Try again</button></Alert>
      ) : (
        <>
          <section className="stat-grid" aria-label="Booking summary">
            {loading ? Array.from({ length: 5 }, (_, i) => <div className="card stat" key={i}><Skeleton width="100%" height={44} /></div>) : (
              <>
                <StatCard icon={BookOpenCheck} label="Enrolled courses" value={active.length} />
                <StatCard icon={CircleCheck} tone="success" label="Active courses" value={count('CONFIRMED')} />
                <StatCard icon={GraduationCap} tone="success" label="Completed courses" value={count('COMPLETED')} />
                <StatCard icon={Hourglass} tone="warning" label="Pending bookings" value={count('PENDING')} />
                <StatCard icon={CircleX} tone="neutral" label="Cancelled bookings" value={count('CANCELLED')} />
              </>
            )}
          </section>

          <section className="stack" style={{ gap: 'var(--sp-3)' }}>
            <div className="row between">
              <h2 className="section-title">Recent bookings</h2>
              {bookings.length > 0 && <button type="button" className="link-btn text-sm" onClick={() => onNavigate('bookings')}>View all</button>}
            </div>
            <BookingsTable
              bookings={bookings.slice(0, 5)} loading={loading}
              empty={<EmptyState icon={BookOpenCheck} title="No bookings yet" action={<Button size="sm" onClick={() => onNavigate('courses')}>Explore courses</Button>}>
                Enroll in a course and it will appear here.</EmptyState>}
            />
          </section>

          {(loading || available.length > 0) && (
            <section className="stack" style={{ gap: 'var(--sp-3)' }}>
              <div className="row between">
                <h2 className="section-title">Open for enrollment</h2>
                <button type="button" className="link-btn text-sm" onClick={() => onNavigate('courses')}>Browse all</button>
              </div>
              {loading ? <Skeleton height={120} /> : (
                <div className="course-grid">
                  {available.map((c) => (
                    <CourseCard key={c.id} course={c} action={
                      <EnrollAction course={c} enrolled={false} busy={enrollment.busyId === c.id} anyBusy={Boolean(enrollment.busyId)} onEnroll={enrollment.enroll} />
                    } />
                  ))}
                </div>
              )}
            </section>
          )}
        </>
      )}
    </div>
  )
}
