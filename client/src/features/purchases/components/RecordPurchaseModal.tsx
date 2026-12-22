import { useState, type FormEvent } from 'react'
import { useSave } from '@/shared/api/useSave'
import { Field, FormActions, FormGrid, Modal, Spinner, toast } from '@/shared/ui'
import type { Part } from '@/shared/types'
import { recordStock } from '../api'
import { VendorSelect } from './VendorSelect'

export function RecordPurchaseModal({ part, onClose }: { part: Part; onClose: () => void }) {
  const [form, setForm] = useState({ vendorId: '', qty: '1', purchasePrice: '', sellingPrice: '', notes: '' })
  const set = (changes: Partial<typeof form>) => setForm(current => ({ ...current, ...changes }))

  const save = useSave({
    mutationFn: () =>
      recordStock(part._id, {
        vendorId: form.vendorId,
        qty: +form.qty,
        purchasePrice: +form.purchasePrice || 0,
        sellingPrice: +form.sellingPrice,
        notes: form.notes,
      }),
    invalidates: ['parts', 'purchases', 'reports'],
    success: `Stock added to ${part.partNumber} — ${part.partName}`,
    onSuccess: onClose,
  })

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!form.vendorId || !form.qty || !form.sellingPrice) toast('Vendor, quantity and selling price required', 'error')
    else save.mutate()
  }

  const number = (field: 'qty' | 'purchasePrice' | 'sellingPrice', min = 0) => (
    <input
      className="input"
      type="number"
      min={min}
      step={field === 'qty' ? 1 : 'any'}
      value={form[field]}
      onChange={e => set({ [field]: e.target.value })}
    />
  )

  return (
    <Modal open onClose={onClose} title={`Record Purchase — ${part.partNumber} ${part.partName}`}>
      <form onSubmit={submit}>
        <FormGrid>
          <Field label="Vendor" required>
            <VendorSelect
              value={form.vendorId}
              onChange={vendorId => set({ vendorId })}
              branch={typeof part.branch === 'object' ? part.branch._id : part.branch}
            />
          </Field>
          <Field label="Quantity" required>
            {number('qty', 1)}
          </Field>
          <Field label="Purchase Price">{number('purchasePrice')}</Field>
          <Field label="Selling Price" required>
            {number('sellingPrice')}
          </Field>
          <Field label="Notes" span>
            <input className="input" value={form.notes} onChange={e => set({ notes: e.target.value })} />
          </Field>
        </FormGrid>
        <FormActions>
          <button type="button" className="btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={save.isPending}>
            {save.isPending ? <Spinner size="sm" /> : 'Save'}
          </button>
        </FormActions>
      </form>
    </Modal>
  )
}
