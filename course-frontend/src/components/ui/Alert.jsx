import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from 'lucide-react'

const ICONS = { error: AlertCircle, success: CheckCircle2, warning: TriangleAlert, info: Info }

export default function Alert({ type = 'error', children, onClose, className = '' }) {
  if (!children) return null
  const Icon = ICONS[type]
  return (
    <div className={`alert alert-${type} ${className}`} role={type === 'error' ? 'alert' : 'status'}>
      <Icon size={18} aria-hidden="true" />
      <div className="alert-body">{children}</div>
      {onClose && (
        <button type="button" className="alert-close" onClick={onClose} aria-label="Dismiss message">
          <X size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
