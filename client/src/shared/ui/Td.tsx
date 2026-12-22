import type { ReactNode } from 'react'

export function Td({ children, className = '' }: { children?: ReactNode; className?: string }) {
  return <td className={`px-3 py-3 text-muted ${className}`}>{children}</td>
}
