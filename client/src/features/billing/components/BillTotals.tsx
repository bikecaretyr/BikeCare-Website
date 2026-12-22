import { amountInWords } from '@/shared/utils/gst'
import { billMoney } from '../bills/format'
import type { Bill } from '../bills/types'
import { cell, head, num } from './billStyles'

interface BillTotalsProps {
  bill: Bill
  subtotal: number
  discount: number
  total: number
}

export function BillTotals({ bill, subtotal, discount, total }: BillTotalsProps) {
  return (
    <div className="invoice-break-avoid mt-2 flex items-start justify-between gap-4">
      <div className="space-y-1">
        <div>
          <b>Amount in words:</b> {amountInWords(total)}
        </div>
        {bill.remarks.map(({ label, text }, i) => (
          <div key={i}>
            {label && <b>{label}:</b>} {text}
          </div>
        ))}
      </div>
      <div className="shrink-0">
        <table className="w-full border-collapse">
          <tbody>
            <tr>
              <td className={cell}>Subtotal</td>
              <td className={num}>{billMoney(subtotal)}</td>
            </tr>
            {discount > 0 && (
              <tr>
                <td className={cell}>{bill.discount.label}</td>
                <td className={num}>− {billMoney(discount)}</td>
              </tr>
            )}
            <tr className="text-sm font-bold">
              <td className={head}>{bill.totalLabel}</td>
              <td className={`${num} bg-gray-100`}>{billMoney(total)}</td>
            </tr>
            {bill.summary.map((row, i) => (
              <tr key={row.label} className={i === bill.summary.length - 1 ? 'font-semibold' : undefined}>
                <td className={cell}>{row.label}</td>
                <td className={num}>{billMoney(row.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!!bill.creditNotes?.length && (
          <div className="mt-1 text-right">
            {bill.creditNotes.map(note => (
              <div key={note.number}>
                Credit note {note.number}: {billMoney(note.amount)}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
