import { useEffect, useState } from 'react'
import { createPortal, flushSync } from 'react-dom'
import type { JobCard, SpareItem, ExtraItem } from '../types'
import { jobs as jobsApi } from '../api/client'
import { InvoiceDocument } from './InvoiceDocument'
import { Spinner } from './ui'

// The parts of a job that can be edited from the bill
export type InvoiceSaveData = Pick<JobCard, 'labourCharge' | 'waterWash' | 'discount' | 'paymentMode'> & {
  workDone: string
  sparesUsed: SpareItem[]
  extraItems: ExtraItem[]
}

interface JobInvoiceProps {
  job: JobCard
  onClose: () => void
  onSave?: (data: InvoiceSaveData) => Promise<void>
}

const draftOf = (job: JobCard): InvoiceSaveData => ({
  labourCharge: job.labourCharge,
  waterWash: job.waterWash,
  discount: job.discount,
  paymentMode: job.paymentMode,
  workDone: job.workDone ?? '',
  sparesUsed: job.sparesUsed ?? [],
  extraItems: job.extraItems ?? [],
})

const amount = (value: string) => Math.max(0, parseFloat(value) || 0)
const message = (err: unknown) => (err instanceof Error ? err.message : 'Something went wrong')

export function JobInvoice({ job, onClose, onSave }: JobInvoiceProps) {
  const [saved, setSaved] = useState<JobCard | null>(null)
  const [draft, setDraft] = useState<InvoiceSaveData>(() => draftOf(job))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const show = (fresh: JobCard) => { setSaved(fresh); setDraft(draftOf(fresh)) }

  // The list view's job lacks the branch details printed on the bill
  useEffect(() => {
    jobsApi.get(job._id).then(d => show(d.job)).catch(err => setError(message(err)))
  }, [job._id])

  const dirty = !!saved && JSON.stringify(draft) !== JSON.stringify(draftOf(saved))
  const set = (changes: Partial<InvoiceSaveData>) => setDraft(d => ({ ...d, ...changes }))
  const setSpare = (i: number, changes: Partial<SpareItem>) =>
    set({ sparesUsed: draft.sparesUsed.map((s, n) => (n === i ? { ...s, ...changes } : s)) })
  const setExtra = (i: number, changes: Partial<ExtraItem>) =>
    set({ extraItems: draft.extraItems.map((x, n) => (n === i ? { ...x, ...changes } : x)) })

  const run = async (action: () => Promise<void>) => {
    setBusy(true)
    setError('')
    try { await action() } catch (err) { setError(message(err)) } finally { setBusy(false) }
  }

  const save = () => run(async () => {
    await onSave!({ ...draft, extraItems: draft.extraItems.filter(x => x.description.trim()) })
    show((await jobsApi.get(job._id)).job)
  })

  // Issues the invoice number (where due) before printing
  const print = () => run(async () => {
    const { job: issued } = await jobsApi.issueInvoice(job._id)
    flushSync(() => show(issued))
    window.print()
  })

  const input = 'input py-1.5 text-xs'
  const small = 'btn-outline px-2 py-1 text-xs'

  return createPortal(
    <div id="bms-invoice-wrapper" className="fixed inset-0 z-50 overflow-y-auto bg-black/70 p-4">
      <style>{`
        @media print {
          @page { size: A4 portrait; margin: 10mm; }
          html, body { height: auto !important; background: #fff !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          body > *:not(#bms-invoice-wrapper), #bms-invoice-wrapper .no-print { display: none !important; }
          #bms-invoice-wrapper { position: static !important; overflow: visible !important; background: #fff !important; padding: 0 !important; }
          #bms-invoice { max-width: 100% !important; padding: 0 !important; }
          #bms-invoice thead { display: table-header-group; }
          #bms-invoice tr, #bms-invoice .invoice-break-avoid { break-inside: avoid; }
        }
      `}</style>

      <div className="no-print card mx-auto mb-4 w-full max-w-[190mm] space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-end gap-2">
          <div className="card-title mr-auto">Bill — {job.jobNo}</div>
          <button className="btn-outline" type="button" onClick={onClose}>Close</button>
          {onSave && <button className="btn-primary" type="button" onClick={save} disabled={busy || !dirty}>💾 Save</button>}
          <button className="btn-primary" type="button" onClick={print} disabled={busy || !saved || dirty}>Print</button>
        </div>
        {error && <div className="text-sm text-red-400">{error}</div>}
        {dirty && <div className="text-xs text-amber">Save your changes before printing.</div>}

        {saved && onSave && (
          <>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {([['labourCharge', 'Labour ₹'], ['waterWash', 'Water wash ₹'], ['discount', 'Discount ₹']] as const).map(([field, label]) => (
                <label key={field} className="form-label">{label}
                  <input className={input} type="number" min="0" value={draft[field]} onChange={e => set({ [field]: amount(e.target.value) })} />
                </label>
              ))}
              <label className="form-label">Payment mode
                <select className={input} value={draft.paymentMode} onChange={e => set({ paymentMode: e.target.value as JobCard['paymentMode'] })}>
                  {['Cash', 'UPI', 'Card', 'Credit'].map(mode => <option key={mode}>{mode}</option>)}
                </select>
              </label>
            </div>
            <label className="form-label">Work done
              <textarea className={input} rows={2} value={draft.workDone} onChange={e => set({ workDone: e.target.value })} />
            </label>

            {draft.sparesUsed.length > 0 && <div className="form-label">Parts from inventory (qty, price)</div>}
            {draft.sparesUsed.map((s, i) => (
              <div key={`${s.partId}|${s.vendorBatchId}`} className="grid grid-cols-[1fr_5rem_6rem_auto] items-center gap-2">
                <div className="truncate text-xs text-gray-300">{s.partName} {s.partNumber}</div>
                <input className={input} type="number" min="1" aria-label="Quantity" value={s.qty} onChange={e => setSpare(i, { qty: amount(e.target.value) })} />
                <input className={input} type="number" min="0" aria-label="Price" value={s.sellingPrice} onChange={e => setSpare(i, { sellingPrice: amount(e.target.value) })} />
                <button className={small} type="button" aria-label="Remove part" onClick={() => set({ sparesUsed: draft.sparesUsed.filter((_, n) => n !== i) })}>✕</button>
              </div>
            ))}

            {draft.extraItems.length > 0 && <div className="form-label">Other items (type, description, qty, rate)</div>}
            {draft.extraItems.map((x, i) => (
              <div key={i} className="grid grid-cols-[6rem_1fr_4rem_6rem_auto] items-center gap-2">
                <select className={input} aria-label="Type" value={x.kind} onChange={e => setExtra(i, { kind: e.target.value as ExtraItem['kind'] })}>
                  <option value="part">Part</option>
                  <option value="labour">Labour</option>
                </select>
                <input className={input} aria-label="Description" placeholder="Description" value={x.description} onChange={e => setExtra(i, { description: e.target.value })} />
                <input className={input} type="number" min="0" aria-label="Quantity" value={x.qty} onChange={e => setExtra(i, { qty: amount(e.target.value) })} />
                <input className={input} type="number" min="0" aria-label="Rate" value={x.rate} onChange={e => setExtra(i, { rate: amount(e.target.value) })} />
                <button className={small} type="button" aria-label="Remove item" onClick={() => set({ extraItems: draft.extraItems.filter((_, n) => n !== i) })}>✕</button>
              </div>
            ))}
            <button className={small} type="button" onClick={() => set({ extraItems: [...draft.extraItems, { kind: 'part', description: '', qty: 1, rate: 0 }] })}>
              + Add item not in inventory
            </button>
          </>
        )}
      </div>

      {saved
        ? <InvoiceDocument job={{ ...saved, ...draft }} />
        : !error && <div className="flex justify-center py-12"><Spinner size="lg" /></div>}
    </div>,
    document.body
  )
}
