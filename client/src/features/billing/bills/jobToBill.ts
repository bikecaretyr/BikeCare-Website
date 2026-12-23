import type { Branch, JobCard } from '@/shared/types'
import type { BillLine } from '@/shared/utils/gst'
import { amountDue, jobTotal } from '@/shared/utils/money'
import { paymentRemarks, supplyReferences } from './format'
import type { Bill } from './types'

// A job gets a tax invoice once it has been issued, or can be (Ready/Delivered with a GSTIN);
// before that it is an estimate.
const isBillable = (job: JobCard) => job.status === 'Ready' || job.status === 'Delivered'

/** Whether printing could still go either way: a tax invoice is due, and none has been issued */
export const canChooseBillType = (job: JobCard) =>
  !job.invoice?.number && isBillable(job) && typeof job.branch === 'object' && !!job.branch.gst?.number

function heading(job: JobCard, gstin?: string) {
  const issued = job.invoice?.number
  const billable = isBillable(job)
  const number = issued ?? (billable && gstin ? 'Assigned on print' : job.jobNo)

  if (job.status === 'Cancelled') return { title: issued ? 'Tax Invoice — Cancelled' : 'Cancelled', number }
  if (issued) return { title: 'Tax Invoice', number }
  if (!billable) return { title: 'Estimate', number }
  return { title: gstin ? 'Tax Invoice (Draft)' : 'Invoice', number }
}

function jobLines(job: JobCard, gstin?: string): BillLine[] {
  const tax = job.invoice?.number ? job.invoice : (job.branch as Branch | undefined)?.gst
  const partsRate = gstin ? (tax?.partsRate ?? 0) : 0
  const labourRate = gstin ? (tax?.labourRate ?? 0) : 0
  const part = (description: string, qty: number, price: number): BillLine => ({
    description,
    qty,
    price,
    hsn: tax?.partsHsn ?? '',
    rate: partsRate,
  })
  const labour = (description: string, qty: number, price: number): BillLine => ({
    description,
    qty,
    price,
    hsn: tax?.labourSac ?? '',
    rate: labourRate,
  })

  return [
    ...(job.sparesUsed ?? []).map(s =>
      part([s.partName, s.partNumber && `(${s.partNumber})`].filter(Boolean).join(' '), s.qty, s.sellingPrice)
    ),
    ...(job.extraItems ?? []).map(x => (x.kind === 'part' ? part : labour)(x.description, x.qty, x.rate)),
    ...(job.labourCharge > 0 ? [labour('Labour charge', 1, job.labourCharge)] : []),
    ...(job.waterWash > 0 ? [labour('Water wash', 1, job.waterWash)] : []),
  ]
}

const vehicleOf = (job: JobCard): Bill['vehicle'] => ({
  name: `${job.vehicleNumber} · ${job.brand} ${job.model ?? ''}`,
  details: [
    `${job.kmReading != null ? `${job.kmReading.toLocaleString('en-IN')} km · ` : ''}${job.serviceMode}`,
    `Mechanic: ${job.mechanic}${job.engineOil ? ` · Engine oil: ${job.engineOil}` : ''}`,
  ],
})

/** `plain` leaves GST off a job that has no invoice number yet; prices include it, so the total is the same */
export function jobToBill(source: JobCard, plain = false): Bill {
  const unregistered = plain && !source.invoice?.number && typeof source.branch === 'object'
  const job = unregistered ? { ...source, branch: { ...(source.branch as Branch), gst: undefined } } : source
  const branch = typeof job.branch === 'object' ? job.branch : undefined
  const issued = job.invoice?.number ? job.invoice : undefined
  const gstin = issued?.gstin ?? branch?.gst?.number
  const paid = job.paidAmount || 0
  // The job as shown, which may hold edits not saved yet
  const balance = amountDue(jobTotal(job), paid)

  return {
    ...heading(job, gstin),
    date: issued?.issuedAt ?? job.actualDelivery ?? job.serviceInDate,
    references: [{ label: 'Job card', value: job.jobNo }, ...supplyReferences(branch, gstin)],
    branch,
    gstin,
    billTo: { name: job.customerName || 'Walk-in customer', phone: job.customerPhone },
    vehicle: vehicleOf(job),
    work: { complaint: job.complaint, workDone: job.workDone },
    lines: jobLines(job, gstin),
    discount: { label: 'Discount', amount: job.discount },
    totalLabel: 'Total',
    summary: [
      { label: 'Paid', amount: paid },
      { label: 'Balance due', amount: balance },
    ],
    remarks: paymentRemarks(job.paymentHistory, balance),
  }
}
