import { Bell, TriangleAlert } from 'lucide-react'
import { useCallback, useState } from 'react'
import { useSummary } from '../queries'
import { useDismiss } from '../useDismiss'
import { useMarkAllRead } from '../useMarkAllRead'
import { NotificationList } from './NotificationList'

export function NotificationBell() {
  const [open, setOpen] = useState(false)
  // A failed poll leaves the counts as they were, so say that they may be out of date
  const { data, error } = useSummary()
  const count = data?.unreadCount ?? 0
  const label = count > 0 ? `${count > 9 ? '9+' : count} unread notifications` : 'Notifications'
  const markRead = useMarkAllRead()
  const close = useCallback(() => setOpen(false), [])
  const ref = useDismiss<HTMLDivElement>(open, close)

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        className="btn-icon relative"
        aria-label={error ? `${label} (could not be updated)` : label}
        aria-expanded={open}
        onClick={() => setOpen(o => !o)}
      >
        <Bell size={19} aria-hidden />
        {error && <TriangleAlert size={12} aria-hidden className="absolute bottom-1 right-1 text-danger" />}
        {count > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 bg-red-600 rounded-full text-[9px] font-bold text-white flex items-center justify-center">
            {count > 9 ? '9+' : count}
          </span>
        )}
      </button>
      {open && (
        // On phones it spans the screen, as the bell is not at the right edge
        <div className="fixed inset-x-2 top-16 sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:w-80 card shadow-pop z-50 max-h-96 overflow-y-auto">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <span className="text-sm font-semibold">Notifications</span>
            <button
              type="button"
              className="text-xs font-semibold text-brand-ink hover:underline disabled:opacity-50"
              disabled={markRead.isPending}
              onClick={() => {
                markRead.mutate()
                close()
              }}
            >
              Mark all read
            </button>
          </div>
          <NotificationList />
        </div>
      )}
    </div>
  )
}
