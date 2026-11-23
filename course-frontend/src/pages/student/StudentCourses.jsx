import { bookingApi } from '../../api/bookingApi'
import useResource from '../../hooks/useResource'
import useEnroll from '../../hooks/useEnroll'
import Alert from '../../components/ui/Alert'
import CourseBrowser from '../../components/CourseBrowser'
import EnrollAction from '../../components/EnrollAction'

export default function StudentCourses() {
  const { data, error, reload } = useResource(() => bookingApi.myBookings())
  const enrollment = useEnroll(() => reload(true))
  const enrollmentStatus = new Map((data ?? []).filter((b) => b.status !== 'CANCELLED').map((b) => [b.course.id, b.status]))

  return (
    <div className="stack" style={{ gap: 'var(--sp-5)' }}>
      <Alert type="success" onClose={enrollment.clearNotice}>{enrollment.notice}</Alert>
      <Alert type="error" onClose={enrollment.clearError}>{enrollment.error}</Alert>
      {error && <Alert type="error">{error}</Alert>}
      <CourseBrowser
        renderAction={(c) => (
          <EnrollAction course={c} enrolled={enrollmentStatus.has(c.id)} busy={enrollment.busyId === c.id}
            status={enrollmentStatus.get(c.id)}
            anyBusy={Boolean(enrollment.busyId)} onEnroll={enrollment.enroll} />
        )}
      />
    </div>
  )
}
