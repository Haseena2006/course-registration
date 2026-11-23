import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Bookmark, Clock, Hash, Star, Tag, UserRound, Users } from 'lucide-react'
import { courseApi } from '../api/courseApi'
import { bookingApi } from '../api/bookingApi'
import { learningApi } from '../api/learningApi'
import { useAuth } from '../context/authContext'
import Alert from '../components/ui/Alert'
import Button from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'
import StatusBadge from '../components/ui/StatusBadge'
import CourseCard from '../components/CourseCard'
import useRefetchOnFocus from '../hooks/useRefetchOnFocus'

function listItems(value) {
  return value ? value.split(/[\n;]+/).map((item) => item.trim()).filter(Boolean) : []
}

export default function CourseDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated, isStudent, isStaff, loading: authLoading } = useAuth()
  const [course, setCourse] = useState(null)
  const [curriculum, setCurriculum] = useState([])
  const [reviews, setReviews] = useState({ reviews: [], averageRating: 0, reviewCount: 0 })
  const [progress, setProgress] = useState(null)
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [enrolled, setEnrolled] = useState(false)
  const [bookingStatus, setBookingStatus] = useState(null)
  const [saved, setSaved] = useState(false)
  const [enrolling, setEnrolling] = useState(false)
  const [notice, setNotice] = useState('')
  const [actionError, setActionError] = useState('')
  const [rating, setRating] = useState(5)
  const [reviewText, setReviewText] = useState('')
  const [reviewBusy, setReviewBusy] = useState(false)

  const load = useCallback(async () => {
    try {
      const [c, outline, summary] = await Promise.all([
        courseApi.get(id), courseApi.curriculum(id), learningApi.reviews(id),
      ])
      setCourse(c)
      setCurriculum(outline.modules || [])
      setReviews(summary)
      if (isStudent) {
        const [bookings, wishlist] = await Promise.all([bookingApi.myBookings(), learningApi.wishlist()])
        const booking = bookings.find((item) => String(item.course.id) === String(id))
        const isEnrolled = booking?.status === 'CONFIRMED' || booking?.status === 'COMPLETED'
        setEnrolled(isEnrolled)
        setBookingStatus(booking?.status || null)
        setSaved(wishlist.some((item) => String(item.courseId) === String(id)))
        if (isEnrolled) {
          const currentProgress = await learningApi.progress(id)
          setProgress(currentProgress)
          const [unlockedOutline] = await Promise.all([courseApi.curriculum(id)])
          setCurriculum(unlockedOutline.modules || [])
        } else setProgress(null)
      }
      setError('')
    } catch (e) {
      setError(e.status === 404 ? 'This course was not found or is no longer available.' : e.message)
    } finally {
      setLoading(false)
    }
  }, [id, isStudent])

  useEffect(() => {
    if (!authLoading) load()
  }, [authLoading, load])
  useRefetchOnFocus(load)

  useEffect(() => {
    if (!course?.category) return
    courseApi.catalog({ category: course.category, sort: 'popular', size: 4 })
      .then((page) => setRelated(page.content.filter((item) => String(item.id) !== String(id)).slice(0, 3)))
      .catch(() => setRelated([]))
  }, [course?.category, id])

  const completedLessons = useMemo(() => new Set(progress?.completedLessonIds || []), [progress])
  const resumeLessonId = new URLSearchParams(location.search).get('lesson')
  const open = course?.status === 'ACTIVE'
  const full = open && course?.availableSeats <= 0
  const pct = course?.capacity ? Math.min(100, Math.round((course.enrolledCount / course.capacity) * 100)) : 0

  async function handleEnroll() {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location.pathname } })
      return
    }
    if (enrolling) return
    setEnrolling(true)
    setActionError('')
    setNotice('')
    try {
      await bookingApi.enroll(id)
      setNotice('You are enrolled in this course. Curriculum and progress tracking are now available.')
      await load()
    } catch (e) {
      setActionError(e.message)
    } finally {
      setEnrolling(false)
    }
  }

  async function toggleWishlist() {
    try {
      if (saved) await learningApi.removeWishlist(id)
      else await learningApi.addWishlist(id)
      setSaved(!saved)
    } catch (e) {
      setActionError(e.message)
    }
  }


  async function submitReview(event) {
    event.preventDefault()
    setReviewBusy(true)
    setActionError('')
    try {
      await learningApi.submitReview(id, { rating, comment: reviewText.trim() })
      setReviewText('')
      setNotice('Thanks for sharing your course review.')
      await load()
    } catch (e) {
      setActionError(e.message)
    } finally {
      setReviewBusy(false)
    }
  }

  if (loading || authLoading) return <Spinner label="Loading course..." />
  if (error && !course) {
    return <main className="container page-body stack"><Alert type="error">{error}</Alert>
      <div><Button to="/courses" variant="secondary" icon={ArrowLeft}>Back to courses</Button></div></main>
  }
  const outcomes = listItems(course.learningOutcomes)
  const prerequisites = listItems(course.prerequisites)
  const enrolledCount = course.enrolledCount || 0

  let action
  if (isStaff) action = <p className="muted text-sm">You are signed in as staff. Manage this course from the staff dashboard.</p>
  else if (enrolled) { const firstLesson = curriculum.flatMap((m) => m.lessons || [])[0]; const targetLesson = progress?.resumeLessonId || firstLesson?.id; action = <Button to={targetLesson ? `/learn/${id}/${targetLesson}` : `/dashboard?tab=learning`} variant="secondary" block>Continue learning</Button> }
  else if (bookingStatus === 'PENDING') action = <Button to="/dashboard?tab=bookings" variant="secondary" block>Enrollment pending · view booking</Button>
  else action = <Button block size="lg" onClick={handleEnroll} loading={enrolling} disabled={!open || full}>
    {!open ? 'Not open for enrollment' : full ? 'Course is full' : isStudent ? 'Enroll now' : 'Log in to enroll'}
  </Button>

  return (
    <main className="container page-body stack">
      <Link to="/courses" className="back-link"><ArrowLeft size={16} aria-hidden="true" />Back to courses</Link>
      <Alert type="error">{error}</Alert>
      <Alert type="success" onClose={() => setNotice('')}>{notice}</Alert>
      <Alert type="error" onClose={() => setActionError('')}>{actionError}</Alert>
      <div className="detail-grid">
        <article className="card card-pad stack detail-main">
          <img className="detail-thumb" src={course.thumbnailUrl || (course.code ? `/course-thumbnails/${course.code.toLowerCase()}.svg` : '/course-thumbnails/fallback.svg')} alt={`${course.title} course illustration`}
            onError={(event) => {
              event.currentTarget.onerror = null
              event.currentTarget.src = '/course-thumbnails/fallback.svg'
            }} />
          <div className="stack" style={{ gap: 'var(--sp-3)' }}>
            <div className="row"><span className="code">{course.code}</span><StatusBadge value={course.status} />
              <span className="tag">{course.level}</span></div>
            <h1>{course.title}</h1>
            <p className="muted">{course.category} · {course.instructor}</p>
          </div>
          <dl className="facts">
            <div><dt><Tag size={16} aria-hidden="true" />Category</dt><dd>{course.category}</dd></div>
            <div><dt><UserRound size={16} aria-hidden="true" />Instructor</dt><dd>{course.instructor}</dd></div>
            <div><dt><Clock size={16} aria-hidden="true" />Duration</dt><dd>{course.durationWeeks} weeks</dd></div>
            <div><dt><Hash size={16} aria-hidden="true" />Language</dt><dd>{course.language || 'English'}</dd></div>
          </dl>
          <section><h2>About this course</h2><p className="pre-wrap">{course.description}</p></section>
          {outcomes.length > 0 && <section><h2>What you’ll learn</h2><ul className="check-list">{outcomes.map((item) => <li key={item}>{item}</li>)}</ul></section>}
          {prerequisites.length > 0 && <section><h2>Prerequisites</h2><ul>{prerequisites.map((item) => <li key={item}>{item}</li>)}</ul></section>}
          {progress && <section className="progress-card">
            <div className="row between"><h2>Your progress</h2><strong>{progress.percentComplete}%</strong></div>
            <div className="meter" role="img" aria-label={`${progress.percentComplete}% complete`}><span style={{ width: `${progress.percentComplete}%` }} /></div>
            <p className="muted text-sm">{progress.completedLessons} of {progress.totalLessons} lessons complete</p>
          </section>}
          <section className="stack">
            <div className="row between"><h2>Course curriculum</h2>
              <span className="muted text-sm">{curriculum.reduce((total, module) => total + module.lessons.length, 0)} lessons</span></div>
            {curriculum.length === 0 ? <p className="muted">The instructor is preparing the course outline.</p> : (
              <div className="curriculum-list">
                {curriculum.map((module) => (
                  <details className="curriculum-module" key={module.id}
                    open={module.lessons.some((lesson) => String(lesson.id) === resumeLessonId)}>
                    <summary><strong>Module {module.moduleOrder}: {module.title}</strong><span>{module.lessons.length} lessons</span></summary>
                    {module.description && <p className="muted text-sm">{module.description}</p>}
                    <ol className="lesson-list">
                      {module.lessons.map((lesson) => <li key={lesson.id}>
                        <div><strong>{lesson.lessonOrder}. {lesson.title}</strong>
                          {lesson.description && <p className="muted text-sm">{lesson.description}</p>}
                          {lesson.videoUrl && <a className="text-link" href={lesson.videoUrl} target="_blank" rel="noreferrer">Open external lesson resource</a>}
                        </div>
                        {enrolled && <Button size="sm" variant="secondary" to={`/learn/${id}/${lesson.id}`}>{completedLessons.has(lesson.id) ? 'Review lesson' : 'Read lesson'}</Button>}
                      </li>)}
                    </ol>
                  </details>
                ))}
              </div>
            )}
            {curriculum.some((module) => module.lessons.some((lesson) => lesson.videoUrl)) &&
              <p className="muted text-sm">Lesson links open external providers; CourseHub stores links but does not host video.</p>}
          </section>
          <section className="stack">
            <div className="row between"><h2>Student reviews</h2><span className="rating"><Star size={16} fill="currentColor" /> {reviews.averageRating || '—'} ({reviews.reviewCount})</span></div>
            {reviews.reviews?.length ? reviews.reviews.map((review) => <article className="review-card" key={review.id}>
              <div className="row between"><strong>{review.studentName}</strong><span className="rating">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span></div>
              <p>{review.comment}</p>
            </article>) : <p className="muted">No student reviews yet.</p>}
            {enrolled && <form className="review-form stack" onSubmit={submitReview}>
              <h3>Share your experience</h3>
              <label className="field"><span className="field-label">Rating</span>
                <select className="select" value={rating} onChange={(event) => setRating(Number(event.target.value))}>
                  {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} star{value === 1 ? '' : 's'}</option>)}
                </select>
              </label>
              <label className="field"><span className="field-label">Review</span>
                <textarea className="textarea" required maxLength={2000} rows={3} value={reviewText}
                  onChange={(event) => setReviewText(event.target.value)} />
              </label>
              <Button type="submit" loading={reviewBusy} disabled={!reviewText.trim()}>Submit review</Button>
            </form>}
          </section>
        </article>
        <aside className="card card-pad stack detail-side" aria-label="Enrollment">
          <h2>Enrollment</h2>
          <div><div className="row between text-sm"><span className="muted">Seats</span><strong>{enrolledCount} of {course.capacity} taken</strong></div>
            <div className={`meter ${full ? 'full' : ''}`} role="img" aria-label={`${pct}% of seats taken`}><span style={{ width: `${pct}%` }} /></div>
            <p className={`text-sm ${full ? 'text-danger' : 'muted'}`}>{!open ? 'This course is not currently open.' : full ? 'No seats are available.' : `${course.availableSeats} seats available`}</p>
          </div>
          {action}
          {isStudent && <Button variant="secondary" icon={Bookmark} onClick={toggleWishlist}>{saved ? 'Remove from saved courses' : 'Save to wishlist'}</Button>}
          <p className="muted text-sm"><Users size={15} aria-hidden="true" /> {enrolledCount} learners enrolled</p>
        </aside>
      </div>
      {related.length > 0 && <section className="stack"><h2>Related courses</h2><div className="course-grid">{related.map((item) => <CourseCard key={item.id} course={item} />)}</div></section>}
    </main>
  )
}
