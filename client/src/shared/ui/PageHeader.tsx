import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'

interface PageHeaderProps {
  title: string
  description?: ReactNode
  /** Where this page sits, outermost first */
  crumbs?: string[]
  actions?: ReactNode
}

export function PageHeader({ title, description, crumbs, actions }: PageHeaderProps) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        {crumbs && (
          <ol aria-label="Breadcrumb" className="mb-1 flex flex-wrap items-center gap-1 text-xs text-subtle">
            {crumbs.map((crumb, i) => (
              <li key={crumb} className="flex items-center gap-1">
                {i > 0 && <ChevronRight size={12} aria-hidden />}
                {crumb}
              </li>
            ))}
          </ol>
        )}
        <h1 className="page-title mb-0 text-3xl">{title}</h1>
        {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  )
}
