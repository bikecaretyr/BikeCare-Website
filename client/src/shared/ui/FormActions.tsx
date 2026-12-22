import type { ReactNode } from 'react'

export function FormActions({ children }: { children: ReactNode }) {
  return <div className="form-actions mt-2 flex justify-end gap-3 border-t border-border pt-4">{children}</div>
}
