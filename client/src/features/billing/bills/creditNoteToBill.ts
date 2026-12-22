import type { CreditNote, Sale } from '@/shared/types'
import { billDate, billMoney, supplyReferences } from './format'
import type { Bill, Remark } from './types'

function settlement(note: CreditNote): Remark[] {
  const reduced = note.balanceReduced > 0 ? [{ text: `Reduced balance · ${billMoney(note.balanceReduced)}` }] : []
  const refunded =
    note.refundAmount > 0 ? [{ text: `Refunded by ${note.refundMode} · ${billMoney(note.refundAmount)}` }] : []
  return [{ label: 'Settlement' }, ...reduced, ...refunded]
}

export function creditNoteToBill(note: CreditNote, sale: Sale): Bill {
  const branch = typeof sale.branch === 'object' ? sale.branch : undefined
  const { gstin } = note

  return {
    title: 'Credit Note',
    number: note.number,
    date: note.issuedAt,
    references: [
      { label: 'Original bill', value: note.originalNumber ?? sale.saleNo },
      { label: 'Original date', value: billDate(note.originalDate ?? sale.createdAt) },
      ...supplyReferences(branch, gstin),
    ],
    branch,
    gstin,
    billTo: { name: sale.customerName || 'Walk-in customer', phone: sale.customerPhone, gstin: sale.customerGstin },
    lines: note.items.map(item => ({
      description: `${item.partName} (${item.partNumber})`,
      qty: item.qty,
      price: item.sellingPrice,
      hsn: note.partsHsn ?? '',
      rate: gstin ? (note.partsRate ?? 0) : 0,
    })),
    discount: { label: 'Discount share', amount: note.discountShare },
    totalLabel: 'Total credited',
    summary: [],
    remarks: settlement(note),
  }
}
