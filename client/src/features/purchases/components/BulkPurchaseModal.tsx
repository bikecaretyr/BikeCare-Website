import { useState } from 'react'
import { useAccess } from '@/features/auth'
import { BranchSelect } from '@/features/branches'
import { useSave } from '@/shared/api/useSave'
import { Field, FormActions, FormGrid, Modal, Spinner, toast } from '@/shared/ui'
import { createBulkPurchase } from '../api'
import { BulkItems } from './BulkItems'
import { bulkItemsError, emptyBulkItem, toPurchaseItem } from './bulkItems'
import { BulkTotals } from './BulkTotals'
import { VendorSelect } from './VendorSelect'

const EMPTY = { branch: '', vendorId: '', paymentDueDate: '', miscCost: '0', notes: '' }

export function BulkPurchaseModal({ onClose }: { onClose: () => void }) {
  const { isGlobal } = useAccess()
  const [form, setForm] = useState(EMPTY)
  const [items, setItems] = useState(() => [emptyBulkItem()])
  const set = (changes: Partial<typeof EMPTY>) => setForm(current => ({ ...current, ...changes }))

  const save = useSave({
    mutationFn: () =>
      createBulkPurchase({
        branch: isGlobal ? form.branch : undefined,
        vendorId: form.vendorId,
        items: items.map(toPurchaseItem),
        miscCost: +form.miscCost || 0,
        paymentDueDate: form.paymentDueDate || undefined,
        notes: form.notes || undefined,
      }),
    invalidates: ['parts', 'purchases', 'reports'],
    success: () => `Bulk purchase of ${items.length} item(s) saved — stock updated`,
    onSuccess: onClose,
  })

  // Parts and vendors belong to a branch, so another branch starts over
  const changeBranch = (branch: string) => {
    set({ branch, vendorId: '' })
    setItems([emptyBulkItem()])
  }

  const submit = () => {
    const error =
      (isGlobal && !form.branch && 'Branch is required') ||
      (!form.vendorId && 'Select a vendor') ||
      bulkItemsError(items)
    if (error) toast(error, 'error')
    else save.mutate()
  }

  return (
    <Modal open onClose={onClose} title="Bulk Purchase — Multiple Parts from One Vendor" wide>
      {/* Not a <form>: the quick "new part" dialog opens inside and must not submit the purchase */}
      <div className="space-y-4">
        <FormGrid cols={3}>
          {isGlobal && (
            <Field label="Branch" required>
              <BranchSelect value={form.branch} onChange={changeBranch} />
            </Field>
          )}
          <Field label="Vendor" required>
            <VendorSelect
              value={form.vendorId}
              onChange={vendorId => set({ vendorId })}
              branch={form.branch || undefined}
            />
          </Field>
          <Field label="Payment Due Date">
            <input
              className="input"
              type="date"
              value={form.paymentDueDate}
              onChange={e => set({ paymentDueDate: e.target.value })}
            />
          </Field>
          <Field label="Misc / Transport Cost">
            <input
              className="input"
              type="number"
              min="0"
              value={form.miscCost}
              onChange={e => set({ miscCost: e.target.value })}
            />
          </Field>
        </FormGrid>

        <BulkItems items={items} branch={form.branch} onChange={setItems} />

        <Field label="Notes" span>
          <input
            className="input"
            value={form.notes}
            onChange={e => set({ notes: e.target.value })}
            placeholder="Optional purchase notes"
          />
        </Field>

        <BulkTotals items={items} miscCost={+form.miscCost || 0} />

        <FormActions>
          <button type="button" className="btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn-primary" onClick={submit} disabled={save.isPending}>
            {save.isPending ? <Spinner size="sm" /> : 'Save Bulk Purchase'}
          </button>
        </FormActions>
      </div>
    </Modal>
  )
}
