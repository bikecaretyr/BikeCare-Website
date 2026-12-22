import { ClipboardList, Wrench, type LucideIcon } from 'lucide-react'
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

  const shortcut = (path: string, Icon: LucideIcon, title: string, hint: string) => (
    <button
      type="button"
      onClick={() => navigate(path)}
      className="card flex items-center gap-4 p-4 text-left transition-colors hover:border-brand/60"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand-ink">
        <Icon size={22} aria-hidden />
      </span>
      <span>
        <span className="block text-sm font-semibold">{title}</span>
        <span className="mt-0.5 block text-xs text-subtle">{hint}</span>
      </span>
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
            <Stat value={todays.data?.total ?? 0} label="Today" color="text-brand-ink" />
            <Stat value={total} label="Total" color="text-info" />
            <Stat
              value={lowStock.data?.total ?? 0}
              label="Low Stock"
              color={lowStock.data?.total ? 'text-danger' : 'text-success'}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {shortcut('/portal/new-job', Wrench, 'New Job Card', 'Create a service entry')}
            {shortcut('/portal/jobs', ClipboardList, 'View All Jobs', `${total} total records`)}
          </div>
          <Panel title="Recent Jobs" link={{ label: 'View all', onClick: () => navigate('/portal/jobs') }}>
            {total === 0 ? (
              <Empty icon={<ClipboardList size={26} />} text="No jobs yet" />
            ) : (
              <PortalJobsCard jobs={recent.data?.rows ?? []} />
            )}
          </Panel>
          <PortalLowStock parts={lowStock.data?.rows ?? []} />
        </div>
      </QueryState>
    </div>
  )
}
