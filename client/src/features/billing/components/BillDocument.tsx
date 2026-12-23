import { BUSINESS } from '@/shared/constants'
import { billTotals } from '@/shared/utils/gst'
import { billMoney } from '../bills/format'
import type { Bill } from '../bills/types'
import { BillHeader } from './BillHeader'
import { BillTotals } from './BillTotals'
import { cell, head, num } from './billStyles'
import { TaxTable } from './TaxTable'

function Lines({ lines, showHsn }: { lines: Bill['lines']; showHsn: boolean }) {
  return (
    <table className="mt-2 w-full border-collapse">
      <thead>
        <tr>
          <th className={head}>#</th>
          <th className={`${head} w-full text-left`}>Description</th>
          {showHsn && <th className={head}>HSN/SAC</th>}
          <th className={head}>Qty</th>
          <th className={head}>Rate</th>
          <th className={head}>Amount</th>
        </tr>
      </thead>
      <tbody>
        {lines.map((line, i) => (
          <tr key={i}>
            <td className={cell}>{i + 1}</td>
            <td className={cell}>{line.description}</td>
            {showHsn && <td className={cell}>{line.hsn}</td>}
            <td className={num}>{line.qty}</td>
            <td className={num}>{billMoney(line.price)}</td>
            <td className={num}>{billMoney(line.qty * line.price)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function BillDocument({ bill }: { bill: Bill }) {
  const { rows, subtotal, discount, total } = billTotals(bill.lines, bill.discount.amount)

  return (
    <div
      id="bms-invoice"
      className="mx-auto w-full max-w-[190mm] overflow-x-auto bg-white p-3 font-print text-[11px] leading-snug text-black sm:p-6"
    >
      <BillHeader bill={bill} />
      <Lines lines={bill.lines} showHsn={!!bill.gstin} />
      <BillTotals bill={bill} subtotal={subtotal} discount={discount} total={total} />
      {bill.gstin && <TaxTable rows={rows} />}

      <div className="invoice-break-avoid mt-10 flex items-end justify-between gap-8">
        <div className="w-56 border-t border-black pt-1 text-center">Customer signature</div>
        <div className="text-center">
          <div className="mb-8 font-semibold">For {BUSINESS.name}</div>
          <div className="w-56 border-t border-black pt-1">Authorised signatory</div>
        </div>
      </div>
      <div className="mt-4 text-center text-gray-600">
        {bill.gstin ? 'Prices include GST. ' : ''}E. &amp; O.E. · Thank you for choosing {BUSINESS.name}
      </div>
    </div>
  )
}
