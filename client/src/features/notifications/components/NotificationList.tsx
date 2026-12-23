import { QueryState } from '@/shared/ui'
import { useSummary } from '../queries'

export function NotificationList() {
  const { data, isLoading, error, refetch } = useSummary()
  const notifications = data?.notifications ?? []

  return (
    // A failed poll keeps showing what was already loaded
    <QueryState isLoading={isLoading} error={data ? null : error} onRetry={refetch}>
      {data && error && (
        <div role="alert" className="flex items-center gap-3 border-b border-border px-4 py-2 text-xs text-danger">
          <span className="flex-1">{error.message}</span>
          <button type="button" className="btn-outline text-xs" onClick={() => refetch()}>
            Retry
          </button>
        </div>
      )}
      {notifications.length === 0 ? (
        <div className="py-8 text-center text-xs text-subtle">No notifications</div>
      ) : (
        notifications.map(n => (
          <div
            key={n._id}
            className={`px-4 py-3 border-b border-border text-sm last:border-0 ${!n.isRead ? 'border-l-2 border-l-brand' : ''}`}
          >
            <div className="font-semibold text-fg mb-0.5">{n.title}</div>
            <div className="text-xs text-muted break-words">{n.message}</div>
          </div>
        ))
      )}
    </QueryState>
  )
}
