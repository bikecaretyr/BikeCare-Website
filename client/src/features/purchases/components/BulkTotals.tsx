import { fmtRupees } from '@/shared/utils/format'
import { itemsTotal } from '@/shared/utils/money'
import { toPurchaseItem, type BulkItem } from './bulkItems'

export function BulkTotals({ items, miscCost }: { items: BulkItem[]; miscCost: number }) {
  const lines = items.map(toPurchaseItem).map(i => ({ sellingPrice: i.purchaseCost, qty: i.qty || 0 }))
  const itemsCost = itemsTotal(lines)
  const total = itemsTotal([...lines, { sellingPrice: miscCost, qty: 1 }])

  return (
    <div className="bg-surface-2 rounded-xl p-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
      <div>
        <span className="text-muted">Items cost:</span>{' '}
        <span className="font-mono text-fg">{fmtRupees(itemsCost)}</span>
      </div>
      <div>
        <span className="text-muted">Misc cost:</span> <span className="font-mono text-fg">{fmtRupees(miscCost)}</span>
      </div>
      <div className="font-bold">
        <span className="text-brand-ink">Total:</span>{' '}
        <span className="font-mono text-brand-ink">{fmtRupees(total)}</span>
      </div>
      <div>
        <span className="text-muted">Items:</span>{' '}
        <span className="font-mono text-fg">{items.filter(i => i.partId).length}</span>
      </div>
    </div>
  )
}
