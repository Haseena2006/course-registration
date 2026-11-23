import { useId, useState } from 'react'
import { AlertCircle, Eye, EyeOff, Search } from 'lucide-react'

function Shell({ id, label, required, hint, error, className = '', children }) {
  return (
    <div className={`field ${error ? 'has-error' : ''} ${className}`}>
      <label className="field-label" htmlFor={id}>
        {label}{required && <span className="req" aria-hidden="true"> *</span>}
      </label>
      {children}
      {hint && !error && <p className="field-hint" id={`${id}-hint`}>{hint}</p>}
      {error && <p className="field-error" id={`${id}-err`}><AlertCircle size={14} aria-hidden="true" />{error}</p>}
    </div>
  )
}

function describedBy(id, hint, error) {
  if (error) return `${id}-err`
  return hint ? `${id}-hint` : undefined
}

/** Text input. type="password" automatically gets a show/hide toggle. */
export function TextField({ label, error, hint, required, className, type = 'text', ...rest }) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  const isPassword = type === 'password'
  const input = (
    <input
      id={id} className="input" type={isPassword && visible ? 'text' : type}
      required={required} aria-required={required || undefined}
      aria-invalid={Boolean(error)} aria-describedby={describedBy(id, hint, error)} {...rest}
    />
  )
  return (
    <Shell id={id} label={label} required={required} hint={hint} error={error} className={className}>
      {isPassword ? (
        <div className="input-wrap">
          {input}
          <button type="button" className="toggle" onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Hide password' : 'Show password'} aria-pressed={visible}>
            {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
          </button>
        </div>
      ) : input}
    </Shell>
  )
}

export function TextAreaField({ label, error, hint, required, className, ...rest }) {
  const id = useId()
  return (
    <Shell id={id} label={label} required={required} hint={hint} error={error} className={className}>
      <textarea id={id} className="textarea" aria-required={required || undefined}
        aria-invalid={Boolean(error)} aria-describedby={describedBy(id, hint, error)} {...rest} />
    </Shell>
  )
}

export function SelectField({ label, error, hint, required, className, children, selectClassName = '', ...rest }) {
  const id = useId()
  return (
    <Shell id={id} label={label} required={required} hint={hint} error={error} className={className}>
      <select id={id} className={`select ${selectClassName}`} aria-required={required || undefined}
        aria-invalid={Boolean(error)} aria-describedby={describedBy(id, hint, error)} {...rest}>
        {children}
      </select>
    </Shell>
  )
}

/** Compact search box for toolbars. */
export function SearchInput({ label, ...rest }) {
  return (
    <div className="search">
      <Search size={16} aria-hidden="true" />
      <input className="input" type="search" aria-label={label} {...rest} />
    </div>
  )
}

/** Compact labelled select for toolbars. */
export function FilterSelect({ label, children, ...rest }) {
  return <select className="select" aria-label={label} {...rest}>{children}</select>
}
