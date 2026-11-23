import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ProtectedRoute from './components/ProtectedRoute'
import LandingPage from './pages/LandingPage'
import CoursesPage from './pages/CoursesPage'
import CourseDetailPage from './pages/CourseDetailPage'
import StudentLogin from './pages/StudentLogin'
import StudentRegister from './pages/StudentRegister'
import StaffLogin from './pages/StaffLogin'
import StudentDashboard from './pages/StudentDashboard'
import StudentLessonPage from './pages/student/StudentLessonPage'
import AdminDashboard from './pages/AdminDashboard'
import NotFoundPage from './pages/NotFoundPage'

// Dashboards and sign-in screens have their own full-page layouts (no public navbar/footer).
const STANDALONE = ['/', '/dashboard', '/staff/dashboard', '/login', '/register', '/staff/login']

function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1))
      if (el) {
        el.scrollIntoView()
        return
      }
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

export default function App() {
  const { pathname } = useLocation()
  const standalone = STANDALONE.includes(pathname) || pathname.startsWith('/learn/')
  return (
    <div className="app-shell">
      <ScrollManager />
      {!standalone && <Navbar />}
      <div className="app-main">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/courses" element={<CoursesPage />} />
          <Route path="/courses/:id" element={<CourseDetailPage />} />
          <Route path="/learn/:courseId/:lessonId?" element={<ProtectedRoute role="STUDENT"><StudentLessonPage /></ProtectedRoute>} />
          <Route path="/login" element={<StudentLogin />} />
          <Route path="/register" element={<StudentRegister />} />
          <Route path="/staff/login" element={<StaffLogin />} />
          <Route path="/dashboard" element={<ProtectedRoute role="STUDENT"><StudentDashboard /></ProtectedRoute>} />
          <Route path="/staff/dashboard" element={<ProtectedRoute role="ADMIN"><AdminDashboard /></ProtectedRoute>} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </div>
      {!standalone && <Footer />}
    </div>
  )
}
