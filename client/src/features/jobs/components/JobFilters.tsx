import { RotateCw } from 'lucide-react'
import { useAccess } from '@/features/auth'
import { JOB_STATUSES, PAYMENT_MODES } from '@/shared/constants'
import { FilterBar, SearchInput } from '@/shared/ui'
import type { JobCard, JobStatus, StoredPaymentMode } from '@/shared/types'

export interface JobFilterValues {
  search: string
  status?: JobStatus
  paymentStatus?: JobCard['paymentStatus']
  payment?: StoredPaymentMode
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
    <FilterBar>
      <SearchInput
        placeholder={isEmployee ? 'Search vehicle, customer, job no...' : 'Search jobs...'}
        value={filters.search}
        onChange={search => onChange({ search })}
      />
      <select
        className="input"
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
        <button type="button" className="btn-outline" onClick={onRefresh}>
          <RotateCw size={15} aria-hidden />
          Refresh
        </button>
      ) : (
        <>
          <select
            className="input"
            aria-label="Payment status"
            value={filters.paymentStatus ?? ''}
            onChange={e =>
              onChange({ paymentStatus: (e.target.value || undefined) as JobFilterValues['paymentStatus'] })
            }
          >
            <option value="">All Payment</option>
            {PAYMENT_STATUSES.map(status => (
              <option key={status}>{status}</option>
            ))}
          </select>
          <select
            className="input"
            aria-label="Payment mode"
            value={filters.payment ?? ''}
            onChange={e => onChange({ payment: (e.target.value || undefined) as StoredPaymentMode | undefined })}
          >
            <option value="">All Modes</option>
            {[...PAYMENT_MODES, 'Credit'].map(mode => (
              <option key={mode}>{mode}</option>
            ))}
          </select>
        </>
      )}
    </FilterBar>
  )
}
