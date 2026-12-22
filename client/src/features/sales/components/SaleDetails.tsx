import type { ReactNode } from 'react'
import { StatusBadge } from '@/shared/ui'
import type { CreditNote, Sale } from '@/shared/types'
import { fmtDate, fmtRupees } from '@/shared/utils/format'
import { lineTotal } from '@/shared/utils/money'
import { lineKey } from '../refund'

interface SaleDetailsProps {
  sale: Sale
  creditNotes: CreditNote[]
  onPrintCreditNote: (creditNoteId: string) => void
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-1.5">
      <h3 className="form-label">{title}</h3>
      {children}
    </section>
  )
}

function Row({ children, amount }: { children: ReactNode; amount: number }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <div className="min-w-0 text-gray-300">{children}</div>
      <div className="shrink-0 font-semibold">{fmtRupees(amount)}</div>
    </div>
  )
}

function Lines({ sale }: { sale: Sale }) {
  return (
    <Section title="Items">
      {sale.items.map(item => (
        <Row key={lineKey(item)} amount={lineTotal(item.sellingPrice, item.qty)}>
          {item.partName} <span className="text-gray-500">({item.partNumber})</span>
          <div className="text-xs text-gray-500">
            {item.qty} × {fmtRupees(item.sellingPrice)}
            {item.returnedQty > 0 && ` · ${item.returnedQty} returned`}
          </div>
        </Row>
      ))}
      <div className="border-t border-border pt-1.5">
        {sale.discount > 0 && <Row amount={sale.discount}>Discount</Row>}
        <Row amount={sale.totalAmount}>Total</Row>
        <Row amount={sale.balanceAmount}>Balance</Row>
      </div>
    </Section>
  )
}

export function SaleDetails({ sale, creditNotes, onPrintCreditNote }: SaleDetailsProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 text-sm text-gray-300">
        <span className="mr-auto">
          {sale.customerName || 'Walk-in customer'}
          {sale.customerPhone && ` · ${sale.customerPhone}`} · {fmtDate(sale.createdAt)}
        </span>
        <StatusBadge status={sale.status} />
        <StatusBadge status={sale.paymentStatus} />
      </div>
      {sale.note && <p className="text-xs text-gray-500">{sale.note}</p>}
      <Lines sale={sale} />
      <Section title="Payments">
        {!sale.paymentHistory.length && <p className="text-xs text-gray-500">No payments received.</p>}
        {sale.paymentHistory.map((payment, i) => (
          <Row key={i} amount={payment.amount}>
            {fmtDate(payment.paidAt)} · {payment.mode}
            {payment.note && <div className="text-xs text-gray-500">{payment.note}</div>}
          </Row>
        ))}
      </Section>
      {creditNotes.length > 0 && (
        <Section title="Credit notes">
          {creditNotes.map(note => (
            <div key={note._id} className="flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <Row amount={note.totalAmount}>
                  {note.number}
                  <div className="text-xs text-gray-500">
                    {fmtDate(note.issuedAt)}
                    {note.reason && ` · ${note.reason}`}
                  </div>
                </Row>
              </div>
              <button
                type="button"
                className="btn-outline px-2 py-1 text-xs"
                aria-label={`Print credit note ${note.number}`}
                onClick={() => onPrintCreditNote(note._id)}
              >
                Print
              </button>
            </div>
          ))}
        </Section>
      )}
    </div>
  )
}
