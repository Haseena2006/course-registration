import Button from './ui/Button'

/** Enrollment control for a course tile: Enrolled badge, Full state or Enroll button. */
export default function EnrollAction({ course, enrolled, status, busy, anyBusy, onEnroll }) {
  if (enrolled) return <span className={`badge badge-${status === 'PENDING' ? 'warning' : 'success'}`}>
    {status === 'PENDING' ? 'Pending' : status === 'COMPLETED' ? 'Completed' : 'Enrolled'}
  </span>
  const full = course.availableSeats <= 0
  return (
    <Button size="sm" onClick={() => onEnroll(course)} loading={busy} disabled={full || anyBusy}>
      {full ? 'Full' : 'Enroll'}
    </Button>
  )
}
