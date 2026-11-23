import { CalendarCheck, CircleCheck, CirclePause, GraduationCap, Library, Users } from 'lucide-react'
import { courseApi } from '../../api/courseApi'
import useResource from '../../hooks/useResource'
import Alert from '../../components/ui/Alert'
import EmptyState from '../../components/ui/EmptyState'
import StatCard from '../../components/ui/StatCard'
import { Skeleton } from '../../components/ui/Skeleton'
import AdminBookingsTable from '../../components/AdminBookingsTable'

export default function AdminOverview({ onNavigate }) {
  const { data: stats, loading, error, reload } = useResource(() => courseApi.stats())
  if (error) return <Alert type="error"><strong>The overview could not be loaded.</strong> {error}{' '}
    <button type="button" className="link-btn" onClick={() => reload()}>Try again</button></Alert>
  const maxTrend = Math.max(1, ...(stats?.enrollmentTrends || []).map((item) => item.enrollments))

  return <div className="stack" style={{ gap: 'var(--sp-5)' }}>
    <section className="stat-grid" aria-label="Platform summary">
      {loading ? Array.from({ length: 7 }, (_, index) => <div className="card stat" key={index}><Skeleton height={44} /></div>) : (
        <>
          <StatCard icon={Users} label="Total students" value={stats.totalStudents} />
          <StatCard icon={Library} label="Total courses" value={stats.totalCourses} />
          <StatCard icon={CircleCheck} tone="success" label="Active courses" value={stats.activeCourses} />
          <StatCard icon={CirclePause} tone="neutral" label="Inactive courses" value={stats.inactiveCourses} />
          <StatCard icon={CalendarCheck} tone="warning" label="Total enrollments" value={stats.totalEnrollments} />
          <StatCard icon={GraduationCap} tone="success" label="Completed" value={stats.completedEnrollments} />
          <StatCard icon={CalendarCheck} tone="warning" label="Pending" value={stats.pendingEnrollments} />
        </>
      )}
    </section>

    {!loading && <section className="card card-pad stack">
      <div><h2 className="section-title">Enrollment trends</h2><p className="muted text-sm">Recorded enrollments by month (past six months)</p></div>
      <div className="trend-chart" role="img" aria-label="Monthly enrollment trend">
        {(stats.enrollmentTrends || []).map((item) => <div className="trend-column" key={item.month}>
          <strong>{item.enrollments}</strong><span style={{ height: `${Math.max(4, item.enrollments / maxTrend * 100)}%` }} />
          <small>{item.month}</small>
        </div>)}
      </div>
    </section>}

    <section className="stack" style={{ gap: 'var(--sp-3)' }}>
      <div className="row between"><h2 className="section-title">Recent enrollments</h2>
        <button type="button" className="link-btn text-sm" onClick={() => onNavigate('bookings')}>Manage enrollments</button></div>
      <AdminBookingsTable bookings={stats?.recentEnrollments ?? []} loading={loading}
        empty={<EmptyState icon={CalendarCheck} title="No enrollments yet">Enrollment activity will show here.</EmptyState>} />
    </section>

    <section className="card card-pad stack">
      <div className="row between"><h2 className="section-title">Recent registrations</h2>
        <button type="button" className="link-btn text-sm" onClick={() => onNavigate('students')}>View students</button></div>
      {loading ? <Skeleton height={60} /> : stats?.recentStudents?.length
        ? <div className="student-compact-list">{stats.recentStudents.map((student) => <div className="row between" key={student.id}>
          <span><strong>{student.fullName}</strong><span className="cell-sub">{student.email}</span></span>
          <time className="muted text-sm">{new Date(student.createdAt).toLocaleDateString()}</time>
        </div>)}</div>
        : <p className="muted">No students have registered yet.</p>}
    </section>

    <section className="card card-pad stack">
      <h2 className="section-title">Most popular courses</h2>
      {loading ? <Skeleton height={60} /> : stats?.popularCourses?.length
        ? <div className="student-compact-list">{stats.popularCourses.map((course) => <div className="row between" key={course.id}>
          <span><strong>{course.title}</strong><span className="cell-sub">{course.category}</span></span>
          <span className="tag">{course.enrolledCount} enrolled</span>
        </div>)}</div>
        : <p className="muted">Course popularity will appear after students enroll.</p>}
    </section>
  </div>
}
