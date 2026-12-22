export function StatCard({
  icon,
  label,
  value,
  color = 'text-amber',
  sub,
  onClick,
}: {
  icon: string
  label: string
  value: string | number
  color?: string
  sub?: string
  onClick?: () => void
}) {
  return (
    <div
      className={`stat-card relative overflow-hidden ${onClick ? 'cursor-pointer hover:border-amber/40 transition-colors' : ''}`}
      onClick={onClick}
    >
      <div className="absolute right-3 top-3 text-3xl opacity-20 pointer-events-none">{icon}</div>
      <div className={`stat-val ${color}`}>{value}</div>
      <div className="stat-lbl">{label}</div>
      {sub && <div className="text-xs text-gray-600 mt-0.5">{sub}</div>}
    </div>
  )
}
