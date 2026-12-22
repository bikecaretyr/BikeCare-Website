import { useState, type FormEvent } from 'react'
import { useSave } from '@/shared/api/useSave'
import { Field, FormActions, FormGrid, Modal, Spinner, toast } from '@/shared/ui'
import type { Service } from '@/shared/types'
import { createService, updateService, type ServiceInput } from '../api'
import { CATEGORIES, PRICE_TYPES } from './serviceOptions'

const formOf = (service?: Service) => ({
  name: service?.name ?? '',
  description: service?.description ?? '',
  price: service ? String(service.price) : '',
  priceType: service?.priceType || 'fixed',
  category: service?.category || 'General',
  durationMinutes: String(service?.durationMinutes || 60),
})

type ServiceForm = ReturnType<typeof formOf>

const inputOf = (form: ServiceForm): ServiceInput => ({
  ...form,
  price: Number(form.price),
  durationMinutes: Number(form.durationMinutes) || 60,
})

/** Adds a service, or edits `service` when given */
export function ServiceModal({ service, onClose }: { service?: Service; onClose: () => void }) {
  const [form, setForm] = useState(() => formOf(service))
  const set = (field: keyof ServiceForm) => (e: { target: { value: string } }) => {
    const { value } = e.target
    setForm(f => ({ ...f, [field]: value }))
  }
  const save = useSave({
    mutationFn: () => (service ? updateService(service._id, inputOf(form)) : createService(inputOf(form))),
    invalidates: ['services'],
    success: service ? 'Updated' : 'Added',
    onSuccess: onClose,
  })

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (form.name) save.mutate()
    else toast('Name is required', 'error')
  }

  return (
    <Modal open onClose={onClose} title={service ? 'Edit Service' : 'Add Service'}>
      <form onSubmit={submit} noValidate>
        <FormGrid>
          <Field label="Service Name" required>
            <input className="input" value={form.name} onChange={set('name')} />
          </Field>
          <Field label="Category">
            <select className="input" value={form.category} onChange={set('category')}>
              {CATEGORIES.map(category => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </Field>
          <Field label="Description" span>
            <textarea className="input resize-none" rows={2} value={form.description} onChange={set('description')} />
          </Field>
          <Field label="Price (₹)">
            <input className="input" type="number" min={0} value={form.price} onChange={set('price')} />
          </Field>
          <Field label="Price Type">
            <select className="input" value={form.priceType} onChange={set('priceType')}>
              {PRICE_TYPES.map(type => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Duration (mins)">
            <input className="input" type="number" value={form.durationMinutes} onChange={set('durationMinutes')} />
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
