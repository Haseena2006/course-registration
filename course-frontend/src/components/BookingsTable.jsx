import { Link } from 'react-router-dom'
import { Ban } from 'lucide-react'
import DataTable from './ui/DataTable'
import StatusBadge from './ui/StatusBadge'
import Button from './ui/Button'
import { formatDate } from '../utils/format'

/** A student's own bookings. Pass onCancel to show the cancel action. */
export default function BookingsTable({ bookings, loading, pagination, empty, onCancel, busyId }) {
  const columns = [
    {
      key: 'course', header: 'Course name',
      render: (b) => <Link to={`/courses/${b.course.id}`} className="table-link">{b.course.title}</Link>,
    },
    { key: 'code', header: 'Course code', render: (b) => <span className="code">{b.course.code}</span> },
    { key: 'date', header: 'Booking date', render: (b) => formatDate(b.createdAt) },
    { key: 'status', header: 'Status', render: (b) => <StatusBadge value={b.status} /> },
  ]
  if (onCancel) {
    columns.push({
      key: 'actions', header: 'Actions', className: 'col-actions',
      render: (b) => (b.status === 'CANCELLED' ? <span className="muted text-sm">-</span> : (
        <Button variant="secondary" size="sm" icon={Ban} onClick={() => onCancel(b)} disabled={busyId === b.id}>Cancel booking</Button>
      )),
    })
  }
  return (
    <DataTable
      caption="My bookings" columns={columns} rows={bookings} rowKey={(b) => b.id}
      loading={loading} empty={empty} pagination={pagination}
    />
  )
}
