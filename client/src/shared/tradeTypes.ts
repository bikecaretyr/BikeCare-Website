// Counter sales, credit and purchase types; import them from './types'
import type { Branch, Part, PaymentMode, PaymentRecord, PaymentStatus, Vendor } from './types'

export interface SaleItem {
  partId: string
  partNumber: string
  partName: string
  vendorBatchId: string
  vendorName?: string
  sellingPrice: number
  qty: number
  returnedQty: number
}

export interface Sale {
  _id: string
  saleNo: string
  branch: Branch | string
  customerName?: string
  customerPhone?: string
  customerGstin?: string
  items: SaleItem[]
  subtotal: number
  discount: number
  totalAmount: number
  creditedAmount: number
  refundedAmount: number
  paidAmount: number
  balanceAmount: number
  paymentStatus: PaymentStatus
  paymentHistory: PaymentRecord[]
  status: 'Completed' | 'Partially Returned' | 'Returned'
  note?: string
  invoice?: { number?: string; issuedAt?: string; gstin?: string; partsHsn?: string; partsRate?: number }
  createdAt: string
}

export interface CreditNote {
  _id: string
  number: string
  items: Pick<SaleItem, 'partId' | 'partNumber' | 'partName' | 'vendorBatchId' | 'qty' | 'sellingPrice'>[]
  grossAmount: number
  discountShare: number
  totalAmount: number
  balanceReduced: number
  refundAmount: number
  refundMode?: PaymentMode
  reason?: string
  gstin?: string
  partsHsn?: string
  partsRate?: number
  originalNumber?: string
  originalDate?: string
  issuedAt: string
}

export interface CreditRow {
  _id: string
  kind: 'job' | 'sale'
  number: string
  vehicleNumber?: string
  customerName?: string
  customerPhone?: string
  branch?: Branch | string
  date: string
  totalAmount: number
  paidAmount: number
  balanceAmount: number
}

export interface PurchaseRowItem {
  part: Pick<Part, '_id' | 'partNumber' | 'partName' | 'brand'> | null
  qty: number
  purchaseCost: number
  sellingPrice: number
}

export interface PurchaseRow {
  _id: string
  kind: 'single' | 'bulk'
  vendor: Vendor | string
  branch: Branch | string
  items: PurchaseRowItem[]
  miscCost: number
  totalCost: number
  paymentDueDate?: string
  paymentPaid: boolean
  paymentPaidAt?: string
  notes?: string
  createdAt: string
}
