import { useState } from 'react'
import { BookOpenCheck, Eye, Library, Pencil, Plus, Power, SearchX, Trash2 } from 'lucide-react'
import { courseApi } from '../../api/courseApi'
import useResource from '../../hooks/useResource'
import usePagination from '../../hooks/usePagination'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import DataTable from '../../components/ui/DataTable'
import EmptyState from '../../components/ui/EmptyState'
import { FilterSelect, SearchInput } from '../../components/ui/Field'
import Modal from '../../components/ui/Modal'
import StatusBadge from '../../components/ui/StatusBadge'
import CourseForm from '../../components/CourseForm'
import CurriculumManager from '../../components/CurriculumManager'

export default function AdminCourses() {
  const { data, loading, error, reload } = useResource(() => courseApi.listAll())
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('ALL')
  const [viewing, setViewing] = useState(null)
  const [curriculumCourse, setCurriculumCourse] = useState(null)
  const [form, setForm] = useState(null) // null = closed, {} = create, course = edit
  const [deleting, setDeleting] = useState(null)
  const [deleteBusy, setDeleteBusy] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [togglingId, setTogglingId] = useState(null)
  const [notice, setNotice] = useState('')
  const [actionError, setActionError] = useState('')

  const courses = data ?? []
  const q = query.trim().toLowerCase()
  const filtered = courses.filter((c) => (status === 'ALL' || c.status === status)
    && (!q || [c.title, c.code, c.category, c.instructor].some((t) => t.toLowerCase().includes(q))))
  const { pageItems, pagination, reset } = usePagination(filtered, 8)
  const filtering = q !== '' || status !== 'ALL'

  async function toggleStatus(course) {
    if (togglingId) return
    const next = course.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
    setTogglingId(course.id)
    setNotice('')
    setActionError('')
    try {
      await courseApi.setStatus(course.id, next)
      setNotice(`${course.code} is now ${next.toLowerCase()}.`)
      await reload(true)
    } catch (e) {
      setActionError(e.message)
    } finally {
      setTogglingId(null)
    }
  }

  async function confirmDelete() {
    if (deleteBusy) return
    setDeleteBusy(true)
    setDeleteError('')
    try {
      await courseApi.remove(deleting.id)
      setNotice(`Course ${deleting.code} was deleted.`)
      setDeleting(null)
      await reload(true)
    } catch (e) {
      setDeleteError(e.message)
    } finally {
      setDeleteBusy(false)
    }
  }

  async function handleSaved(saved, wasEdit) {
    setNotice(wasEdit ? `Course ${saved.code} was updated.` : `Course ${saved.code} was created.`)
    setForm(null)
    await reload(true)
  }

  const columns = [
    { key: 'title', header: 'Course name', render: (c) => <div className="cell"><strong>{c.title}</strong><span className="cell-sub">{c.category} &middot; {c.instructor}</span></div> },
    { key: 'code', header: 'Course code', render: (c) => <span className="code">{c.code}</span> },
    { key: 'duration', header: 'Duration', render: (c) => `${c.durationWeeks} ${c.durationWeeks === 1 ? 'week' : 'weeks'}` },
    { key: 'seats', header: 'Seats', render: (c) => `${c.enrolledCount} / ${c.capacity}` },
    { key: 'status', header: 'Status', render: (c) => <StatusBadge value={c.status} /> },
    {
      key: 'actions', header: 'Actions', className: 'col-actions',
      render: (c) => (
        <span className="actions">
          <Button variant="ghost" size="sm" iconOnly icon={Eye} aria-label={`View ${c.title}`} title="View" onClick={() => setViewing(c)} />
          <Button variant="ghost" size="sm" iconOnly icon={Pencil} aria-label={`Edit ${c.title}`} title="Edit" onClick={() => setForm(c)} />
          <Button variant="ghost" size="sm" iconOnly icon={BookOpenCheck} aria-label={`Manage curriculum for ${c.title}`} title="Curriculum"
            onClick={() => setCurriculumCourse(c)} />
          <Button variant="ghost" size="sm" iconOnly icon={Power} loading={togglingId === c.id} disabled={Boolean(togglingId)}
            aria-label={c.status === 'ACTIVE' ? `Deactivate ${c.title}` : `Activate ${c.title}`}
            title={c.status === 'ACTIVE' ? 'Deactivate' : 'Activate'} onClick={() => toggleStatus(c)} />
          <Button variant="ghost" size="sm" iconOnly icon={Trash2} aria-label={`Delete ${c.title}`} title="Delete"
            onClick={() => { setDeleteError(''); setDeleting(c) }} />
        </span>
      ),
    },
  ]

  const empty = filtering
    ? <EmptyState icon={SearchX} title="No courses match your filters" action={<Button variant="secondary" size="sm" onClick={() => { setQuery(''); setStatus('ALL'); reset() }}>Clear filters</Button>}>
      Try a different keyword or status.</EmptyState>
    : <EmptyState icon={Library} title="No courses yet" action={<Button size="sm" icon={Plus} onClick={() => setForm({})}>Add course</Button>}>
      Create the first course to open enrollment.</EmptyState>

  return (
    <div className="stack">
      <Alert type="success" onClose={() => setNotice('')}>{notice}</Alert>
      <Alert type="error" onClose={() => setActionError('')}>{actionError}</Alert>

      {error ? (
        <Alert type="error"><strong>Courses could not be loaded.</strong> {error}{' '}
          <button type="button" className="link-btn" onClick={() => reload()}>Try again</button></Alert>
      ) : (
        <>
          <div className="toolbar">
            <SearchInput label="Search courses" placeholder="Search name, code or instructor" value={query}
              onChange={(e) => { setQuery(e.target.value); reset() }} />
            <FilterSelect label="Filter by status" value={status} onChange={(e) => { setStatus(e.target.value); reset() }}>
              <option value="ALL">All statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </FilterSelect>
            <Button icon={Plus} onClick={() => setForm({})}>Add course</Button>
          </div>
          <DataTable caption="Courses" columns={columns} rows={pageItems} rowKey={(c) => c.id} loading={loading} empty={empty} pagination={pagination} />
        </>
      )}

      {viewing && (
        <Modal title={viewing.title} onClose={() => setViewing(null)} footer={
          <>
            <Button variant="secondary" onClick={() => setViewing(null)}>Close</Button>
            <Button icon={Pencil} onClick={() => { setForm(viewing); setViewing(null) }}>Edit course</Button>
          </>
        }>
          <dl className="dl">
            <div><dt>Course code</dt><dd>{viewing.code}</dd></div>
            <div><dt>Category</dt><dd>{viewing.category}</dd></div>
            <div><dt>Instructor</dt><dd>{viewing.instructor}</dd></div>
            <div><dt>Duration</dt><dd>{viewing.durationWeeks} {viewing.durationWeeks === 1 ? 'week' : 'weeks'}</dd></div>
            <div><dt>Seats</dt><dd>{viewing.enrolledCount} booked of {viewing.capacity} ({viewing.availableSeats} available)</dd></div>
            <div><dt>Status</dt><dd><StatusBadge value={viewing.status} /></dd></div>
          </dl>
          <p className="pre-wrap text-sm">{viewing.description}</p>
        </Modal>
      )}

      {form && (
        <Modal title={form.id ? `Edit course: ${form.code}` : 'Add a new course'} size="lg" onClose={() => setForm(null)}>
          <CourseForm course={form.id ? form : null} onSaved={handleSaved} onCancel={() => setForm(null)} />
        </Modal>
      )}

      {curriculumCourse && (
        <Modal title={`Curriculum: ${curriculumCourse.title}`} size="lg" onClose={() => setCurriculumCourse(null)}>
          <CurriculumManager courseId={curriculumCourse.id} />
        </Modal>
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete this course?" confirmLabel="Delete course" loading={deleteBusy} error={deleteError}
          onConfirm={confirmDelete} onCancel={() => { if (!deleteBusy) setDeleting(null) }}
        >
          <strong>{deleting.title}</strong> ({deleting.code}) will be permanently removed. A course that already has bookings cannot be deleted; deactivate it instead.
        </ConfirmDialog>
      )}
    </div>
  )
}
