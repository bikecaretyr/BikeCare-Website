import { lineTotal } from '@/shared/utils/money'
import type { BulkItem } from './bulkItems'
import { PartSelect } from './PartSelect'

/** Columns on wide screens; on phones the part takes a line of its own */
export const ITEM_GRID = 'grid grid-cols-3 md:grid-cols-[35fr_15fr_18fr_18fr_10fr_1.5rem] gap-2 px-3 py-2'

const NUMBERS = [
  { field: 'qty', label: 'Qty', min: 1, step: 1 },
  { field: 'purchaseCost', label: 'Purchase ₹', min: 0, step: 'any' },
  { field: 'sellingPrice', label: 'Selling ₹', min: 0, step: 'any' },
] as const

interface BulkItemRowProps {
  item: BulkItem
  number: number
  branch?: string
  /** An admin has to choose the branch before parts can be searched */
  needsBranch: boolean
  onChange: (changes: Partial<BulkItem>) => void
  onNewPart: () => void
  onRemove?: () => void
}

export function BulkItemRow({ item, number, branch, needsBranch, onChange, onNewPart, onRemove }: BulkItemRowProps) {
  return (
    <div className={`${ITEM_GRID} items-center border-t border-border`} role="group" aria-label={`Item ${number}`}>
      <div className="col-span-3 md:col-span-1 flex gap-1 min-w-0">
        {needsBranch ? (
          <input className="input text-xs flex-1" disabled placeholder="Select a branch first" aria-label="Part" />
        ) : (
          <PartSelect
            value={item.partId}
            label={item.label}
            branch={branch}
            onChange={(partId, label) => onChange({ partId, label })}
          />
        )}
        <button
          type="button"
          className="btn-outline px-1.5 py-0.5 text-[10px] whitespace-nowrap shrink-0"
          onClick={onNewPart}
          title="Add new part"
        >
          + New
        </button>
      </div>
      {NUMBERS.map(({ field, label, min, step }) => (
        <label key={field} className="min-w-0">
          <span className="md:sr-only text-[10px] text-gray-500">{label}</span>
          <input
            className="input text-xs"
            type="number"
            min={min}
            step={step}
            placeholder="0"
            value={item[field]}
            onChange={e => onChange({ [field]: e.target.value })}
          />
        </label>
      ))}
      <div className="col-span-2 md:col-span-1 text-right text-gray-300 font-mono text-xs">
        ₹{lineTotal(+item.purchaseCost || 0, +item.qty || 0).toLocaleString()}
      </div>
      <div className="text-right">
        {onRemove && (
          <button
            type="button"
            className="text-red-400 hover:text-red-300 text-base leading-none"
            onClick={onRemove}
            aria-label="Remove item"
            title="Remove item"
          >
            ×
          </button>
        )}
      </div>
    </div>
  )
}
