export function Skeleton({ width = '100%', height = 14, style }) {
  return <span className="skeleton" style={{ width, height, ...style }} aria-hidden="true" />
}

export function CourseCardSkeleton() {
  return (
    <div className="card course-card" aria-hidden="true">
      <div className="row between"><Skeleton width={64} height={20} /><Skeleton width={60} height={20} /></div>
      <Skeleton width="80%" height={20} />
      <Skeleton height={12} /><Skeleton height={12} /><Skeleton width="60%" height={12} />
      <Skeleton width="50%" height={12} style={{ marginTop: 'auto' }} />
    </div>
  )
}

export function CourseGridSkeleton({ count = 6 }) {
  return (
    <div className="course-grid" role="status" aria-label="Loading courses">
      {Array.from({ length: count }, (_, i) => <CourseCardSkeleton key={i} />)}
    </div>
  )
}
