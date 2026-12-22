import type { ReactNode } from 'react'

export function FormGrid({ children, cols = 2 }: { children: ReactNode; cols?: 1 | 2 | 3 }) {
  const g = { 1: '', 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-3' }[cols]
  return <div className={`grid grid-cols-1 ${g} gap-3`}>{children}</div>
}
