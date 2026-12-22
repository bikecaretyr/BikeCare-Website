import type { JobCard } from '@/shared/types'
import { fmtDate, fmtRupees } from '@/shared/utils/format'
import { lineTotal } from '@/shared/utils/money'

export function JobSummary({ job }: { job: JobCard }) {
  const details = [
    ['Vehicle', job.vehicleNumber],
    ['Brand', `${job.brand} ${job.model ?? ''}`],
    ['Customer', job.customerName || '—'],
    ['Phone', job.customerPhone || '—'],
    ['Mechanic', job.mechanic],
    ['Service', job.serviceMode],
    ['Date', fmtDate(job.serviceInDate)],
    ['Status', job.status],
  ]

  return (
    <>
      <div className="grid grid-cols-2 gap-3 text-sm">
        {details.map(([label, value]) => (
          <div key={label}>
            <div className="text-xs text-gray-500 uppercase tracking-wide mb-0.5">{label}</div>
            <div className="font-medium">{value}</div>
          </div>
        ))}
      </div>

      {job.complaint && (
        <div className="bg-surface-2 rounded-lg p-3 text-xs text-gray-300">
          <span className="text-gray-500">Complaint: </span>
          {job.complaint}
        </div>
      )}

      {!!job.sparesUsed?.length && (
        <div className="bg-surface-2 rounded-lg p-3 space-y-1">
          <div className="text-xs text-gray-500 uppercase tracking-wide mb-2">Parts Used</div>
          {job.sparesUsed.map((line, i) => (
            <div key={i} className="flex justify-between gap-3 text-xs">
              <span className="text-gray-200">
                {line.partName} <span className="text-gray-500">({line.vendorName})</span>
              </span>
              <span className="text-green-400 font-semibold shrink-0">
                ×{line.qty} · {fmtRupees(lineTotal(line.sellingPrice, line.qty))}
              </span>
            </div>
          ))}
        </div>
      )}
    </>
  )
}
