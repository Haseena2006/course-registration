import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SearchX, BookOpen } from 'lucide-react'
import { courseApi } from '../api/courseApi'
import CourseCard from './CourseCard'
import Alert from './ui/Alert'
import Button from './ui/Button'
import EmptyState from './ui/EmptyState'
import { CourseGridSkeleton } from './ui/Skeleton'
import { SearchInput, FilterSelect } from './ui/Field'

/** Search, filtering and pagination are applied by the catalogue API. */
export default function CourseBrowser({ renderAction }) {
  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('q') || '')
  const [category, setCategory] = useState(searchParams.get('category') || '')
  const [level, setLevel] = useState('')
  const [duration, setDuration] = useState('')
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest')
  const [page, setPage] = useState(0)
  const [categories, setCategories] = useState([])
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refresh, setRefresh] = useState(0)
  const requestId = useRef(0)

  useEffect(() => {
    courseApi.categories().then(setCategories).catch(() => setCategories([]))
  }, [])

  useEffect(() => {
    const request = ++requestId.current
    const timeout = setTimeout(() => {
      const durationRange = {
        short: { maxWeeks: 4 },
        medium: { minWeeks: 5, maxWeeks: 8 },
        long: { minWeeks: 9 },
      }[duration] || {}
      setLoading(true)
      courseApi.catalog({ q: query.trim(), category, level, sort, page, size: 12, ...durationRange })
        .then((response) => {
          if (request === requestId.current) {
            setResult(response)
            setError('')
          }
        })
        .catch((e) => {
          if (request === requestId.current) setError(e.message)
        })
        .finally(() => {
          if (request === requestId.current) setLoading(false)
        })
    }, 180)
    return () => clearTimeout(timeout)
  }, [query, category, level, duration, sort, page, refresh])

  const activeFilters = query.trim() !== '' || category !== '' || level !== '' || duration !== ''
  function clearFilters() {
    setQuery('')
    setCategory('')
    setLevel('')
    setDuration('')
    setSort('newest')
    setPage(0)
  }

  return (
    <div className="stack">
      <div className="toolbar catalog-toolbar">
        <SearchInput label="Search courses" placeholder="Search title, instructor or category" value={query}
          onChange={(e) => { setQuery(e.target.value); setPage(0) }} />
        <FilterSelect label="Category" value={category} onChange={(e) => { setCategory(e.target.value); setPage(0) }}>
          <option value="">All categories</option>
          {categories.map((item) => <option key={item} value={item}>{item}</option>)}
        </FilterSelect>
        <FilterSelect label="Difficulty" value={level} onChange={(e) => { setLevel(e.target.value); setPage(0) }}>
          <option value="">All levels</option>
          <option>Beginner</option><option>Intermediate</option><option>Advanced</option>
        </FilterSelect>
        <FilterSelect label="Duration" value={duration} onChange={(e) => { setDuration(e.target.value); setPage(0) }}>
          <option value="">Any duration</option><option value="short">Up to 4 weeks</option>
          <option value="medium">5–8 weeks</option><option value="long">9+ weeks</option>
        </FilterSelect>
        <FilterSelect label="Sort courses" value={sort} onChange={(e) => { setSort(e.target.value); setPage(0) }}>
          <option value="newest">Newest</option><option value="popular">Most popular</option><option value="name">Course name</option>
        </FilterSelect>
      </div>
      {error ? (
        <Alert type="error"><strong>Courses could not be loaded.</strong> {error}{' '}
        <button type="button" className="link-btn" onClick={() => setRefresh((value) => value + 1)}>Try again</button></Alert>
      ) : loading ? (
        <CourseGridSkeleton />
      ) : result?.content?.length === 0 ? (
        <EmptyState bordered icon={activeFilters ? SearchX : BookOpen} title={activeFilters ? 'No courses match your search' : 'No courses available yet'}
          action={activeFilters ? <Button variant="secondary" size="sm" onClick={clearFilters}>Clear filters</Button> : null}>
          {activeFilters ? 'Try another category or keyword.' : 'Courses will appear here as soon as the catalogue is available.'}
        </EmptyState>
      ) : (
        <>
          <div className="row between">
            <p className="muted text-sm" aria-live="polite">
              {result?.totalElements ?? 0} {result?.totalElements === 1 ? 'course' : 'courses'} · Page {(result?.page ?? 0) + 1} of {Math.max(result?.totalPages ?? 1, 1)}
            </p>
            {activeFilters && <button className="link-btn text-sm" type="button" onClick={clearFilters}>Clear all filters</button>}
          </div>
          <div className="course-grid">
            {result.content.map((course) => <CourseCard key={course.id} course={course} action={renderAction?.(course)} />)}
          </div>
          {result.totalPages > 1 && (
            <nav className="pagination" aria-label="Course pages">
              <Button variant="secondary" size="sm" disabled={page === 0} onClick={() => setPage((value) => value - 1)}>Previous</Button>
              <span className="muted text-sm">Page {page + 1} of {result.totalPages}</span>
              <Button variant="secondary" size="sm" disabled={page + 1 >= result.totalPages}
                onClick={() => setPage((value) => value + 1)}>Next</Button>
            </nav>
          )}
        </>
      )}
    </div>
  )
}
