import { useState } from 'react'
import { useAccess } from '@/features/auth'
import { ShelfField } from '@/features/shelves'
import { useSave } from '@/shared/api/useSave'
import { Field, FormActions, FormGrid, Modal, Spinner, toast } from '@/shared/ui'
import type { Part } from '@/shared/types'
import { createPurchasablePart } from '../api'

interface NewPartModalProps {
  branch?: string
  onCreated: (part: Part) => void
  onClose: () => void
}

export function NewPartModal({ branch, onCreated, onClose }: NewPartModalProps) {
  const { branchId: ownBranch } = useAccess()
  const [form, setForm] = useState({ partNumber: '', partName: '', brand: '', shelf: '' })
  const set = (changes: Partial<typeof form>) => setForm(current => ({ ...current, ...changes }))

  const save = useSave({
    mutationFn: () => createPurchasablePart({ ...form, partNumber: form.partNumber.toUpperCase().trim(), branch }),
    invalidates: ['parts', 'shelves'],
    onSuccess: ({ part, message }) => {
      if (part) {
        onCreated(part)
        toast(`Part ${part.partNumber} created and selected`, 'success')
      } else toast(message || 'Part request submitted for approval', 'warn')
      onClose()
    },
  })

  const submit = () => {
    if (!form.partNumber || !form.partName) toast('Part number and name are required', 'error')
    else save.mutate()
  }

  return (
    <Modal open onClose={onClose} title="Quick Add Part">
      <p className="text-xs text-gray-400 mb-3">
        Create a new part to add to this bulk purchase. It will be auto-selected in the item row.
      </p>
      <FormGrid>
        <Field label="Part Number" required>
          <input
            className="input uppercase"
            value={form.partNumber}
            onChange={e => set({ partNumber: e.target.value.toUpperCase() })}
            placeholder="e.g. BRK-PAD-001"
          />
        </Field>
        <Field label="Part Name" required>
          <input
            className="input"
            value={form.partName}
            onChange={e => set({ partName: e.target.value })}
            placeholder="e.g. Front Brake Pad"
          />
        </Field>
        <Field label="Brand">
          <input
            className="input"
            value={form.brand}
            onChange={e => set({ brand: e.target.value })}
            placeholder="Optional"
          />
        </Field>
        <ShelfField branchId={branch ?? ownBranch} value={form.shelf} onChange={shelf => set({ shelf })} />
      </FormGrid>
      <FormActions>
        <button type="button" className="btn-outline" onClick={onClose}>
          Cancel
        </button>
        <button type="button" className="btn-primary" onClick={submit} disabled={save.isPending}>
          {save.isPending ? <Spinner size="sm" /> : 'Create & Select'}
        </button>
      </FormActions>
    </Modal>
  )
}
