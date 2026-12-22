import type { ReactNode } from 'react'

export function Tr({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  return (
    <tr
      onClick={onClick}
      className={`border-b border-border/50 last:border-0 ${onClick ? 'cursor-pointer hover:bg-surface-2 transition-colors' : ''}`}
    >
      {children}
    </tr>
  )
}
