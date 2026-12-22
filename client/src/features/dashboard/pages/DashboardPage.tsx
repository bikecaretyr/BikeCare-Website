import { useState } from 'react'
import { useAccess } from '@/features/auth'
import { useDashboardReport } from '@/features/reports'
import { QueryState } from '@/shared/ui'
import { LowStockPanel } from '../components/LowStockPanel'
import { PendingBookingsPanel } from '../components/PendingBookingsPanel'
import { RecentJobsPanel } from '../components/RecentJobsPanel'
import { StatsGrid } from '../components/StatsGrid'

const RANGES = [
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: 'week', label: 'Last 7 Days' },
  { value: 'month', label: 'Last 30 Days' },
  { value: 'lastMonth', label: 'Last Month' },
  { value: 'year', label: 'This Year' },
  { value: 'all', label: 'All Time' },
]

export function DashboardPage() {
  const { isManager } = useAccess()
  const basePath = isManager ? '/manager' : '/admin'
  const [range, setRange] = useState('today')
  const { data: stats, isLoading, error, refetch } = useDashboardReport({ period: range })

  return (
    <div className="space-y-5 max-w-7xl">
      <div className="flex items-center justify-between gap-3">
        <h1 className="page-title mb-0">{isManager ? 'Manager Dashboard' : 'Admin Dashboard'}</h1>
        <select
          className="input w-auto text-xs"
          aria-label="Period"
          value={range}
          onChange={e => setRange(e.target.value)}
        >
          {RANGES.map(r => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
      </div>
      <QueryState isLoading={isLoading} error={error} onRetry={refetch}>
        {stats && <StatsGrid stats={stats} basePath={basePath} />}
      </QueryState>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <RecentJobsPanel basePath={basePath} />
        <PendingBookingsPanel basePath={basePath} />
      </div>
      <LowStockPanel basePath={basePath} />
    </div>
  )
}
