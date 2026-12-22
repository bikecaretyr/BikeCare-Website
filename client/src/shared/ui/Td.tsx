import type { ReactNode } from 'react'

export function Td({ children, className = '' }: { children?: ReactNode; className?: string }) {
  return <td className={`px-3 py-2.5 text-gray-300 ${className}`}>{children}</td>
}
