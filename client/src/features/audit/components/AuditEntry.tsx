import type { AuditLog } from '@/shared/types'

const SEVERITY_STYLES: Record<string, string> = {
  low: 'bg-success/10 text-success',
  medium: 'bg-brand/10 text-brand-ink',
  high: 'bg-danger/10 text-danger',
  critical: 'bg-danger/20 text-danger',
}

const fmtDateTime = (date: string) =>
  new Date(date).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })

export function AuditEntry({ log }: { log: AuditLog }) {
  return (
    <div className="flex items-start gap-3 px-4 py-3 text-xs hover:bg-surface-2 transition-colors">
      <span className={`badge shrink-0 mt-0.5 ${SEVERITY_STYLES[log.severity] ?? SEVERITY_STYLES.low}`}>
        {log.severity.toUpperCase()}
      </span>
      <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-3">
        <div className="min-w-0 break-words">
          <span className="font-semibold text-fg">{log.action}</span>
          <span className="text-subtle ml-2">{log.actorName ?? log.actor}</span>
          {log.targetModel && <span className="text-subtle ml-1">· {log.targetModel}</span>}
          {log.ipAddress && <span className="text-subtle ml-1">· {log.ipAddress}</span>}
        </div>
        <span className="text-subtle shrink-0 whitespace-nowrap">{fmtDateTime(log.createdAt)}</span>
      </div>
    </div>
  )
}
