import { useVendors } from '@/features/vendors'
import { useSave } from '@/shared/api/useSave'
import { useForm } from '@/shared/hooks/useForm'
import { Field, FormActions, FormGrid, Modal, Spinner, toast } from '@/shared/ui'
import type { Part } from '@/shared/types'
import { recordStock } from '../api'

export function RecordPurchaseModal({ part, onClose }: { part: Part; onClose: () => void }) {
  const { data: vendors = [], error } = useVendors()
  const { form, set } = useForm({ vendorId: '', qty: '1', purchasePrice: '', sellingPrice: '', notes: '' })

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

  const submit = () => {
    if (!form.vendorId || !form.qty || !form.sellingPrice) toast('Vendor, quantity and selling price required', 'error')
    else save.mutate()
  }

  return (
    <Modal open onClose={onClose} title={`Record Purchase — ${part.partNumber} ${part.partName}`}>
      <FormGrid>
        <Field label="Vendor" required>
          <select className="input" value={form.vendorId} onChange={e => set('vendorId', e.target.value)}>
            <option value="">Select vendor</option>
            {vendors.map(v => (
              <option key={v._id} value={v._id}>
                {v.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Quantity" required>
          <input className="input" type="number" min="1" value={form.qty} onChange={e => set('qty', e.target.value)} />
        </Field>
        <Field label="Purchase Price">
          <input
            className="input"
            type="number"
            min="0"
            value={form.purchasePrice}
            onChange={e => set('purchasePrice', e.target.value)}
          />
        </Field>
        <Field label="Selling Price" required>
          <input
            className="input"
            type="number"
            min="0"
            value={form.sellingPrice}
            onChange={e => set('sellingPrice', e.target.value)}
          />
        </Field>
        <Field label="Notes" span>
          <input className="input" value={form.notes} onChange={e => set('notes', e.target.value)} />
        </Field>
      </FormGrid>
      {error && <p className="mt-2 text-xs text-red-400">{error.message}</p>}
      <FormActions>
        <button className="btn-outline" onClick={onClose}>
          Cancel
        </button>
        <button className="btn-primary" onClick={submit} disabled={save.isPending}>
          {save.isPending ? <Spinner size="sm" /> : 'Save'}
        </button>
      </FormActions>
    </Modal>
  )
}
