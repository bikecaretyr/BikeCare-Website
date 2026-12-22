import { useAccess } from '@/features/auth'
import { useDashboardReport } from '@/features/reports'
import { QueryState } from '@/shared/ui'
import { LowStockPanel } from '../components/LowStockPanel'
import { PendingBookingsPanel } from '../components/PendingBookingsPanel'
import { RecentJobsPanel } from '../components/RecentJobsPanel'
import { StatsGrid } from '../components/StatsGrid'

export function DashboardPage() {
  const { isManager } = useAccess()
  const basePath = isManager ? '/manager' : '/admin'
  const { data: stats, isLoading, error, refetch } = useDashboardReport()

  return (
    <div className="space-y-5 max-w-7xl">
      <h1 className="page-title">{isManager ? 'Manager Dashboard' : 'Admin Dashboard'}</h1>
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
