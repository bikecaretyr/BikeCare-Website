import { useState } from 'react'
import { useSave } from '@/shared/api/useSave'
import { markAllRead } from '../api'
import { useSummary } from '../queries'

export function NotificationBell() {
  const [open, setOpen] = useState(false)
  const { data } = useSummary()
  const count = data?.unreadCount ?? 0
  const notifications = data?.notifications ?? []
  const markRead = useSave({ mutationFn: markAllRead, invalidates: ['notifications'] })

  return (
    <div className="relative">
      <button className="relative btn-ghost p-2 rounded-lg" aria-label="Notifications" onClick={() => setOpen(o => !o)}>
        🔔
        {count > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full text-[9px] font-bold text-white flex items-center justify-center">
            {count > 9 ? '9+' : count}
          </span>
        )}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-11 w-80 card shadow-2xl z-50 max-h-96 overflow-y-auto">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <span className="text-sm font-semibold">Notifications</span>
              <button
                className="text-xs text-amber hover:underline"
                onClick={() => {
                  markRead.mutate()
                  setOpen(false)
                }}
              >
                Mark all read
              </button>
            </div>
            {notifications.length === 0 ? (
              <div className="py-8 text-center text-xs text-gray-500">No notifications</div>
            ) : (
              notifications.map(n => (
                <div
                  key={n._id}
                  className={`px-4 py-3 border-b border-border/50 text-sm last:border-0 ${!n.isRead ? 'border-l-2 border-l-amber' : ''}`}
                >
                  <div className="font-semibold text-gray-100 mb-0.5">{n.title}</div>
                  <div className="text-xs text-gray-400">{n.message}</div>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  )
}
