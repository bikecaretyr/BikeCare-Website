import { http, qs } from '@/shared/api/http'
import { toPage, type ListParams } from '@/shared/api/paged'
import type { CreditNote, Paged, PaymentInput, PaymentMode, Sale } from '@/shared/types'

export interface SaleListParams extends ListParams {
  status?: Sale['status']
  paymentStatus?: Sale['paymentStatus']
  dateFrom?: string
  dateTo?: string
}

export interface SaleInput {
  branch?: string
  customerName?: string
  customerPhone?: string
  customerGstin?: string
  items: { partId: string; vendorBatchId: string; qty: number; sellingPrice?: number }[]
  discount?: number
  note?: string
  payment?: Omit<PaymentInput, 'note'>
}

export interface ReturnInput {
  items: { partId: string; vendorBatchId: string; qty: number }[]
  refundMode?: PaymentMode
  reason?: string
}

export const listSales = (params: SaleListParams = {}) =>
  http.get<Paged<'sales', Sale>>(`/sales${qs(params)}`).then(d => toPage(d, 'sales'))

export const getSale = (id: string) => http.get<{ sale: Sale; creditNotes: CreditNote[] }>(`/sales/${id}`)

export const createSale = (input: SaleInput) => http.post<{ message: string; sale: Sale }>('/sales', input)

export const paySale = (id: string, payment: PaymentInput) =>
  http.post<{ message: string; sale: Sale }>(`/sales/${id}/payments`, payment)

export const returnSaleItems = (id: string, input: ReturnInput) =>
  http.post<{ message: string; sale: Sale; creditNote: CreditNote }>(`/sales/${id}/returns`, input)
