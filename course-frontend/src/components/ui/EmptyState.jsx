export default function EmptyState({ icon: Icon, title, children, action, bordered = false }) {
  return (
    <div className={`empty ${bordered ? 'bordered' : ''}`}>
      {Icon && <span className="empty-icon"><Icon size={24} aria-hidden="true" /></span>}
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      {action}
    </div>
  )
}
