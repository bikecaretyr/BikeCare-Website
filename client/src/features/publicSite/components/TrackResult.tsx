import { StatusBadge } from '@/shared/ui'
import type { JobCard } from '@/shared/types'
import { fmtDate } from '@/shared/utils/format'

export function TrackResult({ job }: { job: JobCard }) {
  const branchName = typeof job.branch === 'object' ? job.branch.name : ''

  return (
    <li className="mt-4 bg-surface-2 border border-border rounded-lg p-4">
      <div className="flex justify-between items-center mb-2">
        <span className="font-heading text-base font-bold text-amber">{job.vehicleNumber}</span>
        <StatusBadge status={job.status} />
      </div>
      <div className="text-xs text-gray-400 space-y-1">
        <div>
          📋 {job.jobNo} · 🏍 {job.brand} {job.model}
        </div>
        <div>
          🔧 {job.serviceMode} · 👨‍🔧 {job.mechanic}
        </div>
        <div>
          📅 In: {fmtDate(job.serviceInDate)}
          {job.expectedDelivery && ` · 🚀 Expected: ${fmtDate(job.expectedDelivery)}`}
        </div>
        <div>📍 {branchName}</div>
      </div>
    </li>
  )
}
