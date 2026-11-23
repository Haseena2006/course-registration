import { TriangleAlert } from 'lucide-react'
import Modal from './Modal'
import Button from './Button'
import Alert from './Alert'

/** Confirmation before a destructive operation. `error` shows a server message inside the dialog. */
export default function ConfirmDialog({ title, children, confirmLabel = 'Confirm', cancelLabel = 'Keep it', danger = true, loading = false, error, onConfirm, onCancel }) {
  return (
    <Modal
      title={title}
      onClose={onCancel}
      closeDisabled={loading}
      footer={(
        <>
          <Button variant="secondary" onClick={onCancel} disabled={loading}>{cancelLabel}</Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} loading={loading}>{confirmLabel}</Button>
        </>
      )}
    >
      <div className="row" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}>
        {danger && <span className="confirm-icon"><TriangleAlert size={20} aria-hidden="true" /></span>}
        <div className="stack" style={{ gap: 'var(--sp-3)' }}>
          <div className="text-sm">{children}</div>
          <Alert type="error">{error}</Alert>
        </div>
      </div>
    </Modal>
  )
}
