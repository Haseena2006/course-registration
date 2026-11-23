import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight, BookOpen, Bookmark, BarChart3, ChevronDown,
  HelpCircle, Compass, GraduationCap, House, LogIn, Menu, Search,
  ShieldCheck, Sparkles, Users
} from 'lucide-react'
import { courseApi } from '../api/courseApi'
import { learningApi } from '../api/learningApi'
import { useAuth } from '../context/authContext'
import CourseCard from '../components/CourseCard'
import Button from '../components/ui/Button'
import Alert from '../components/ui/Alert'
import { CourseGridSkeleton } from '../components/ui/Skeleton'
import Logo from '../components/layout/Logo'

const categoryIcons = [BookOpen, BarChart3, Compass, GraduationCap, ShieldCheck, Sparkles]

export default function LandingPage() {
  const { isAuthenticated, isStaff, user } = useAuth()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [courses, setCourses] = useState([])
  const [popular, setPopular] = useState([])
  const [categories, setCategories] = useState([])
  const [stats, setStats] = useState(null)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [mobileNav, setMobileNav] = useState(false)

  useEffect(() => {
    let active = true
    Promise.allSettled([
      courseApi.catalog({ sort: 'newest', size: 100 }),
      courseApi.catalog({ sort: 'popular', size: 6 }),
      courseApi.categories(),
      courseApi.publicStats(),
      learningApi.featuredReviews(),
    ]).then((results) => {
      if (!active) return
      const [catalog, trending, categoryList, platformStats, feedback] = results
      if (catalog.status === 'fulfilled') setCourses(catalog.value.content || [])
      else setError(catalog.reason?.message || 'Unable to load the course catalogue.')
      if (trending.status === 'fulfilled') setPopular(trending.value.content || [])
      if (categoryList.status === 'fulfilled') setCategories(categoryList.value || [])
      if (platformStats.status === 'fulfilled') setStats(platformStats.value)
      if (feedback.status === 'fulfilled') setReviews(feedback.value || [])
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const categoryCounts = useMemo(() => {
    const counts = new Map()
    courses.forEach((course) => counts.set(course.category, (counts.get(course.category) || 0) + 1))
    return counts
  }, [courses])
  const dashboardPath = isStaff ? '/staff/dashboard' : '/dashboard'

  function submitSearch(event) {
    event.preventDefault()
    navigate(`/courses${search.trim() ? `?q=${encodeURIComponent(search.trim())}` : ''}`)
  }

  return (
    <div className="academy-app">
      {mobileNav && <button className="academy-scrim" aria-label="Close navigation" onClick={() => setMobileNav(false)} />}
      <aside className={`academy-sidebar ${mobileNav ? 'is-open' : ''}`}>
        <div className="academy-brand"><Logo inverse /><span>LEARNING SPACE</span></div>
        <div className="academy-nav-label">MENU</div>
        <nav className="academy-nav" aria-label="CourseHub navigation">
          <Link to="/" className="academy-nav-item is-active" onClick={() => setMobileNav(false)}><House />Home</Link>
          <Link to="/courses" className="academy-nav-item" onClick={() => setMobileNav(false)}><BookOpen />Explore courses</Link>
          <a href="#academy-categories" className="academy-nav-item" onClick={() => setMobileNav(false)}><Compass />Categories</a>
          {isAuthenticated
            ? <Link to={dashboardPath} className="academy-nav-item" onClick={() => setMobileNav(false)}><BarChart3 />Dashboard</Link>
            : <Link to="/login" className="academy-nav-item" onClick={() => setMobileNav(false)}><Bookmark />My learning</Link>}
        </nav>
        <div className="academy-nav-label academy-nav-label-spaced">ACCOUNT</div>
        <nav className="academy-nav" aria-label="Account navigation">
          {isAuthenticated
            ? <Link to={dashboardPath} className="academy-nav-item" onClick={() => setMobileNav(false)}><Users />{isStaff ? 'Staff workspace' : 'Account'}</Link>
            : <><Link to="/login" className="academy-nav-item" onClick={() => setMobileNav(false)}><LogIn />Student login</Link><Link to="/staff/login" className="academy-nav-item" onClick={() => setMobileNav(false)}><ShieldCheck />Staff login</Link></>}
          <a href="#academy-help" className="academy-nav-item" onClick={() => setMobileNav(false)}><HelpCircle />Help & support</a>
        </nav>
        <div className="academy-sidebar-bottom">
          <div className="academy-help-card"><span className="academy-help-icon"><Sparkles size={17}/></span><strong>Keep growing</strong><p>Build practical skills one course at a time.</p><Link to="/courses">Find a course <ArrowRight size={14}/></Link></div>
          <div className="academy-sidebar-foot">© 2026 CourseHub</div>
        </div>
      </aside>

      <main className="academy-main">
        <header className="academy-topbar">
          <button className="academy-mobile-menu" onClick={() => setMobileNav(true)} aria-label="Open navigation"><Menu/></button>
          <form className="academy-search" onSubmit={submitSearch}>
            <Search size={18}/><input aria-label="Search courses" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Explore courses, skills and instructors..."/><kbd>⌕</kbd>
          </form>
          <div className="academy-top-actions">
            <Link to="/courses" className="academy-top-link">Browse catalogue</Link>
            {isAuthenticated ? <Link to={dashboardPath} className="academy-user-chip"><span className="academy-avatar">{(user?.fullName || 'U').charAt(0).toUpperCase()}</span><span><strong>{user?.fullName}</strong><small>{isStaff ? 'Staff' : 'Student'}</small></span><ChevronDown size={15}/></Link>
              : <><Link to="/login" className="academy-top-login">Log in</Link><Button to="/register" size="sm">Get started</Button></>}
          </div>
        </header>

        <div className="academy-content">
          <section className="academy-welcome">
            <div className="academy-welcome-copy">
              <span className="academy-kicker"><Sparkles size={14}/> YOUR LEARNING JOURNEY STARTS HERE</span>
              <h1>Learn something<br/><em>extraordinary.</em></h1>
              <p>Discover practical courses, learn from experienced instructors, and build skills that move you forward.</p>
              <div className="academy-welcome-actions"><Button to="/courses" size="lg" iconRight={ArrowRight}>Explore all courses</Button><Link to={isAuthenticated ? dashboardPath : '/register'} className="academy-text-action">{isAuthenticated ? 'Open my dashboard' : 'Create free account'} <ArrowRight size={16}/></Link></div>
              <div className="academy-social-proof"><div className="academy-proof-avatars"><span>H</span><span>A</span><span>S</span><span>+</span></div><span><strong>{stats?.students?.toLocaleString?.() || 'Join our learners'}</strong><small>{stats?.students ? ' learners growing with CourseHub' : ' and start learning today'}</small></span></div>
            </div>
            <div className="academy-welcome-art" aria-label="Online learning illustration">
              <div className="academy-art-orbit orbit-one"/><div className="academy-art-orbit orbit-two"/>
              <div className="academy-art-window"><div className="academy-art-window-head"><i/><i/><i/><span>your next chapter</span></div><div className="academy-art-window-body"><div className="academy-art-side"><b/><b/><b/><b/></div><div className="academy-art-board"><div className="academy-art-board-title"/><div className="academy-art-bars"><i/><i/><i/><i/><i/></div><div className="academy-art-mini-cards"><b/><b/><b/></div></div></div></div>
              <div className="academy-float-card float-course"><span><BookOpen size={16}/></span><div><b>Keep learning</b><small>One skill at a time</small></div></div>
              <div className="academy-float-card float-check"><span><ShieldCheck size={17}/></span><div><b>Learn with confidence</b><small>Structured course paths</small></div></div>
            </div>
          </section>

          <section className="academy-stat-strip" aria-label="CourseHub platform statistics">
            <div><strong>{stats?.activeCourses?.toLocaleString?.() ?? '100+'}</strong><span>Courses to explore</span></div>
            <div><strong>{stats?.categories?.toLocaleString?.() ?? (categories.length || '20')}</strong><span>Learning categories</span></div>
            <div><strong>{stats?.students?.toLocaleString?.() ?? '—'}</strong><span>Registered learners</span></div>
            <div><strong>{stats?.enrollments?.toLocaleString?.() ?? '—'}</strong><span>Course enrollments</span></div>
          </section>

          <section className="academy-section" id="academy-categories">
            <div className="academy-section-heading"><div><span className="academy-section-eyebrow">FIND YOUR INTEREST</span><h2>Explore by category</h2><p>Choose a subject and discover where it can take you.</p></div><Link to="/courses" className="academy-view-link">All categories <ArrowRight size={16}/></Link></div>
            <div className="academy-category-row">{categories.slice(0, 8).map((category, index) => { const Icon = categoryIcons[index % categoryIcons.length]; return <Link key={category} to={`/courses?category=${encodeURIComponent(category)}`} className={`academy-category category-tone-${index % 6}`}><span className="academy-category-icon"><Icon size={20}/></span><span><b>{category}</b><small>{categoryCounts.get(category) || 5} courses</small></span><ArrowRight size={15}/></Link> })}</div>
          </section>

          <section className="academy-section">
            <div className="academy-section-heading"><div><span className="academy-section-eyebrow">START LEARNING TODAY</span><h2>Courses picked for you</h2><p>Explore practical learning paths across popular subjects.</p></div><Link to="/courses" className="academy-view-link">View all courses <ArrowRight size={16}/></Link></div>
            {error && <Alert type="error">Course catalogue could not be loaded. {error}</Alert>}
            {loading ? <CourseGridSkeleton count={6}/> : courses.length ? <div className="academy-course-grid">{courses.slice(0, 9).map((course) => <CourseCard key={course.id} course={course}/>)}</div> : <div className="academy-empty"><BookOpen size={28}/><h3>No courses are available right now</h3><p>The course catalogue could not return any active courses. Please check the backend and seeded course records.</p><Button to="/courses" variant="secondary">Open course catalogue</Button></div>}
          </section>

          <section className="academy-learning-banner">
            <div><span>MAKE YOUR NEXT MOVE</span><h2>Your next opportunity<br/>starts with a new skill.</h2><p>Find a course that matches your goals and take the first step today.</p><Button to="/courses" variant="on-dark" iconRight={ArrowRight}>Find your course</Button></div>
            <div className="academy-banner-art"><div className="academy-banner-ring"><GraduationCap size={74}/></div><span className="banner-star star-a">✦</span><span className="banner-star star-b">✧</span><span className="banner-dot dot-a"/><span className="banner-dot dot-b"/></div>
          </section>

          {popular.length > 0 && <section className="academy-section"><div className="academy-section-heading"><div><span className="academy-section-eyebrow">LEARNER FAVOURITES</span><h2>Popular courses</h2><p>Courses learners are exploring right now.</p></div><Link to="/courses?sort=popular" className="academy-view-link">Explore popular <ArrowRight size={16}/></Link></div><div className="academy-course-grid">{popular.slice(0, 3).map((course) => <CourseCard key={course.id} course={course}/>)}</div></section>}

          {reviews.length > 0 && <section className="academy-section academy-reviews"><div className="academy-section-heading"><div><span className="academy-section-eyebrow">LEARNER STORIES</span><h2>What students say</h2></div></div><div className="academy-review-grid">{reviews.slice(0, 3).map((review) => <article key={review.id} className="academy-review"><div className="academy-review-stars">{'★'.repeat(review.rating)}{'☆'.repeat(5-review.rating)}</div><p>“{review.comment}”</p><strong>{review.studentName}</strong><small>CourseHub learner</small></article>)}</div></section>}

          <footer className="academy-footer" id="academy-help"><Logo/><span>Practical learning. Real progress.</span><div><Link to="/courses">Courses</Link><Link to="/login">Student login</Link><Link to="/staff/login">Staff portal</Link></div><small>© 2026 CourseHub. All rights reserved.</small></footer>
        </div>
      </main>
    </div>
  )
}
