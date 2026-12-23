import { BranchSelect } from '@/features/branches'
import { SearchInput } from '@/shared/ui'
import type { SaleListParams } from '../api'

export type SaleFilterValues = Pick<
  SaleListParams,
  'search' | 'branch' | 'status' | 'paymentStatus' | 'dateFrom' | 'dateTo'
>

const STATUSES = ['Completed', 'Partially Returned', 'Returned']
const PAYMENT_STATUSES = ['Paid', 'Partial', 'Pending']

interface SaleFiltersProps {
  values: SaleFilterValues
  onChange: (changes: Partial<SaleFilterValues>) => void
  showBranch: boolean
}

export function SaleFilters({ values, onChange, showBranch }: SaleFiltersProps) {
  const select = (field: 'status' | 'paymentStatus', label: string, all: string, options: string[]) => (
    <select
      className="input"
      aria-label={label}
      value={values[field] ?? ''}
      onChange={e => onChange({ [field]: e.target.value || undefined })}
    >
      <option value="">{all}</option>
      {options.map(option => (
        <option key={option}>{option}</option>
      ))}
    </select>
  )
  const date = (field: 'dateFrom' | 'dateTo', label: string) => (
    <label className="flex items-center gap-2 text-xs text-subtle">
      {label}
      <input
        className="input text-xs"
        type="date"
        value={values[field] ?? ''}
        onChange={e => onChange({ [field]: e.target.value })}
      />
    </label>
  )

  return (
    <div className="card grid grid-cols-1 gap-2 p-3 sm:grid-cols-3">
      <SearchInput
        placeholder="Search sale, invoice, name, phone..."
        value={values.search ?? ''}
        onChange={search => onChange({ search })}
      />
      {select('status', 'Status', 'All statuses', STATUSES)}
      {select('paymentStatus', 'Payment status', 'All payments', PAYMENT_STATUSES)}
      {showBranch && (
        <BranchSelect value={values.branch ?? ''} onChange={branch => onChange({ branch })} allLabel="All branches" />
      )}
      {date('dateFrom', 'From')}
      {date('dateTo', 'To')}
    </div>
  )
}
