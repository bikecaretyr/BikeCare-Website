import type { ReactNode } from 'react'

interface PanelProps {
  title: string
  link?: { label: string; onClick: () => void }
  alert?: boolean
  children: ReactNode
}

export function Panel({ title, link, alert, children }: PanelProps) {
  return (
    <div className={`card ${alert ? 'border-red-500/20' : ''}`}>
      <div className="card-header">
        <span className={`card-title ${alert ? 'text-red-400' : ''}`}>{title}</span>
        {link && (
          <button type="button" className="text-xs text-amber hover:underline" onClick={link.onClick}>
            {link.label}
          </button>
        )}
      </div>
      <div className="p-3">{children}</div>
    </div>
  )
}
