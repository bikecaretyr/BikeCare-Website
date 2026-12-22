import { PartsPicker } from '@/features/inventory'
import type { SpareItem } from '@/shared/types'
import { fmtRupees } from '@/shared/utils/format'
import { itemsTotal } from '@/shared/utils/money'
import { spareCount } from './jobFormValues'

interface SparesSectionProps {
  branchId?: string
  lines: SpareItem[]
  onChange: (lines: SpareItem[]) => void
  /** false shows why parts cannot be picked yet */
  allowed: boolean
}

export function SparesSection({ branchId, lines, onChange, allowed }: SparesSectionProps) {
  return (
    <div className="border border-border rounded-xl overflow-hidden">
      <div className="bg-surface-2 px-4 py-3">
        <span className="text-sm font-semibold text-gray-100">Parts / Spares Used</span>
        {lines.length > 0 && (
          <span className="ml-2 text-xs text-amber font-bold">
            {spareCount(lines)} items · {fmtRupees(itemsTotal(lines))}
          </span>
        )}
      </div>
      <div className="p-4">
        {allowed ? (
          <PartsPicker branchId={branchId} lines={lines} onChange={onChange} />
        ) : (
          <div className="rounded-xl border border-dashed border-gray-500 bg-gray-950/30 p-4 text-sm text-gray-300">
            Parts cannot be selected during initial job creation. Add them later once the job is moved to{' '}
            <strong>In Progress</strong>.
          </div>
        )}
      </div>
    </div>
  )
}
