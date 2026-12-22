import { BUSINESS } from '@/shared/constants'
import type { JobCard, Branch } from '@/shared/types'
import { amountInWords, billTotals, type BillLine } from '@/shared/utils/gst'

const money = (n: number) => `₹${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const date = (d: string) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })

// The printable bill. A job gets a tax invoice once it has been issued, or can be
// (Ready/Delivered with a GSTIN); before that it is an estimate.
export function InvoiceDocument({ job }: { job: JobCard }) {
  const branch = (typeof job.branch === 'object' ? job.branch : undefined) as Branch | undefined
  const issued = job.invoice?.number ? job.invoice : undefined
  const gstin = issued?.gstin ?? branch?.gst?.number
  const tax = issued ?? branch?.gst
  const billable = job.status === 'Ready' || job.status === 'Delivered'

  const partsHsn = tax?.partsHsn ?? ''
  const labourSac = tax?.labourSac ?? ''
  const partsRate = gstin ? (tax?.partsRate ?? 0) : 0
  const labourRate = gstin ? (tax?.labourRate ?? 0) : 0
  const part = (description: string, qty: number, price: number): BillLine => ({
    description,
    qty,
    price,
    hsn: partsHsn,
    rate: partsRate,
  })
  const labour = (description: string, qty: number, price: number): BillLine => ({
    description,
    qty,
    price,
    hsn: labourSac,
    rate: labourRate,
  })

  const lines: BillLine[] = [
    ...(job.sparesUsed ?? []).map(s =>
      part([s.partName, s.partNumber && `(${s.partNumber})`].filter(Boolean).join(' '), s.qty, s.sellingPrice)
    ),
    ...(job.extraItems ?? []).map(x => (x.kind === 'part' ? part : labour)(x.description, x.qty, x.rate)),
    ...(job.labourCharge > 0 ? [labour('Labour charge', 1, job.labourCharge)] : []),
    ...(job.waterWash > 0 ? [labour('Water wash', 1, job.waterWash)] : []),
  ]
  const { rows, subtotal, discount, total } = billTotals(lines, job.discount)
  const paid = job.paidAmount || 0

  const title =
    job.status === 'Cancelled'
      ? issued
        ? 'Tax Invoice — Cancelled'
        : 'Cancelled'
      : issued
        ? 'Tax Invoice'
        : !billable
          ? 'Estimate'
          : gstin
            ? 'Tax Invoice (Draft)'
            : 'Invoice'
  const number = issued?.number ?? (billable && gstin ? 'Assigned on print' : job.jobNo)
  const billDate = issued?.issuedAt ?? job.actualDelivery ?? job.serviceInDate
  const address = [branch?.address?.street, branch?.address?.city, branch?.address?.state, branch?.address?.pincode]
    .filter(Boolean)
    .join(', ')

  const cell = 'border border-gray-400 px-2 py-1 align-top'
  const head = `${cell} bg-gray-100 font-semibold`
  const num = `${cell} text-right whitespace-nowrap`

  return (
    <div id="bms-invoice" className="mx-auto w-full max-w-[190mm] bg-white p-6 text-[11px] leading-snug text-black">
      <div className="flex items-start justify-between gap-4 border-b-2 border-black pb-3">
        <div>
          <div className="text-xl font-bold">{BUSINESS.name}</div>
          {branch && <div className="font-semibold">{branch.name}</div>}
          {address && <div>{address}</div>}
          <div>{[branch?.phone && `Phone: ${branch.phone}`, branch?.email].filter(Boolean).join(' · ')}</div>
          {gstin && <div className="mt-1 font-bold">GSTIN: {gstin}</div>}
        </div>
        <div className="text-right">
          <div className="text-base font-bold uppercase">{title}</div>
          <div>
            <b>No:</b> {number}
          </div>
          <div>
            <b>Date:</b> {date(billDate)}
          </div>
          <div>
            <b>Job card:</b> {job.jobNo}
          </div>
          {gstin && (
            <div>
              <b>Place of supply:</b> {branch?.address?.state} ({gstin.slice(0, 2)})
            </div>
          )}
          {gstin && (
            <div>
              <b>Reverse charge:</b> No
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 border-b border-gray-400 py-2">
        <div>
          <div className="font-semibold uppercase text-gray-600">Bill to</div>
          <div className="font-semibold">{job.customerName || 'Walk-in customer'}</div>
          {job.customerPhone && <div>{job.customerPhone}</div>}
        </div>
        <div>
          <div className="font-semibold uppercase text-gray-600">Vehicle</div>
          <div className="font-semibold">
            {job.vehicleNumber} · {job.brand} {job.model}
          </div>
          <div>
            {job.kmReading != null && `${job.kmReading.toLocaleString('en-IN')} km · `}
            {job.serviceMode}
          </div>
          <div>
            Mechanic: {job.mechanic}
            {job.engineOil && ` · Engine oil: ${job.engineOil}`}
          </div>
        </div>
      </div>

      {(job.complaint || job.workDone) && (
        <div className="py-2">
          {job.complaint && (
            <div>
              <b>Complaint:</b> {job.complaint}
            </div>
          )}
          {job.workDone && (
            <div className="whitespace-pre-wrap">
              <b>Work done:</b> {job.workDone}
            </div>
          )}
        </div>
      )}

      <table className="mt-2 w-full border-collapse">
        <thead>
          <tr>
            <th className={head}>#</th>
            <th className={`${head} w-full text-left`}>Description</th>
            {gstin && <th className={head}>HSN/SAC</th>}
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
              {gstin && <td className={cell}>{line.hsn}</td>}
              <td className={num}>{line.qty}</td>
              <td className={num}>{money(line.price)}</td>
              <td className={num}>{money(line.qty * line.price)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="invoice-break-avoid mt-2 flex items-start justify-between gap-4">
        <div className="space-y-1">
          <div>
            <b>Amount in words:</b> {amountInWords(total)}
          </div>
          <div>
            <b>Payment:</b> {job.paymentMode}
          </div>
          {job.paymentHistory?.map((p, i) => (
            <div key={i}>
              {date(p.paidAt)} · {p.mode} · {money(p.amount)}
            </div>
          ))}
        </div>
        <table className="shrink-0 border-collapse">
          <tbody>
            <tr>
              <td className={cell}>Subtotal</td>
              <td className={num}>{money(subtotal)}</td>
            </tr>
            {discount > 0 && (
              <tr>
                <td className={cell}>Discount</td>
                <td className={num}>− {money(discount)}</td>
              </tr>
            )}
            <tr className="text-sm font-bold">
              <td className={head}>Total</td>
              <td className={`${num} bg-gray-100`}>{money(total)}</td>
            </tr>
            <tr>
              <td className={cell}>Paid</td>
              <td className={num}>{money(paid)}</td>
            </tr>
            <tr className="font-semibold">
              <td className={cell}>Balance due</td>
              <td className={num}>{money(Math.max(0, total - paid))}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {gstin && (
        <table className="invoice-break-avoid mt-3 w-full border-collapse">
          <thead>
            <tr>
              {['HSN/SAC', 'Taxable value', 'CGST %', 'CGST', 'SGST %', 'SGST', 'Total tax'].map(h => (
                <th key={h} className={head}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={`${r.hsn}|${r.rate}`}>
                <td className={cell}>{r.hsn}</td>
                <td className={num}>{money(r.taxable)}</td>
                <td className={num}>{r.rate / 2}%</td>
                <td className={num}>{money(r.cgst)}</td>
                <td className={num}>{r.rate / 2}%</td>
                <td className={num}>{money(r.sgst)}</td>
                <td className={num}>{money(r.cgst + r.sgst)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="invoice-break-avoid mt-10 flex items-end justify-between gap-8">
        <div className="w-56 border-t border-black pt-1 text-center">Customer signature</div>
        <div className="text-center">
          <div className="mb-8 font-semibold">For {BUSINESS.name}</div>
          <div className="w-56 border-t border-black pt-1">Authorised signatory</div>
        </div>
      </div>
      <div className="mt-4 text-center text-gray-600">
        {gstin ? 'Prices include GST. ' : ''}E. &amp; O.E. · Thank you for choosing {BUSINESS.name}
      </div>
    </div>
  )
}
