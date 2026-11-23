export function formatDate(iso) {
  if (!iso) return '-'
  return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}

export function seatLabel(course) {
  if (course.status !== 'ACTIVE') return 'Closed'
  if (course.availableSeats <= 0) return 'Full'
  return `${course.availableSeats} seat${course.availableSeats === 1 ? '' : 's'} left`
}

/** Maps the backend field-error map to a flat message for display. */
export function errorMessage(err) {
  if (err?.fieldErrors && Object.keys(err.fieldErrors).length) {
    return Object.values(err.fieldErrors).join(' ')
  }
  return err?.message || 'Something went wrong.'
}
