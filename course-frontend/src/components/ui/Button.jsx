import { Link } from 'react-router-dom'

/**
 * variant: primary | secondary | ghost | danger | on-dark
 * Renders a router <Link> when `to` is given, otherwise a <button>.
 */
export default function Button({
  variant = 'primary', size = 'md', to, loading = false, icon: Icon, iconRight: IconRight,
  block = false, iconOnly = false, className = '', children, disabled, type = 'button', ...rest
}) {
  const classes = [
    'btn', `btn-${variant}`, size !== 'md' && `btn-${size}`, block && 'btn-block', iconOnly && 'btn-icon', className,
  ].filter(Boolean).join(' ')
  const content = (
    <>
      {loading ? <span className="btn-spinner" aria-hidden="true" /> : Icon && <Icon size={16} aria-hidden="true" />}
      {children}
      {IconRight && !loading && <IconRight size={16} aria-hidden="true" />}
    </>
  )
  if (to) return <Link to={to} className={classes} {...rest}>{content}</Link>
  return (
    <button type={type} className={classes} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {content}
    </button>
  )
}
