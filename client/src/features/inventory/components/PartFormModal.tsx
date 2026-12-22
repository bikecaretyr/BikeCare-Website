import { useState, type FormEvent } from 'react'
import { useAccess } from '@/features/auth'
import { BranchSelect } from '@/features/branches'
import { ShelfField } from '@/features/shelves'
import { useSave } from '@/shared/api/useSave'
import { Field, FormActions, FormGrid, Modal, Spinner, toast } from '@/shared/ui'
import type { Part } from '@/shared/types'
import { createPart, updatePart } from '../api'

/** Adds or edits a part. An employee's new part is sent for approval instead */
export function PartFormModal({ part, onClose }: { part?: Part; onClose: () => void }) {
  const { isGlobal, isEmployee, branchId: ownBranch } = useAccess()
  const needsBranch = isGlobal && !part
  const [form, setForm] = useState({
    partNumber: part?.partNumber ?? '',
    partName: part?.partName ?? '',
    brand: part?.brand ?? '',
    shelf: part?.shelf ?? '',
    branch: '',
    minStock: String(part?.minStock ?? 5),
    reason: '',
  })
  const partBranch = typeof part?.branch === 'object' ? part.branch._id : part?.branch
  const shelfBranch = partBranch ?? (isGlobal ? form.branch : ownBranch)
  const set = (changes: Partial<typeof form>) => setForm(current => ({ ...current, ...changes }))

  const save = useSave({
    mutationFn: () => {
      const details = {
        partNumber: form.partNumber.toUpperCase().trim(),
        partName: form.partName,
        brand: form.brand,
        // Only when changed, so that an open form does not bring back a shelf renamed meanwhile
        shelf: form.shelf === (part?.shelf ?? '') ? undefined : form.shelf,
      }
      if (isEmployee) return createPart({ ...details, reason: form.reason })
      const input = { ...details, minStock: form.minStock === '' ? 5 : +form.minStock }
      if (part) return updatePart(part._id, input)
      return createPart({ ...input, branch: needsBranch ? form.branch : undefined })
    },
    invalidates: isEmployee ? ['approvals', 'notifications'] : ['parts', 'shelves', 'reports'],
    success: data => {
      if (isEmployee) return data.message
      return part ? 'Part updated' : 'Part created — now add stock via Record Purchase'
    },
    onSuccess: onClose,
  })

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (form.partNumber && form.partName && (!needsBranch || form.branch)) save.mutate()
    else toast(isEmployee ? 'Part number and name required' : 'Part number, name and branch are required', 'error')
  }

  const title = isEmployee ? 'Request New Part' : part ? 'Edit Part' : 'Add Part'

  return (
    <Modal open onClose={onClose} title={title}>
      <form onSubmit={submit} className="space-y-3">
        {isEmployee && (
          <div className="bg-brand/5 border border-brand/20 rounded-lg px-3 py-2 text-xs text-brand-ink">
            New parts require admin approval. Pricing is set by admin when stock is purchased from a vendor.
          </div>
        )}
        <FormGrid cols={isEmployee ? 1 : 2}>
          <Field label="Part Number" required>
            <input
              className="input uppercase"
              value={form.partNumber}
              onChange={e => set({ partNumber: e.target.value.toUpperCase() })}
              placeholder="e.g. 06435-KWN-900"
            />
          </Field>
          <Field label="Part Name" required>
            <input className="input" value={form.partName} onChange={e => set({ partName: e.target.value })} />
          </Field>
          <Field label="Brand">
            <input className="input" value={form.brand} onChange={e => set({ brand: e.target.value })} />
          </Field>
          <ShelfField branchId={shelfBranch} value={form.shelf} onChange={shelf => set({ shelf })} />
          {needsBranch && (
            <Field label="Branch" required>
              <BranchSelect value={form.branch} onChange={branch => set({ branch, shelf: '' })} />
            </Field>
          )}
          {isEmployee ? (
            <Field label="Reason">
              <textarea
                className="input resize-none"
                rows={2}
                value={form.reason}
                onChange={e => set({ reason: e.target.value })}
              />
            </Field>
          ) : (
            <Field label="Min Stock">
              <input
                className="input"
                type="number"
                min="0"
                value={form.minStock}
                onChange={e => set({ minStock: e.target.value })}
              />
            </Field>
          )}
        </FormGrid>
        <FormActions>
          <button type="button" className="btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={save.isPending}>
            {save.isPending ? <Spinner size="sm" /> : isEmployee ? 'Submit Request' : 'Save'}
          </button>
        </FormActions>
      </form>
    </Modal>
  )
}
