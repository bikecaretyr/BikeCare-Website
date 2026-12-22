import { CalendarDays, MapPin, Wrench } from 'lucide-react'
import { StatusBadge } from '@/shared/ui'
import { fmtDate } from '@/shared/utils/format'
import type { TrackedJob } from '../api'
import { JobProgress } from './JobProgress'

export function TrackResult({ job }: { job: TrackedJob }) {
  return (
    <li className="card mt-4 p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="display text-3xl text-brand-ink">{job.vehicleNumber}</span>
        <StatusBadge status={job.status} />
      </div>
      <p className="text-xs text-subtle">
        {job.jobNo} · {job.brand} {job.model}
      </p>
      <JobProgress status={job.status} />
      <ul className="space-y-2 text-sm text-muted">
        <li className="flex items-start gap-2">
          <Wrench size={15} aria-hidden className="mt-0.5 shrink-0" />
          {job.serviceMode} · {job.mechanic}
        </li>
        <li className="flex items-start gap-2">
          <CalendarDays size={15} aria-hidden className="mt-0.5 shrink-0" />
          In: {fmtDate(job.serviceInDate)}
          {job.expectedDelivery && ` · Expected: ${fmtDate(job.expectedDelivery)}`}
        </li>
        {job.branch && (
          <li className="flex items-start gap-2">
            <MapPin size={15} aria-hidden className="mt-0.5 shrink-0" />
            {job.branch.name}
          </li>
        )}
      </ul>
    </li>
  )
}
