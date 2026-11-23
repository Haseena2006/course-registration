import { useState } from 'react'
import { BookmarkX } from 'lucide-react'
import { learningApi } from '../../api/learningApi'
import useResource from '../../hooks/useResource'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import CourseCard from '../../components/CourseCard'
import EmptyState from '../../components/ui/EmptyState'
import { CourseGridSkeleton } from '../../components/ui/Skeleton'

export default function StudentWishlist() {
  const { data, loading, error, reload } = useResource(() => learningApi.wishlist())
  const [actionError, setActionError] = useState('')
  async function remove(courseId) {
    setActionError('')
    try { await learningApi.removeWishlist(courseId); await reload(true) } catch (e) { setActionError(e.message) }
  }
  const courses = data || []

  return <div className="stack">
    <Alert type="error">{actionError}</Alert>
    {error ? <Alert type="error">{error} <button className="link-btn" type="button" onClick={() => reload()}>Try again</button></Alert>
      : loading ? <CourseGridSkeleton />
        : courses.length === 0 ? <EmptyState icon={BookmarkX} title="No saved courses yet" action={<Button to="/courses">Browse courses</Button>}>
          Save interesting courses to revisit them later.</EmptyState>
          : <div className="course-grid">{courses.map((item) => <CourseCard key={item.courseId} course={{ ...item, id: item.courseId }}
            action={<Button size="sm" variant="secondary" onClick={() => remove(item.courseId)}>Remove</Button>} />)}</div>}
  </div>
}
