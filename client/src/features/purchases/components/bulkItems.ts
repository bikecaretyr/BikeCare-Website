import type { PurchaseItem } from '@/shared/types'

/** One row of the bulk purchase form, as typed */
export interface BulkItem {
  key: number
  partId: string
  label: string
  qty: string
  purchaseCost: string
  sellingPrice: string
}

let lastKey = 0
export const emptyBulkItem = (): BulkItem => ({
  key: ++lastKey,
  partId: '',
  label: '',
  qty: '1',
  purchaseCost: '',
  sellingPrice: '',
})

export const toPurchaseItem = (item: BulkItem): PurchaseItem => ({
  partId: item.partId,
  qty: +item.qty,
  purchaseCost: +item.purchaseCost || 0,
  sellingPrice: +item.sellingPrice,
})

function problemWith(item: BulkItem) {
  const { partId, qty, purchaseCost, sellingPrice } = toPurchaseItem(item)
  if (!partId) return 'select a part'
  if (!Number.isInteger(qty) || qty < 1) return 'quantity must be a whole number, at least 1'
  if (purchaseCost < 0) return 'purchase cost cannot be negative'
  if (!(sellingPrice > 0)) return 'enter a selling price'
}

/** What is wrong with the first bad row, naming it */
export function bulkItemsError(items: BulkItem[]) {
  for (const [index, item] of items.entries()) {
    const problem = problemWith(item)
    if (problem) return `Item ${index + 1}: ${problem}`
  }
}
