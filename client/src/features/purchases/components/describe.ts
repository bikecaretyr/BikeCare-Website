import type { PurchaseRow, PurchaseRowItem } from '@/shared/types'
import { fmtDate } from '@/shared/utils/format'

export const typeOf = (row: PurchaseRow) => (row.kind === 'bulk' ? 'Bulk Purchase' : 'Single Purchase')

export const vendorName = (row: PurchaseRow) => (typeof row.vendor === 'object' ? row.vendor.name : row.vendor)

export const partName = (item: PurchaseRowItem) => (item.part ? `${item.part.partName} (${item.part.partNumber})` : '—')

export function detailsOf(row: PurchaseRow) {
  if (row.kind === 'bulk') return `${row.items.length} item${row.items.length > 1 ? 's' : ''}`
  return row.items[0]?.part?.partName ?? '—'
}

export const quantityOf = (row: PurchaseRow) => row.items.reduce((sum, item) => sum + item.qty, 0)

export const dueDate = (row: PurchaseRow) => fmtDate(row.paymentDueDate)

export const paymentStatus = (row: PurchaseRow) => (row.paymentPaid ? 'Paid' : 'Pending')
