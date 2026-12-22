import { useAccess } from '@/features/auth'
import { useDashboardReport } from '@/features/reports'
import { PageHeader, QueryState } from '@/shared/ui'
import { LowStockPanel } from '../components/LowStockPanel'
import { PendingBookingsPanel } from '../components/PendingBookingsPanel'
import { RecentJobsPanel } from '../components/RecentJobsPanel'
import { StatsGrid } from '../components/StatsGrid'

export function DashboardPage() {
  const { isManager } = useAccess()
  const basePath = isManager ? '/manager' : '/admin'
  const { data: stats, isLoading, error, refetch } = useDashboardReport()

  return (
    <div className="space-y-5">
      <PageHeader
        title={isManager ? 'Manager Dashboard' : 'Admin Dashboard'}
        description={new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
      />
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
