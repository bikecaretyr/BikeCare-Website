import { useState, type FormEvent } from 'react'
import { useSave } from '@/shared/api/useSave'
import { Field, FormActions, FormGrid, Modal, Spinner, toast } from '@/shared/ui'
import type { Branch } from '@/shared/types'
import { createBranch, updateBranch } from '../api'
import { branchForm, branchInput, type BranchForm } from './branchForm'
import { TimeInput } from './TimeInput'

/** Adds a branch, or edits `branch` when given */
export function BranchModal({ branch, onClose }: { branch?: Branch; onClose: () => void }) {
  const [form, setForm] = useState(() => branchForm(branch))
  const set = (field: keyof BranchForm) => (value: string) => setForm(f => ({ ...f, [field]: value }))
  const save = useSave({
    mutationFn: () => (branch ? updateBranch(branch._id, branchInput(form)) : createBranch(branchInput(form))),
    invalidates: ['branches'],
    success: branch ? 'Updated' : 'Branch created',
    onSuccess: onClose,
  })

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (form.name) save.mutate()
    else toast('Branch name required', 'error')
  }

  const text = (field: keyof BranchForm) => ({
    className: 'input',
    value: form[field],
    onChange: (e: { target: { value: string } }) => set(field)(e.target.value),
  })

  return (
    <Modal open onClose={onClose} title={branch ? 'Edit Branch' : 'Add Branch'}>
      <form onSubmit={submit} noValidate>
        <FormGrid>
          <Field label="Branch Name" required>
            <input {...text('name')} />
          </Field>
          <Field label="Code">
            <input {...text('code')} onChange={e => set('code')(e.target.value.toUpperCase())} />
          </Field>
          <Field label="Street" span>
            <input {...text('street')} />
          </Field>
          <Field label="City">
            <input {...text('city')} />
          </Field>
          <Field label="Pincode">
            <input {...text('pincode')} maxLength={6} />
          </Field>
          <Field label="Phone Type">
            <select {...text('phoneType')}>
              <option value="mobile">Mobile</option>
              <option value="landline">Landline</option>
            </select>
          </Field>
          <Field label="Phone">
            <input
              {...text('phone')}
              type="tel"
              placeholder={form.phoneType === 'landline' ? '0431-2456789' : '9876543210'}
              maxLength={15}
              onChange={e => set('phone')(e.target.value.replace(/[^\d+\-\s]/g, ''))}
            />
          </Field>
          <Field label="WhatsApp">
            <input {...text('whatsapp')} maxLength={10} />
          </Field>
          <TimeInput label="Opens" value={form.open} onChange={set('open')} />
          <TimeInput label="Closes" value={form.close} onChange={set('close')} />
          <Field label="Google Maps URL" span>
            <input {...text('mapsUrl')} type="url" />
          </Field>
        </FormGrid>
        <FormActions>
          <button type="button" className="btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={save.isPending}>
            {save.isPending ? <Spinner size="sm" /> : '💾 Save'}
          </button>
        </FormActions>
      </form>
    </Modal>
  )
}
