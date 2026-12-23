import type { ReactNode } from 'react'
import { activatable } from './activate'

export function StatCard({
  icon,
  label,
  value,
  color = 'text-fg',
  sub,
  onClick,
}: {
  icon: ReactNode
  label: string
  value: string | number
  color?: string
  sub?: string
  onClick?: () => void
}) {
  return (
    <div
      {...activatable(onClick)}
      {...(onClick && { role: 'button' })}
      className={`stat-card flex items-start justify-between gap-2 ${onClick ? 'cursor-pointer transition-colors hover:border-brand/60' : ''}`}
    >
      <div className="min-w-0">
        <div className="stat-lbl mt-0">{label}</div>
        <div className={`stat-val break-words ${color}`}>{value}</div>
        {sub && <div className="mt-0.5 text-xs text-subtle">{sub}</div>}
      </div>
      <div
        aria-hidden
        className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-lg text-brand-ink min-[400px]:flex"
      >
        {icon}
      </div>
    </div>
  )
}
