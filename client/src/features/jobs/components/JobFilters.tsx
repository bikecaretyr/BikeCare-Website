import { useAccess } from '@/features/auth'
import { JOB_STATUSES } from '@/shared/constants'
import { SearchInput } from '@/shared/ui'
import type { JobCard, JobStatus } from '@/shared/types'

export interface JobFilterValues {
  search: string
  status?: JobStatus
  paymentStatus?: JobCard['paymentStatus']
}

const PAYMENT_STATUSES = ['Paid', 'Partial', 'Pending'] as const

interface JobFiltersProps {
  filters: JobFilterValues
  onChange: (changes: Partial<JobFilterValues>) => void
  onRefresh: () => void
}

export function JobFilters({ filters, onChange, onRefresh }: JobFiltersProps) {
  const { isEmployee } = useAccess()

  return (
    <div className="flex flex-wrap gap-2">
      <SearchInput
        className={isEmployee ? 'basis-full' : 'flex-1 min-w-[220px] text-xs'}
        placeholder={isEmployee ? 'Search vehicle, customer, job no...' : 'Search jobs...'}
        value={filters.search}
        onChange={search => onChange({ search })}
      />
      <select
        className={`input ${isEmployee ? 'flex-1' : 'w-auto text-xs'}`}
        aria-label="Status"
        value={filters.status ?? ''}
        onChange={e => onChange({ status: (e.target.value || undefined) as JobStatus | undefined })}
      >
        <option value="">All Status</option>
        {JOB_STATUSES.map(status => (
          <option key={status}>{status}</option>
        ))}
      </select>
      {isEmployee ? (
        <button type="button" className="btn-outline px-3 text-xs shrink-0" aria-label="Refresh" onClick={onRefresh}>
          ↺
        </button>
      ) : (
        <select
          className="input w-auto text-xs"
          aria-label="Payment status"
          value={filters.paymentStatus ?? ''}
          onChange={e => onChange({ paymentStatus: (e.target.value || undefined) as JobFilterValues['paymentStatus'] })}
        >
          <option value="">All Payment</option>
          {PAYMENT_STATUSES.map(status => (
            <option key={status}>{status}</option>
          ))}
        </select>
      )}
    </div>
  )
}
