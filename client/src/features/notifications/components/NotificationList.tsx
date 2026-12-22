import { QueryState } from '@/shared/ui'
import { useSummary } from '../queries'

export function NotificationList() {
  const { data, isLoading, error, refetch } = useSummary()
  const notifications = data?.notifications ?? []

  return (
    // A failed poll keeps showing what was already loaded
    <QueryState isLoading={isLoading} error={data ? null : error} onRetry={refetch}>
      {notifications.length === 0 ? (
        <div className="py-8 text-center text-xs text-gray-500">No notifications</div>
      ) : (
        notifications.map(n => (
          <div
            key={n._id}
            className={`px-4 py-3 border-b border-border/50 text-sm last:border-0 ${!n.isRead ? 'border-l-2 border-l-amber' : ''}`}
          >
            <div className="font-semibold text-gray-100 mb-0.5">{n.title}</div>
            <div className="text-xs text-gray-400 break-words">{n.message}</div>
          </div>
        ))
      )}
    </QueryState>
  )
}
