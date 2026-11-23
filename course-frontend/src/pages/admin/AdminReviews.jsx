import { useMemo, useState } from 'react'
import { Star } from 'lucide-react'
import { courseApi } from '../../api/courseApi'
import { learningApi } from '../../api/learningApi'
import useResource from '../../hooks/useResource'
import usePagination from '../../hooks/usePagination'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import DataTable from '../../components/ui/DataTable'
import EmptyState from '../../components/ui/EmptyState'
import { FilterSelect, SearchInput } from '../../components/ui/Field'

export default function AdminReviews() {
  const { data, loading, error, reload } = useResource(async () => {
    const [reviews, courses] = await Promise.all([learningApi.adminReviews(), courseApi.listAll()])
    return { reviews, courses }
  })
  const [query, setQuery] = useState('')
  const [visibility, setVisibility] = useState('ALL')
  const [actionError, setActionError] = useState('')
  const courses = useMemo(() => new Map((data?.courses || []).map((course) => [course.id, course])), [data?.courses])
  const rows = useMemo(() => (data?.reviews || []).filter((review) => {
    const course = courses.get(review.courseId)
    const term = query.trim().toLowerCase()
    return (visibility === 'ALL' || review.visibility === visibility)
      && (!term || `${review.studentName} ${review.comment} ${course?.title || ''}`.toLowerCase().includes(term))
  }), [data, courses, query, visibility])
  const { pageItems, pagination, reset } = usePagination(rows, 10)

  async function moderate(review) {
    setActionError('')
    try { await learningApi.moderateReview(review.id, review.visibility === 'VISIBLE' ? 'HIDDEN' : 'VISIBLE'); await reload(true) }
    catch (e) { setActionError(e.message) }
  }

  const columns = [
    { key: 'student', header: 'Student', render: (review) => review.studentName },
    { key: 'course', header: 'Course', render: (review) => courses.get(review.courseId)?.title || `Course #${review.courseId}` },
    { key: 'rating', header: 'Rating', render: (review) => <span className="rating"><Star size={15} fill="currentColor" />{review.rating}/5</span> },
    { key: 'comment', header: 'Review', render: (review) => <span className="review-snippet">{review.comment}</span> },
    { key: 'visibility', header: 'Visibility', render: (review) => review.visibility },
    { key: 'action', header: 'Action', render: (review) => <Button size="sm" variant="secondary" onClick={() => moderate(review)}>
      {review.visibility === 'VISIBLE' ? 'Hide' : 'Restore'}
    </Button> },
  ]

  if (error) return <Alert type="error">{error} <button type="button" className="link-btn" onClick={() => reload()}>Try again</button></Alert>
  return <div className="stack">
    <Alert type="error">{actionError}</Alert>
    <div className="toolbar">
      <SearchInput label="Search reviews" placeholder="Search course, student or review" value={query}
        onChange={(event) => { setQuery(event.target.value); reset() }} />
      <FilterSelect label="Filter reviews" value={visibility} onChange={(event) => { setVisibility(event.target.value); reset() }}>
        <option value="ALL">All reviews</option><option value="VISIBLE">Visible</option><option value="HIDDEN">Hidden</option>
      </FilterSelect>
    </div>
    <DataTable caption="Course reviews" columns={columns} rows={pageItems} rowKey={(review) => review.id} loading={loading}
      pagination={pagination} empty={<EmptyState icon={Star} title="No reviews found">Student reviews will appear here after submission.</EmptyState>} />
  </div>
}
