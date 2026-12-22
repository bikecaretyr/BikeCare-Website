import { DataList, StatusBadge } from '@/shared/ui'
import type { JobCard } from '@/shared/types'
import { fmtDate, fmtRupees } from '@/shared/utils/format'

export function PortalJobsCard({ jobs }: { jobs: JobCard[] }) {
  return (
    <DataList
      layout="cards"
      rows={jobs}
      rowKey={job => job._id}
      columns={[]}
      card={job => (
        <>
          <div className="flex justify-between items-center gap-2 mb-1">
            <span className="font-heading text-sm font-bold text-amber">{job.vehicleNumber}</span>
            <StatusBadge status={job.status} />
          </div>
          <div className="text-xs text-gray-400">
            {job.jobNo} · {job.mechanic} · {fmtDate(job.serviceInDate)}
          </div>
          <div className="text-xs text-green-400 font-semibold mt-0.5">{fmtRupees(job.totalAmount)}</div>
        </>
      )}
    />
  )
}
