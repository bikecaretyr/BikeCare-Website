import { useNavigate } from 'react-router-dom'
import { useJobs } from '@/features/jobs'
import { Empty, QueryState } from '@/shared/ui'
import { fmtMoney } from '@/shared/utils/format'
import { Panel } from './Panel'

export function RecentJobsPanel({ basePath }: { basePath: string }) {
  const navigate = useNavigate()
  const { data, isLoading, error, refetch } = useJobs({ limit: 8 })
  const openJobs = () => navigate(`${basePath}/jobs`)

  return (
    <Panel title="Recent Jobs" link={{ label: 'All →', onClick: openJobs }}>
      <QueryState isLoading={isLoading} error={error} onRetry={refetch}>
        {data?.rows.length === 0 && <Empty icon="📋" text="No jobs yet" />}
        <div className="space-y-1">
          {data?.rows.map(job => (
            <button
              type="button"
              key={job._id}
              className="w-full text-left flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-surface-2 transition-colors"
              onClick={openJobs}
            >
              <span className="flex-1 min-w-0">
                <span className="block text-sm font-heading font-bold text-amber truncate">{job.vehicleNumber}</span>
                <span className="block text-xs text-gray-500 truncate">
                  {job.jobNo} · {job.mechanic}
                </span>
              </span>
              <span className="text-right shrink-0">
                <span className="block text-sm font-heading font-bold text-green-400">
                  {fmtMoney(job.totalAmount ?? 0)}
                </span>
                <span className="block text-xs text-gray-500">{job.status}</span>
              </span>
            </button>
          ))}
        </div>
      </QueryState>
    </Panel>
  )
}
