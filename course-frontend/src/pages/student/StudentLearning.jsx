import { useMemo } from 'react'
import { ArrowRight, BookOpenCheck } from 'lucide-react'
import { bookingApi } from '../../api/bookingApi'
import { learningApi } from '../../api/learningApi'
import useResource from '../../hooks/useResource'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import { Skeleton } from '../../components/ui/Skeleton'

export default function StudentLearning() {
  const { data, loading, error, reload } = useResource(async () => {
    const bookings = await bookingApi.myBookings()
    return Promise.all(bookings.filter((booking) => ['CONFIRMED', 'COMPLETED'].includes(booking.status))
      .map(async (booking) => {
        try {
          return { booking, progress: await learningApi.progress(booking.course.id) }
        } catch {
          return { booking, progress: null }
        }
      }))
  })
  const courses = useMemo(() => data || [], [data])

  if (loading) return <div className="stack">{[1, 2, 3].map((item) => <Skeleton key={item} height={100} />)}</div>
  if (error) return <Alert type="error">{error} <button type="button" className="link-btn" onClick={() => reload()}>Try again</button></Alert>
  if (!courses.length) return <EmptyState icon={BookOpenCheck} title="Your learning space is ready">
    Enroll in a course to access its curriculum and track your progress.
    <div><Button to="/courses">Explore courses</Button></div>
  </EmptyState>

  return <section className="learning-list">
    {courses.map(({ booking, progress }) => {
      const resume = progress?.resumeLessonId
      const url = resume ? `/learn/${booking.course.id}/${resume}` : `/courses/${booking.course.id}`
      return <article className="card learning-card" key={booking.id}>
        <div><span className="eyebrow">{booking.course.category}</span><h2>{booking.course.title}</h2>
          <p className="muted text-sm">{progress?.completedLessons || 0} of {progress?.totalLessons || 0} lessons · {progress?.percentComplete || 0}% complete</p>
          <div className="meter"><span style={{ width: `${progress?.percentComplete || 0}%` }} /></div>
        </div>
        <Button to={url} iconRight={ArrowRight}>{progress?.percentComplete === 100 ? 'Review course' : resume ? 'Resume learning' : 'Start learning'}</Button>
      </article>
    })}
    <p className="muted text-sm">Open a course to read its lessons in sequence. Your completed lesson progress is saved to your account.</p>
  </section>
}
