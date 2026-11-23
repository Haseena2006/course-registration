export default function StatCard({ icon: Icon, label, value, tone = 'primary' }) {
  return (
    <div className="card stat">
      <span className={`stat-icon tone-${tone}`}><Icon size={22} aria-hidden="true" /></span>
      <div>
        <span className="stat-value">{value}</span>
        <span className="stat-label">{label}</span>
      </div>
    </div>
  )
}
