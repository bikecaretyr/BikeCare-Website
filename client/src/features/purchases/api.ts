import { http, qs } from '@/shared/api/http'
import { toPage, type ListParams } from '@/shared/api/paged'
import type { Paged, Part, Purchase, PurchaseItem, PurchaseRow } from '@/shared/types'

export interface PurchaseListParams extends ListParams {
  vendor?: string
  part?: string
  unpaid?: boolean
}

export interface PurchaseSummary {
  overdue: number
  dueSoon: number
}

export interface StockPurchaseInput {
  vendorId: string
  qty: number
  purchasePrice: number
  sellingPrice: number
  notes?: string
}

export interface BulkPurchaseInput {
  branch?: string
  vendorId: string
  items: PurchaseItem[]
  miscCost: number
  paymentDueDate?: string
  notes?: string
}

type PagedPurchases = Paged<'purchases', PurchaseRow> & { summary: PurchaseSummary }

export const listPurchases = (params: PurchaseListParams = {}) =>
  http.get<PagedPurchases>(`/purchases${qs(params)}`).then(d => ({ ...toPage(d, 'purchases'), summary: d.summary }))

export const recordStock = (partId: string, input: StockPurchaseInput) =>
  http.post<{ message: string; part: Part }>(`/parts/${partId}/purchase`, input)

export const createBulkPurchase = (input: BulkPurchaseInput) =>
  http.post<{ message: string; purchase: Purchase }>('/purchases', input)

export const markPurchasePaid = (id: string) => http.patch<{ message: string }>(`/purchases/${id}/paid`)

// Purchases cannot import the inventory feature (which imports this one), so it lists and adds parts itself
export const listPurchasableParts = (branch?: string, search?: string) =>
  http.get<{ parts: Part[] }>(`/parts${qs({ branch, search, limit: 100 })}`).then(d => d.parts)

export const createPurchasablePart = (input: {
  partNumber: string
  partName: string
  brand: string
  shelf?: string
  branch?: string
}) => http.post<{ message: string; part?: Part }>('/parts', { ...input, minStock: 5 })
