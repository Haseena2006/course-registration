import { useSearchParams } from 'react-router-dom'
import { Bookmark, CalendarCheck, Compass, GraduationCap, LayoutDashboard, UserRound } from 'lucide-react'
import DashboardLayout from '../components/layout/DashboardLayout'
import StudentOverview from './student/StudentOverview'
import StudentCourses from './student/StudentCourses'
import StudentBookings from './student/StudentBookings'
import StudentProfile from './student/StudentProfile'
import StudentLearning from './student/StudentLearning'
import StudentWishlist from './student/StudentWishlist'

const NAV = [
  { key: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'courses', label: 'Explore Courses', icon: Compass },
  { key: 'bookings', label: 'My Bookings', icon: CalendarCheck },
  { key: 'learning', label: 'My Learning', icon: GraduationCap },
  { key: 'wishlist', label: 'Saved Courses', icon: Bookmark },
  { key: 'profile', label: 'Profile', icon: UserRound },
]
const TITLES = { overview: 'Dashboard', courses: 'Explore courses', bookings: 'My bookings', learning: 'My learning', wishlist: 'Saved courses', profile: 'Profile' }

export default function StudentDashboard() {
  const [params, setParams] = useSearchParams()
  const requested = params.get('tab')
  const tab = NAV.some((n) => n.key === requested) ? requested : 'overview'
  const go = (key) => setParams(key === 'overview' ? {} : { tab: key })

  const breadcrumbs = [{ label: 'Student portal', onClick: tab === 'overview' ? undefined : () => go('overview') }, { label: TITLES[tab] }]

  return (
    <DashboardLayout portal="Student portal" nav={NAV} active={tab} onNavigate={go} title={TITLES[tab]} breadcrumbs={breadcrumbs}>
      {tab === 'overview' && <StudentOverview onNavigate={go} />}
      {tab === 'courses' && <StudentCourses />}
      {tab === 'bookings' && <StudentBookings onNavigate={go} />}
      {tab === 'learning' && <StudentLearning />}
      {tab === 'wishlist' && <StudentWishlist />}
      {tab === 'profile' && <StudentProfile />}
    </DashboardLayout>
  )
}
