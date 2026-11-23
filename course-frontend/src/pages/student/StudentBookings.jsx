import { useState } from 'react'
import { CalendarX2, SearchX } from 'lucide-react'
import { bookingApi } from '../../api/bookingApi'
import useResource from '../../hooks/useResource'
import usePagination from '../../hooks/usePagination'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import EmptyState from '../../components/ui/EmptyState'
import { FilterSelect, SearchInput } from '../../components/ui/Field'
import BookingsTable from '../../components/BookingsTable'

export default function StudentBookings({ onNavigate }) {
  const { data, loading, error, reload } = useResource(() => bookingApi.myBookings())
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('ALL')
  const [target, setTarget] = useState(null)
  const [cancelling, setCancelling] = useState(false)
  const [dialogError, setDialogError] = useState('')
  const [notice, setNotice] = useState('')

  const bookings = data ?? []
  const q = query.trim().toLowerCase()
  const filtered = bookings.filter((b) => (status === 'ALL' || b.status === status)
    && (!q || b.course.title.toLowerCase().includes(q) || b.course.code.toLowerCase().includes(q)))
  const { pageItems, pagination, reset } = usePagination(filtered, 8)
  const filtering = q !== '' || status !== 'ALL'

  async function confirmCancel() {
    if (cancelling) return
    setCancelling(true)
    setDialogError('')
    try {
      await bookingApi.cancel(target.id)
      setNotice(`Your booking for ${target.course.title} was cancelled.`)
      setTarget(null)
      await reload(true)
    } catch (e) {
      setDialogError(e.message)
    } finally {
      setCancelling(false)
    }
  }

  const empty = filtering
    ? <EmptyState icon={SearchX} title="No matching bookings" action={<Button variant="secondary" size="sm" onClick={() => { setQuery(''); setStatus('ALL'); reset() }}>Clear filters</Button>}>
      Try a different search or status.</EmptyState>
    : <EmptyState icon={CalendarX2} title="You have no bookings" action={<Button size="sm" onClick={() => onNavigate('courses')}>Explore courses</Button>}>
      When you enroll in a course, your booking will be listed here.</EmptyState>

  return (
    <div className="stack">
      <Alert type="success" onClose={() => setNotice('')}>{notice}</Alert>
      {error ? (
        <Alert type="error"><strong>Your bookings could not be loaded.</strong> {error}{' '}
          <button type="button" className="link-btn" onClick={() => reload()}>Try again</button></Alert>
      ) : (
        <>
          <div className="toolbar">
            <SearchInput label="Search bookings" placeholder="Search course or code" value={query}
              onChange={(e) => { setQuery(e.target.value); reset() }} />
            <FilterSelect label="Filter by status" value={status} onChange={(e) => { setStatus(e.target.value); reset() }}>
              <option value="ALL">All statuses</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="PENDING">Pending</option>
              <option value="CANCELLED">Cancelled</option>
            </FilterSelect>
          </div>
          <BookingsTable bookings={pageItems} loading={loading} pagination={pagination} empty={empty}
            onCancel={setTarget} busyId={cancelling && target ? target.id : null} />
        </>
      )}

      {target && (
        <ConfirmDialog
          title="Cancel this booking?" confirmLabel="Cancel booking" cancelLabel="Keep booking"
          loading={cancelling} error={dialogError} onConfirm={confirmCancel}
          onCancel={() => { if (!cancelling) { setTarget(null); setDialogError('') } }}
        >
          Your seat in <strong>{target.course.title}</strong> ({target.course.code}) will be released.
        </ConfirmDialog>
      )}
    </div>
  )
}
