import type { ReactNode } from 'react'

interface PanelProps {
  title: string
  link?: { label: string; onClick: () => void }
  alert?: boolean
  children: ReactNode
}

export function Panel({ title, link, alert, children }: PanelProps) {
  return (
    <div className={`card min-w-0 ${alert ? 'border-danger/40' : ''}`}>
      <div className="card-header">
        <span className={`card-title ${alert ? 'text-danger' : ''}`}>{title}</span>
        {link && (
          <button
            type="button"
            className="shrink-0 text-xs font-semibold text-brand-ink hover:underline"
            onClick={link.onClick}
          >
            {link.label}
          </button>
        )}
      </div>
      <div className="p-3">{children}</div>
    </div>
  )
}
