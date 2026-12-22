import { useState } from 'react'
import { useAccess } from '@/features/auth'
import { toast } from '@/shared/ui'
import { BulkItemRow, ITEM_GRID } from './BulkItemRow'
import { emptyBulkItem, type BulkItem } from './bulkItems'
import { NewPartModal } from './NewPartModal'
import { partLabel } from './PartSelect'

interface BulkItemsProps {
  items: BulkItem[]
  branch: string
  onChange: (update: (items: BulkItem[]) => BulkItem[]) => void
}

export function BulkItems({ items, branch, onChange }: BulkItemsProps) {
  const { isGlobal } = useAccess()
  const [newPartFor, setNewPartFor] = useState<number | null>(null)
  const needsBranch = isGlobal && !branch

  const change = (key: number, changes: Partial<BulkItem>) =>
    onChange(list => list.map(item => (item.key === key ? { ...item, ...changes } : item)))

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold text-gray-200">Purchase Items</h3>
        <button
          type="button"
          className="btn-outline text-xs px-2 py-1"
          onClick={() => onChange(list => [...list, emptyBulkItem()])}
        >
          + Add Item
        </button>
      </div>
      <div className="border border-border rounded-xl overflow-hidden">
        <div className={`${ITEM_GRID} hidden md:grid bg-surface-2 text-xs font-bold text-gray-400`} aria-hidden>
          <span>Part</span>
          <span>Qty</span>
          <span>Purchase ₹</span>
          <span>Selling ₹</span>
          <span className="text-right">Subtotal</span>
        </div>
        {items.map((item, i) => (
          <BulkItemRow
            key={item.key}
            item={item}
            number={i + 1}
            branch={branch || undefined}
            needsBranch={needsBranch}
            onChange={changes => change(item.key, changes)}
            onNewPart={() => (needsBranch ? toast('Branch is required', 'error') : setNewPartFor(item.key))}
            onRemove={items.length > 1 ? () => onChange(list => list.filter(i => i.key !== item.key)) : undefined}
          />
        ))}
      </div>
      {newPartFor !== null && (
        <NewPartModal
          branch={branch || undefined}
          onCreated={part => change(newPartFor, { partId: part._id, label: partLabel(part) })}
          onClose={() => setNewPartFor(null)}
        />
      )}
    </div>
  )
}
