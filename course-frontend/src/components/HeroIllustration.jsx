/** Abstract product illustration (decorative only): a course list window with a booking confirmation card. */
export default function HeroIllustration() {
  const rows = [86, 150, 214]
  return (
    <svg viewBox="0 0 520 400" role="img" aria-label="Illustration of a course list with a confirmed booking" className="hero-art">
      <rect x="40" y="30" width="400" height="300" rx="12" fill="#fff" />
      <rect x="40" y="30" width="400" height="44" rx="12" fill="#eef2f8" />
      <rect x="40" y="62" width="400" height="12" fill="#eef2f8" />
      <circle cx="64" cy="52" r="5" fill="#cbd5e1" /><circle cx="82" cy="52" r="5" fill="#cbd5e1" /><circle cx="100" cy="52" r="5" fill="#cbd5e1" />
      <rect x="150" y="45" width="180" height="14" rx="7" fill="#dbe3ee" />
      {rows.map((y, i) => (
        <g key={y}>
          <rect x="64" y={y + 4} width="352" height="52" rx="8" fill="#f8fafc" stroke="#e2e8f0" />
          <rect x="78" y={y + 16} width="28" height="28" rx="6" fill={i === 0 ? '#2563eb' : i === 1 ? '#14213d' : '#7aa2ff'} />
          <rect x="120" y={y + 18} width={150 - i * 20} height="8" rx="4" fill="#cbd5e1" />
          <rect x="120" y={y + 34} width={100 + i * 14} height="7" rx="3.5" fill="#e2e8f0" />
          <rect x="346" y={y + 20} width="56" height="20" rx="10" fill={i === 2 ? '#fef3c7' : '#dcfce7'} />
        </g>
      ))}
      <rect x="64" y="284" width="140" height="10" rx="5" fill="#e2e8f0" />
      <rect x="64" y="284" width="92" height="10" rx="5" fill="#2563eb" />
      <g transform="translate(300 232)">
        <rect width="190" height="116" rx="12" fill="#fff" stroke="#e2e8f0" />
        <circle cx="34" cy="36" r="16" fill="#dcfce7" />
        <path d="m26 36 6 6 11-12" fill="none" stroke="#15803d" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="62" y="26" width="96" height="9" rx="4.5" fill="#14213d" />
        <rect x="62" y="42" width="66" height="7" rx="3.5" fill="#cbd5e1" />
        <rect x="20" y="70" width="150" height="8" rx="4" fill="#e2e8f0" />
        <rect x="20" y="70" width="104" height="8" rx="4" fill="#2563eb" />
        <rect x="20" y="88" width="80" height="7" rx="3.5" fill="#e2e8f0" />
      </g>
    </svg>
  )
}
