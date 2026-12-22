import type { ReactNode } from 'react'
import { StatusBadge } from '@/shared/ui'
import type { JobCard } from '@/shared/types'
import { fmtDate, fmtRupees } from '@/shared/utils/format'

function CardHeading({ job }: { job: JobCard }) {
  return (
    <>
      <div className="flex justify-between items-start mb-2">
        <span className="font-heading text-base font-bold text-amber">{job.vehicleNumber}</span>
        <StatusBadge status={job.status} />
      </div>
      <div className="text-xs text-gray-400">
        {job.jobNo} · {job.brand} · {job.mechanic} · {fmtDate(job.serviceInDate)}
      </div>
    </>
  )
}

export function EmployeeJobCard({ job }: { job: JobCard }) {
  return (
    <div className="p-1">
      <CardHeading job={job} />
      {!!job.sparesUsed?.length && (
        <div className="text-xs text-gray-500 mt-1">
          Parts: {job.sparesUsed.map(line => `${line.partName} ×${line.qty}`).join(', ')}
        </div>
      )}
      <div className="flex justify-between mt-2 pt-2 border-t border-border">
        <span className="font-heading text-sm font-bold text-green-400">{fmtRupees(job.totalAmount)}</span>
        <span className="text-xs text-gray-500">{job.paymentMode}</span>
      </div>
    </div>
  )
}

export function ManagerJobCard({ job, actions }: { job: JobCard; actions: ReactNode }) {
  return (
    <div className="space-y-2">
      <div>
        <CardHeading job={job} />
        <div className="text-xs text-gray-400">{job.customerName || '—'}</div>
      </div>
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1">
          <StatusBadge status={job.paymentMode} />
          <StatusBadge status={job.paymentStatus} />
        </div>
        <span className="font-heading text-sm font-bold text-green-400">{fmtRupees(job.totalAmount)}</span>
      </div>
      {actions}
    </div>
  )
}
