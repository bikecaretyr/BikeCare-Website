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
        <span className="text-gray-400">Items cost:</span>{' '}
        <span className="font-mono text-gray-100">{fmtRupees(itemsCost)}</span>
      </div>
      <div>
        <span className="text-gray-400">Misc cost:</span>{' '}
        <span className="font-mono text-gray-100">{fmtRupees(miscCost)}</span>
      </div>
      <div className="font-bold">
        <span className="text-amber">Total:</span> <span className="font-mono text-amber">{fmtRupees(total)}</span>
      </div>
      <div>
        <span className="text-gray-400">Items:</span>{' '}
        <span className="font-mono text-gray-100">{items.filter(i => i.partId).length}</span>
      </div>
    </div>
  )
}
