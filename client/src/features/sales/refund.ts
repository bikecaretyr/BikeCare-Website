// What a return is worth; the same paise sums as server/modules/sales/refund.js (tests/refund.test.js compares them)
import type { Sale } from '@/shared/types'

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

const toPaise = (amount: number) => Math.round(amount * 100)

export const lineKey = (line: { partId: string; vendorBatchId: string }) => `${line.partId}|${line.vendorBatchId}`

/** In rupees, for the quantities being returned, keyed by `lineKey` */
export function estimateReturn(sale: Sale, quantities: Record<string, number>) {
  const gross = (quantityOf: (item: Sale['items'][number]) => number) =>
    sale.items.reduce((sum, item) => sum + toPaise(item.sellingPrice) * quantityOf(item), 0)
  const { value, balanceReduced, refund } = returnAmounts({
    total: toPaise(sale.totalAmount),
    subtotal: toPaise(sale.subtotal),
    returnedBefore: gross(item => item.returnedQty),
    returnedNow: gross(item => quantities[lineKey(item)] ?? 0),
    balance: toPaise(sale.balanceAmount),
  })
  return { value: value / 100, balanceReduced: balanceReduced / 100, refund: refund / 100 }
}
