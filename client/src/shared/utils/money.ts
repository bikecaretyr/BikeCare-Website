// All sums are done in paise and returned in rupees
import type { Sale } from '../types'

const paise = (n: number) => Math.round(n * 100)

export const lineTotal = (price: number, qty: number) => paise(price * qty) / 100

export const itemsTotal = (lines: { sellingPrice: number; qty: number }[]) =>
  lines.reduce((sum, line) => sum + paise(line.sellingPrice * line.qty), 0) / 100

export function jobTotal(job: {
  sparesUsed?: { sellingPrice: number; qty: number }[]
  extraItems?: { rate: number; qty: number }[]
  labourCharge?: number
  waterWash?: number
  discount?: number
}) {
  const extras = (job.extraItems ?? []).reduce((sum, item) => sum + paise(item.rate * item.qty), 0)
  const sum =
    paise(itemsTotal(job.sparesUsed ?? [])) +
    extras +
    paise(job.labourCharge ?? 0) +
    paise(job.waterWash ?? 0) -
    paise(job.discount ?? 0)
  return Math.max(0, sum) / 100
}

export const amountDue = (total: number, paid: number) => Math.max(0, paise(total) - paise(paid)) / 100

export const sumOf = (amounts: number[]) => amounts.reduce((sum, amount) => sum + paise(amount), 0) / 100

// What a return is worth; the same paise sums as server/modules/sales/refund.js (tests/refund.test.js compares them)
interface ReturnSums {
  total: number
  subtotal: number
  returnedBefore: number
  returnedNow: number
  balance: number
}

// Rounding the running total, not each return, makes a fully returned sale refund exactly its total
const valueOfReturned = (total: number, subtotal: number, returnedGross: number) =>
  subtotal ? Math.round((total * returnedGross) / subtotal) : 0

/** All amounts are whole paise */
export function returnAmounts({ total, subtotal, returnedBefore, returnedNow, balance }: ReturnSums) {
  const value =
    valueOfReturned(total, subtotal, returnedBefore + returnedNow) - valueOfReturned(total, subtotal, returnedBefore)
  const balanceReduced = Math.min(balance, value)
  return { value, discountShare: returnedNow - value, balanceReduced, refund: value - balanceReduced }
}

export const lineKey = (line: { partId: string; vendorBatchId: string }) => `${line.partId}|${line.vendorBatchId}`

/** In rupees, for the quantities being returned, keyed by `lineKey` */
export function estimateReturn(sale: Sale, quantities: Record<string, number>) {
  const gross = (quantityOf: (item: Sale['items'][number]) => number) =>
    sale.items.reduce((sum, item) => sum + paise(item.sellingPrice) * quantityOf(item), 0)
  const { value, balanceReduced, refund } = returnAmounts({
    total: paise(sale.totalAmount),
    subtotal: paise(sale.subtotal),
    returnedBefore: gross(item => item.returnedQty),
    returnedNow: gross(item => quantities[lineKey(item)] ?? 0),
    balance: paise(sale.balanceAmount),
  })
  return { value: value / 100, balanceReduced: balanceReduced / 100, refund: refund / 100 }
}
