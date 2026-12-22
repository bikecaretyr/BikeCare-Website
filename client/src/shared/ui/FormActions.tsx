import type { ReactNode } from 'react'

export function FormActions({ children }: { children: ReactNode }) {
  return <div className="flex gap-3 justify-end pt-4 border-t border-border mt-2">{children}</div>
}
