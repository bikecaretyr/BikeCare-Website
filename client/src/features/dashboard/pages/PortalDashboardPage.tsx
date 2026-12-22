import { useNavigate } from 'react-router-dom'
import { useParts } from '@/features/inventory'
import { useJobs } from '@/features/jobs'
import { Empty, QueryState } from '@/shared/ui'
import { today } from '@/shared/utils/format'
import { Panel } from '../components/Panel'
import { PortalGreeting } from '../components/PortalGreeting'
import { PortalJobsCard } from '../components/PortalJobsCard'
import { PortalLowStock } from '../components/PortalLowStock'

const Stat = ({ value, label, color }: { value: number; label: string; color: string }) => (
  <div className="stat-card">
    <div className={`stat-val ${color}`}>{value}</div>
    <div className="stat-lbl">{label}</div>
  </div>
)

export function PortalDashboardPage() {
  const navigate = useNavigate()
  const day = today()
  const todays = useJobs({ dateFrom: day, dateTo: day, limit: 1 })
  const recent = useJobs({ limit: 5 })
  const lowStock = useParts({ lowStock: true, limit: 100 })
  const queries = [todays, recent, lowStock]
  const total = recent.data?.total ?? 0

  const shortcut = (path: string, icon: string, title: string, hint: string) => (
    <button
      type="button"
      onClick={() => navigate(path)}
      className="card p-4 text-left hover:border-amber/40 transition-colors"
    >
      <div className="text-2xl mb-2">{icon}</div>
      <div className="font-semibold text-sm">{title}</div>
      <div className="text-xs text-gray-500 mt-0.5">{hint}</div>
    </button>
  )

  return (
    <div className="space-y-4">
      <PortalGreeting />
      <QueryState
        isLoading={queries.some(q => q.isLoading)}
        error={queries.find(q => q.error)?.error ?? null}
        onRetry={() => queries.forEach(q => q.refetch())}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <Stat value={todays.data?.total ?? 0} label="Today" color="text-amber" />
            <Stat value={total} label="Total" color="text-blue-400" />
            <Stat
              value={lowStock.data?.total ?? 0}
              label="Low Stock"
              color={lowStock.data?.total ? 'text-red-400' : 'text-green-400'}
            />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {shortcut('/portal/new-job', '🔧', 'New Job Card', 'Create a service entry')}
            {shortcut('/portal/jobs', '📋', 'View All Jobs', `${total} total records`)}
          </div>
          <Panel title="Recent Jobs" link={{ label: 'All →', onClick: () => navigate('/portal/jobs') }}>
            {total === 0 ? <Empty icon="📋" text="No jobs yet" /> : <PortalJobsCard jobs={recent.data?.rows ?? []} />}
          </Panel>
          <PortalLowStock parts={lowStock.data?.rows ?? []} />
        </div>
      </QueryState>
    </div>
  )
}
