import { Compass, Home } from 'lucide-react'
import Button from '../components/ui/Button'

export default function NotFoundPage() {
  return (
    <main className="container notfound">
      <p className="eyebrow">Error 404</p>
      <h1>Page not found</h1>
      <p className="muted">The page you are looking for does not exist or has been moved.</p>
      <div className="row" style={{ justifyContent: 'center', marginTop: 'var(--sp-4)' }}>
        <Button to="/" icon={Home}>Go home</Button>
        <Button to="/courses" variant="secondary" icon={Compass}>Explore courses</Button>
      </div>
    </main>
  )
}
