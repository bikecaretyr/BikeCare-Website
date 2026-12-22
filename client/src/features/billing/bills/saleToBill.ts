import type { CreditNote, Sale } from '@/shared/types'
import { paymentRemarks, supplyReferences } from './format'
import type { Bill } from './types'

/** The bill as sold: returns are shown as credit notes, not taken off its lines */
export function saleToBill(sale: Sale, creditNotes: CreditNote[]): Bill {
  const branch = typeof sale.branch === 'object' ? sale.branch : undefined
  const invoice = sale.invoice?.number ? sale.invoice : undefined
  const gstin = invoice?.gstin

  return {
    title: invoice ? 'Tax Invoice' : 'Invoice',
    number: invoice?.number ?? sale.saleNo,
    date: invoice?.issuedAt ?? sale.createdAt,
    references: [...(invoice ? [{ label: 'Sale', value: sale.saleNo }] : []), ...supplyReferences(branch, gstin)],
    branch,
    gstin,
    billTo: { name: sale.customerName || 'Walk-in customer', phone: sale.customerPhone, gstin: sale.customerGstin },
    lines: sale.items.map(item => ({
      description: `${item.partName} (${item.partNumber})`,
      qty: item.qty,
      price: item.sellingPrice,
      hsn: invoice?.partsHsn ?? '',
      rate: gstin ? (invoice?.partsRate ?? 0) : 0,
    })),
    discount: { label: 'Discount', amount: sale.discount },
    totalLabel: 'Total',
    summary: [
      { label: 'Paid', amount: sale.paidAmount },
      { label: 'Balance due', amount: sale.balanceAmount },
    ],
    remarks: paymentRemarks(sale.paymentHistory, sale.balanceAmount),
    creditNotes: creditNotes.map(note => ({ number: note.number, amount: note.totalAmount })),
  }
}
