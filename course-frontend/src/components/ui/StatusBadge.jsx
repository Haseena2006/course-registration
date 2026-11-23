const TONES = {
  ACTIVE: 'success', CONFIRMED: 'success', COMPLETED: 'success',
  PENDING: 'warning', FULL: 'danger',
  CANCELLED: 'danger', INACTIVE: 'neutral',
}

export default function StatusBadge({ value }) {
  return <span className={`badge badge-${TONES[value] || 'neutral'}`}>{value.charAt(0) + value.slice(1).toLowerCase()}</span>
}
