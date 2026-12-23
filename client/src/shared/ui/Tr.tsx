import type { ReactNode } from 'react'
import { activatable } from './activate'

export function Tr({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  return (
    <tr
      {...activatable(onClick)}
      className={`border-b border-border last:border-0 hover:bg-surface-2/60 ${onClick ? 'cursor-pointer transition-colors' : ''}`}
    >
      {children}
    </tr>
  )
}
