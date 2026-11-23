import { Link } from 'react-router-dom'
import { Clock, Users } from 'lucide-react'
import StatusBadge from './ui/StatusBadge'
import Button from './ui/Button'
import { seatLabel } from '../utils/format'

/** Consistent course tile. `action` is an optional enrollment control placed beside "View details". */
export default function CourseCard({ course, action }) {
  const closed = course.status !== 'ACTIVE'
  const thumbnail = course.thumbnailUrl || (course.code ? `/course-thumbnails/${course.code.toLowerCase()}.svg` : '/course-thumbnails/fallback.svg')
  const full = !closed && course.availableSeats <= 0
  return (
    <article className="card course-card">
      <img className="course-thumb" src={thumbnail} alt={`${course.title} course illustration`} loading="lazy"
        onError={(event) => {
          event.currentTarget.onerror = null
          event.currentTarget.src = '/course-thumbnails/fallback.svg'
        }} />
      <div className="row between">
        <span className="code">{course.code}</span>
        <div className="row">
          {course.level && <span className="tag">{course.level}</span>}
          <StatusBadge value={full ? 'FULL' : course.status} />
        </div>
      </div>
      <div>
        <h3 className="course-title"><Link to={`/courses/${course.id}`}>{course.title}</Link></h3>
        <p className="muted text-sm">{course.category} &middot; {course.instructor}</p>
      </div>
      <p className="course-desc">{course.description}</p>
      <ul className="course-meta">
        <li><Clock size={14} aria-hidden="true" />{course.durationWeeks} {course.durationWeeks === 1 ? 'week' : 'weeks'}</li>
        <li className={full ? 'text-danger' : ''}><Users size={14} aria-hidden="true" />{seatLabel(course)}</li>
      </ul>
      <div className="course-actions">
        <Button to={`/courses/${course.id}`} variant="secondary" size="sm">View details</Button>
        {action}
      </div>
    </article>
  )
}
