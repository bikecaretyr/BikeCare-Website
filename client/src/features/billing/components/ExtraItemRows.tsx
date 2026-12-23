import { X } from 'lucide-react'
import type { ExtraItem } from '@/shared/types'
import { editButton, editInput, toAmount } from './billInputs'

interface ExtraItemRowsProps {
  items: ExtraItem[]
  onChange: (items: ExtraItem[]) => void
}

/** Parts and labour that are not in inventory */
export function ExtraItemRows({ items, onChange }: ExtraItemRowsProps) {
  const update = (index: number, changes: Partial<ExtraItem>) =>
    onChange(items.map((x, i) => (i === index ? { ...x, ...changes } : x)))

  return (
    <>
      {items.length > 0 && <div className="form-label">Other items (type, description, qty, rate)</div>}
      {items.map((x, i) => (
        <div key={i} className="grid grid-cols-[6rem_1fr_1fr_auto] sm:grid-cols-[6rem_1fr_4rem_6rem_auto] gap-2">
          <select
            className={editInput}
            aria-label="Type"
            value={x.kind}
            onChange={e => update(i, { kind: e.target.value as ExtraItem['kind'] })}
          >
            <option value="part">Part</option>
            <option value="labour">Labour</option>
          </select>
          <input
            className={`${editInput} col-span-3 sm:col-span-1`}
            aria-label="Description"
            placeholder="Description"
            value={x.description}
            onChange={e => update(i, { description: e.target.value })}
          />
          <input
            className={editInput}
            type="number"
            min="0"
            aria-label="Quantity"
            value={x.qty}
            onChange={e => update(i, { qty: toAmount(e.target.value) })}
          />
          <input
            className={`${editInput} col-span-2 sm:col-span-1`}
            type="number"
            min="0"
            aria-label="Rate"
            value={x.rate}
            onChange={e => update(i, { rate: toAmount(e.target.value) })}
          />
          <button
            className={editButton}
            type="button"
            aria-label="Remove item"
            onClick={() => onChange(items.filter((_, n) => n !== i))}
          >
            <X size={15} aria-hidden />
          </button>
        </div>
      ))}
      <button
        className={editButton}
        type="button"
        onClick={() => onChange([...items, { kind: 'part', description: '', qty: 1, rate: 0 }])}
      >
        + Add item not in inventory
      </button>
    </>
  )
}
