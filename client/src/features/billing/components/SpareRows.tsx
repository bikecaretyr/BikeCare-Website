import { X } from 'lucide-react'
import type { SpareItem } from '@/shared/types'
import { editButton, editInput, toAmount } from './billInputs'

interface SpareRowsProps {
  spares: SpareItem[]
  onChange: (spares: SpareItem[]) => void
}

/** Quantity and price of the parts taken from inventory */
export function SpareRows({ spares, onChange }: SpareRowsProps) {
  if (!spares.length) return null
  const update = (index: number, changes: Partial<SpareItem>) =>
    onChange(spares.map((s, i) => (i === index ? { ...s, ...changes } : s)))

  return (
    <>
      <div className="form-label">Parts from inventory (qty, price)</div>
      {spares.map((s, i) => (
        <div key={`${s.partId}|${s.vendorBatchId}`} className="grid grid-cols-[1fr_5rem_6rem_auto] items-center gap-2">
          <div className="truncate text-xs text-muted">
            {s.partName} {s.partNumber}
          </div>
          <input
            className={editInput}
            type="number"
            min="1"
            aria-label="Quantity"
            value={s.qty}
            onChange={e => update(i, { qty: toAmount(e.target.value) })}
          />
          <input
            className={editInput}
            type="number"
            min="0"
            aria-label="Price"
            value={s.sellingPrice}
            onChange={e => update(i, { sellingPrice: toAmount(e.target.value) })}
          />
          <button
            className={editButton}
            type="button"
            aria-label="Remove part"
            onClick={() => onChange(spares.filter((_, n) => n !== i))}
          >
            <X size={15} aria-hidden />
          </button>
        </div>
      ))}
    </>
  )
}
