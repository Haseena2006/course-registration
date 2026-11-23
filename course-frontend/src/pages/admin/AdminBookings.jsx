import { useState } from 'react'
import { Eye, Inbox, SearchX } from 'lucide-react'
import { bookingApi } from '../../api/bookingApi'
import useResource from '../../hooks/useResource'
import usePagination from '../../hooks/usePagination'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import EmptyState from '../../components/ui/EmptyState'
import { FilterSelect, SearchInput } from '../../components/ui/Field'
import Modal from '../../components/ui/Modal'
import Spinner from '../../components/ui/Spinner'
import StatusBadge from '../../components/ui/StatusBadge'
import AdminBookingsTable from '../../components/AdminBookingsTable'
import { formatDate } from '../../utils/format'

const STATUSES = ['PENDING', 'CONFIRMED', 'CANCELLED']
const label = (s) => s.charAt(0) + s.slice(1).toLowerCase()

function BookingDetails({ id, onClose }) {
  const { data, loading, error } = useResource(() => bookingApi.adminGet(id))
  return (
    <Modal title={`Booking #${id}`} onClose={onClose} footer={<Button variant="secondary" onClick={onClose}>Close</Button>}>
      {loading && <Spinner label="Loading booking..." />}
      <Alert type="error">{error}</Alert>
      {data && (
        <dl className="dl">
          <div><dt>Student</dt><dd>{data.student.fullName}</dd></div>
          <div><dt>Email</dt><dd>{data.student.email}</dd></div>
          <div><dt>Course</dt><dd>{data.course.title}</dd></div>
          <div><dt>Course code</dt><dd>{data.course.code}</dd></div>
          <div><dt>Instructor</dt><dd>{data.course.instructor}</dd></div>
          <div><dt>Booking date</dt><dd>{formatDate(data.createdAt)}</dd></div>
          <div><dt>Status</dt><dd><StatusBadge value={data.status} /></dd></div>
        </dl>
      )}
    </Modal>
  )
}

export default function AdminBookings() {
  const { data, loading, error, reload } = useResource(() => bookingApi.adminList())
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('ALL')
  const [detailId, setDetailId] = useState(null)
  const [pendingCancel, setPendingCancel] = useState(null)
  const [busyId, setBusyId] = useState(null)
  const [dialogError, setDialogError] = useState('')
  const [notice, setNotice] = useState('')
  const [actionError, setActionError] = useState('')

  const bookings = data ?? []
  const q = query.trim().toLowerCase()
  const filtered = bookings.filter((b) => (status === 'ALL' || b.status === status)
    && (!q || [b.student.fullName, b.student.email, b.course.title, b.course.code].some((t) => t.toLowerCase().includes(q))))
  const { pageItems, pagination, reset } = usePagination(filtered, 10)
  const filtering = q !== '' || status !== 'ALL'

  async function applyStatus(booking, next) {
    if (busyId) return false
    setBusyId(booking.id)
    setNotice('')
    setActionError('')
    try {
      await bookingApi.adminSetStatus(booking.id, next)
      setNotice(`Booking #${booking.id} is now ${next.toLowerCase()}.`)
      await reload(true)
      return true
    } catch (e) {
      setActionError(e.message)
      return false
    } finally {
      setBusyId(null)
    }
  }

  function requestStatus(booking, next) {
    if (next === booking.status) return
    if (next === 'CANCELLED') {
      setDialogError('')
      setPendingCancel(booking)
    } else {
      applyStatus(booking, next)
    }
  }

  async function confirmCancel() {
    const booking = pendingCancel
    if (busyId) return
    setBusyId(booking.id)
    setDialogError('')
    try {
      await bookingApi.adminSetStatus(booking.id, 'CANCELLED')
      setNotice(`Booking #${booking.id} is now cancelled.`)
      setPendingCancel(null)
      await reload(true)
    } catch (e) {
      setDialogError(e.message)
    } finally {
      setBusyId(null)
    }
  }

  const empty = filtering
    ? <EmptyState icon={SearchX} title="No bookings match your filters" action={<Button variant="secondary" size="sm" onClick={() => { setQuery(''); setStatus('ALL'); reset() }}>Clear filters</Button>}>
      Try a different search or status.</EmptyState>
    : <EmptyState icon={Inbox} title="No bookings yet">Bookings appear here as soon as students enroll.</EmptyState>

  return (
    <div className="stack">
      <Alert type="success" onClose={() => setNotice('')}>{notice}</Alert>
      <Alert type="error" onClose={() => setActionError('')}>{actionError}</Alert>

      {error ? (
        <Alert type="error"><strong>Bookings could not be loaded.</strong> {error}{' '}
          <button type="button" className="link-btn" onClick={() => reload()}>Try again</button></Alert>
      ) : (
        <>
          <div className="toolbar">
            <SearchInput label="Search bookings" placeholder="Search student or course" value={query}
              onChange={(e) => { setQuery(e.target.value); reset() }} />
            <FilterSelect label="Filter by status" value={status} onChange={(e) => { setStatus(e.target.value); reset() }}>
              <option value="ALL">All statuses</option>
              {STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}
            </FilterSelect>
          </div>
          <AdminBookingsTable
            bookings={pageItems} loading={loading} pagination={pagination} empty={empty}
            actions={(b) => (
              <span className="actions">
                <select className="select select-sm" aria-label={`Status for booking ${b.id}`} value={b.status}
                  disabled={Boolean(busyId)} onChange={(e) => requestStatus(b, e.target.value)}>
                  {STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}
                </select>
                <Button variant="ghost" size="sm" iconOnly icon={Eye} aria-label={`View booking ${b.id}`} title="View details" onClick={() => setDetailId(b.id)} />
              </span>
            )}
          />
        </>
      )}

      {detailId && <BookingDetails id={detailId} onClose={() => setDetailId(null)} />}

      {pendingCancel && (
        <ConfirmDialog
          title="Cancel this booking?" confirmLabel="Cancel booking" cancelLabel="Keep booking"
          loading={busyId === pendingCancel.id} error={dialogError} onConfirm={confirmCancel}
          onCancel={() => { if (!busyId) setPendingCancel(null) }}
        >
          The booking by <strong>{pendingCancel.student.fullName}</strong> for <strong>{pendingCancel.course.title}</strong> will be cancelled and its seat released.
        </ConfirmDialog>
      )}
    </div>
  )
}
