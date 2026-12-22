import { useNavigate } from 'react-router-dom'
import { useBookings } from '@/features/bookings'
import { Empty, QueryState } from '@/shared/ui'
import { fmtDate } from '@/shared/utils/format'
import { Panel } from './Panel'

export function PendingBookingsPanel({ basePath }: { basePath: string }) {
  const navigate = useNavigate()
  const { data, isLoading, error, refetch } = useBookings({ status: 'Pending', limit: 6 })

  return (
    <Panel title="Pending Bookings" link={{ label: 'All →', onClick: () => navigate(`${basePath}/bookings`) }}>
      <QueryState isLoading={isLoading} error={error} onRetry={refetch}>
        {data?.rows.length === 0 && <Empty icon="📅" text="No pending bookings 🎉" />}
        <div className="space-y-1">
          {data?.rows.map(booking => (
            <div
              key={booking._id}
              className="flex justify-between items-center gap-3 px-2 py-2 rounded-lg hover:bg-surface-2 transition-colors"
            >
              <div className="min-w-0">
                <div className="text-sm font-semibold truncate">{booking.customerName}</div>
                <div className="text-xs text-gray-500">{booking.customerPhone}</div>
              </div>
              <div className="text-xs font-semibold text-amber shrink-0">{fmtDate(booking.preferredDate)}</div>
            </div>
          ))}
        </div>
      </QueryState>
    </Panel>
  )
}
