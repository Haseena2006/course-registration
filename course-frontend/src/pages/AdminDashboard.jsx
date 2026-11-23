import { useSearchParams } from 'react-router-dom'
import { ClipboardList, LayoutDashboard, Library, MessageSquareQuote, Users } from 'lucide-react'
import DashboardLayout from '../components/layout/DashboardLayout'
import AdminOverview from './admin/AdminOverview'
import AdminCourses from './admin/AdminCourses'
import AdminBookings from './admin/AdminBookings'
import AdminStudents from './admin/AdminStudents'
import AdminReviews from './admin/AdminReviews'

const NAV = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'courses', label: 'Course Management', icon: Library },
  { key: 'bookings', label: 'Booking Management', icon: ClipboardList },
  { key: 'students', label: 'Students', icon: Users },
  { key: 'reviews', label: 'Reviews', icon: MessageSquareQuote },
]
const TITLES = { overview: 'Overview', courses: 'Course management', bookings: 'Booking management', students: 'Students', reviews: 'Reviews' }

export default function AdminDashboard() {
  const [params, setParams] = useSearchParams()
  const requested = params.get('tab')
  const tab = NAV.some((n) => n.key === requested) ? requested : 'overview'
  const go = (key) => setParams(key === 'overview' ? {} : { tab: key })

  const breadcrumbs = [{ label: 'Staff portal', onClick: tab === 'overview' ? undefined : () => go('overview') }, { label: TITLES[tab] }]

  return (
    <DashboardLayout portal="Staff portal" nav={NAV} active={tab} onNavigate={go} title={TITLES[tab]} breadcrumbs={breadcrumbs}>
      {tab === 'overview' && <AdminOverview onNavigate={go} />}
      {tab === 'courses' && <AdminCourses />}
      {tab === 'bookings' && <AdminBookings />}
      {tab === 'students' && <AdminStudents />}
      {tab === 'reviews' && <AdminReviews />}
    </DashboardLayout>
  )
}
