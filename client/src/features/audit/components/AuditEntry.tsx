import type { AuditLog } from '@/shared/types'

const SEVERITY_STYLES: Record<string, string> = {
  low: 'bg-green-500/10 text-green-400',
  medium: 'bg-amber/10 text-amber',
  high: 'bg-red-500/10 text-red-400',
  critical: 'bg-red-700/20 text-red-300',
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
          <span className="font-semibold text-gray-100">{log.action}</span>
          <span className="text-gray-500 ml-2">{log.actorName ?? log.actor}</span>
          {log.targetModel && <span className="text-gray-600 ml-1">· {log.targetModel}</span>}
          {log.ipAddress && <span className="text-gray-600 ml-1">· {log.ipAddress}</span>}
        </div>
        <span className="text-gray-600 shrink-0 whitespace-nowrap">{fmtDateTime(log.createdAt)}</span>
      </div>
    </div>
  )
}
