import { useState, type FormEvent } from 'react'
import { useAccess } from '@/features/auth'
import { useBranches } from '@/features/branches'
import { useErrorToast } from '@/shared/hooks/useErrorToast'
import { useSave } from '@/shared/api/useSave'
import { Field, FormActions, FormGrid, Modal, Spinner, toast } from '@/shared/ui'
import type { Vendor } from '@/shared/types'
import { createVendor, updateVendor } from '../api'

export function VendorModal({ vendor, onClose }: { vendor?: Vendor; onClose: () => void }) {
  const { isGlobal } = useAccess()
  const { data: branches = [], error } = useBranches()
  useErrorToast(error)
  const [form, setForm] = useState({
    name: vendor?.name ?? '',
    phone: vendor?.phone ?? '',
    paymentDueDays: String(vendor?.paymentDueDays ?? 30),
    vehicleModels: vendor?.vehicleModels.join(', ') ?? '',
    branches: vendor?.branches.map(b => (typeof b === 'object' ? b._id : b)) ?? [],
  })
  const set = (changes: Partial<typeof form>) => setForm(current => ({ ...current, ...changes }))

  const save = useSave({
    mutationFn: () => {
      const input = {
        name: form.name,
        phone: form.phone,
        paymentDueDays: +form.paymentDueDays || 30,
        vehicleModels: form.vehicleModels
          .split(',')
          .map(v => v.trim())
          .filter(Boolean),
        branches: form.branches,
      }
      return vendor ? updateVendor(vendor._id, input) : createVendor(input)
    },
    invalidates: ['vendors', 'purchases'],
    success: vendor ? 'Vendor updated' : 'Vendor created',
    onSuccess: onClose,
  })

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (form.name) save.mutate()
    else toast('Vendor name required', 'error')
  }

  return (
    <Modal open onClose={onClose} title={vendor ? 'Edit Vendor' : 'New Vendor'}>
      <form onSubmit={submit}>
        <FormGrid>
          <Field label="Vendor Name" required>
            <input className="input" value={form.name} onChange={e => set({ name: e.target.value })} />
          </Field>
          <Field label="Phone">
            <input className="input" value={form.phone} onChange={e => set({ phone: e.target.value })} />
          </Field>
          <Field label="Payment Due Days">
            <input
              className="input"
              type="number"
              value={form.paymentDueDays}
              onChange={e => set({ paymentDueDays: e.target.value })}
            />
          </Field>
          <Field label="Vehicle Models">
            <input
              className="input"
              value={form.vehicleModels}
              onChange={e => set({ vehicleModels: e.target.value })}
              placeholder="Comma separated"
            />
          </Field>
          {isGlobal && (
            <Field label="Branches" span>
              <select
                multiple
                className="input h-28"
                value={form.branches}
                onChange={e => set({ branches: Array.from(e.target.selectedOptions, option => option.value) })}
              >
                {branches.map(b => (
                  <option key={b._id} value={b._id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </Field>
          )}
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
