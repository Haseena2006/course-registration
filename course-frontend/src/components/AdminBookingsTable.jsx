import DataTable from './ui/DataTable'
import StatusBadge from './ui/StatusBadge'
import { formatDate } from '../utils/format'

/** Read-only booking list for staff (student name and email only; never passwords). `actions(b)` renders the action cell. */
export default function AdminBookingsTable({ bookings, loading, pagination, empty, actions }) {
  const columns = [
    { key: 'student', header: 'Student', render: (b) => <div className="cell"><strong>{b.student.fullName}</strong><span className="cell-sub">{b.student.email}</span></div> },
    { key: 'course', header: 'Course', render: (b) => <div className="cell">{b.course.title}<span className="cell-sub">{b.course.code}</span></div> },
    { key: 'date', header: 'Booking date', render: (b) => formatDate(b.createdAt) },
    { key: 'status', header: 'Status', render: (b) => <StatusBadge value={b.status} /> },
  ]
  if (actions) columns.push({ key: 'actions', header: 'Actions', className: 'col-actions', render: actions })
  return <DataTable caption="Bookings" columns={columns} rows={bookings} rowKey={(b) => b.id} loading={loading} empty={empty} pagination={pagination} />
}
