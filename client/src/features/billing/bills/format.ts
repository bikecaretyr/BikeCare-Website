import type { Branch, PaymentRecord } from '@/shared/types'
import type { Bill, Remark } from './types'

export const billMoney = (n: number) =>
  `₹${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export const billDate = (d: string) =>
  new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })

/** The lines a tax document needs besides its number and date */
export const supplyReferences = (branch?: Branch, gstin?: string): Bill['references'] =>
  gstin
    ? [
        { label: 'Place of supply', value: `${branch?.address?.state ?? ''} (${gstin.slice(0, 2)})` },
        { label: 'Reverse charge', value: 'No' },
      ]
    : []

/** The payments received. What is still owed is a row under the total. */
export function paymentRemarks(history: PaymentRecord[] = [], balance: number): Remark[] {
  const received = history.map(p => ({ text: `${billDate(p.paidAt)} · ${p.mode} · ${billMoney(p.amount)}` }))
  if (!received.length) return balance > 0 ? [{ label: 'Payment', text: 'Unpaid' }] : []
  return [{ label: 'Payment' }, ...received]
}
