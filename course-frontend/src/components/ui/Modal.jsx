import { useEffect, useId, useRef } from 'react'
import { X } from 'lucide-react'
import Button from './Button'

/** Accessible dialog: closes on Escape / backdrop click, restores focus, locks background scroll. */
export default function Modal({ title, onClose, children, footer, size = 'md', closeDisabled = false }) {
  const titleId = useId()
  const ref = useRef(null)

  useEffect(() => {
    const previous = document.activeElement
    const focusable = () => ref.current.querySelectorAll('button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
    const first = focusable()[0]
    ;(first || ref.current).focus()
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function onKey(e) {
      if (e.key === 'Escape' && !closeDisabled) onClose()
      if (e.key === 'Tab') {
        const items = [...focusable()]
        if (!items.length) return
        const a = items[0]
        const z = items[items.length - 1]
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus() }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus() }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      if (previous && previous.focus) previous.focus()
    }
  }, [onClose, closeDisabled])

  return (
    <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget && !closeDisabled) onClose() }}>
      <div className={`modal ${size === 'lg' ? 'modal-lg' : ''}`} role="dialog" aria-modal="true" aria-labelledby={titleId} ref={ref} tabIndex={-1}>
        <div className="modal-head">
          <h2 id={titleId}>{title}</h2>
          <Button variant="ghost" size="sm" iconOnly onClick={onClose} disabled={closeDisabled} aria-label="Close dialog" icon={X} />
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  )
}
