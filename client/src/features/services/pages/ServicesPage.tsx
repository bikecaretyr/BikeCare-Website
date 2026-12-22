import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { QueryState, Spinner, Table, Tr, Td, Modal, FormGrid, Field, FormActions, toast, Confirm } from '@/shared/ui'
import type { Service } from '@/shared/types'
import { activateService, createService, deactivateService, removeService, updateService } from '../api'
import { useServices } from '../queries'

interface ConfirmState {
  title: string
  message: string
  onConfirm: () => Promise<void>
}

export function ServicesPage() {
  const { data: list = [], isLoading, error, refetch } = useServices(false)
  const queryClient = useQueryClient()
  const [modal, setModal] = useState<Service | 'new' | null>(null)
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null)
  const [saving, setSaving] = useState(false)

  const CATS = ['General', 'Repair', 'Electrical', 'Body', 'Tyres', 'Full Service', 'Other']
  const emptyForm = {
    name: '',
    description: '',
    price: '',
    priceType: 'fixed',
    category: 'General',
    durationMinutes: '60',
  }
  const [form, setForm] = useState(emptyForm)
  const set = (f: string, v: string) => setForm(p => ({ ...p, [f]: v }))

  const load = () => queryClient.invalidateQueries({ queryKey: ['services'] })

  async function run(action: () => Promise<unknown>, done: string, type: 'success' | 'warn' = 'success') {
    try {
      await action()
      toast(done, type)
      load()
    } catch (e: unknown) {
      toast(e instanceof Error ? e.message : 'Failed', 'error')
    }
  }

  function openEdit(s: Service) {
    setForm({
      name: s.name,
      description: s.description || '',
      price: String(s.price),
      priceType: s.priceType || 'fixed',
      category: s.category || 'General',
      durationMinutes: String(s.durationMinutes || 60),
    })
    setModal(s)
  }

  async function save() {
    if (!form.name) {
      toast('Name is required', 'error')
      return
    }
    setSaving(true)
    try {
      const body = {
        name: form.name,
        description: form.description,
        price: +form.price,
        priceType: form.priceType as Service['priceType'],
        category: form.category,
        durationMinutes: +form.durationMinutes || 60,
      }
      if (modal && modal !== 'new') {
        await updateService(modal._id, body)
        toast('Updated', 'success')
      } else {
        await createService(body)
        toast('Added', 'success')
      }
      setModal(null)
      load()
    } catch (e: unknown) {
      toast(e instanceof Error ? e.message : 'Failed', 'error')
    } finally {
      setSaving(false)
    }
  }

  function confirmDelete(s: Service) {
    setConfirmState({
      title: 'Delete service?',
      message: `Permanently delete "${s.name}"? This cannot be undone.`,
      onConfirm: () => run(() => removeService(s._id), 'Service deleted'),
    })
  }

  return (
    <div className="space-y-4 max-w-5xl">
      <div className="flex items-center justify-between">
        <h1 className="page-title mb-0">⚙️ Service Catalog</h1>
        <button
          className="btn-primary"
          onClick={() => {
            setForm(emptyForm)
            setModal('new')
          }}
        >
          + Add Service
        </button>
      </div>
      <div className="card">
        <QueryState isLoading={isLoading} error={error} onRetry={refetch}>
          <Table headers={['Name', 'Category', 'Price', 'Duration', 'Status', 'Actions']} empty={list.length === 0}>
            {list.map(s => (
              <Tr key={s._id}>
                <Td>
                  <div className="font-semibold text-sm">{s.name}</div>
                  <div className="text-xs text-gray-500">
                    {s.description?.slice(0, 50)}
                    {(s.description?.length || 0) > 50 ? '...' : ''}
                  </div>
                </Td>
                <Td>
                  <span className="badge bg-blue-500/10 text-blue-400">{s.category}</span>
                </Td>
                <Td>
                  <span className="font-heading font-bold text-amber">₹{s.price?.toLocaleString()}</span>
                </Td>
                <Td className="text-sm text-gray-400">{s.durationMinutes} min</Td>
                <Td>
                  <span className="badge bg-green-500/10 text-green-400">{s.isActive ? 'Active' : 'Inactive'}</span>
                </Td>
                <Td>
                  <div className="flex gap-1.5">
                    <button className="btn-outline px-2 py-1 text-xs" onClick={() => openEdit(s)}>
                      Edit
                    </button>
                    {s.isActive ? (
                      <button
                        className="btn-danger px-2 py-1 text-xs"
                        onClick={() => run(() => deactivateService(s._id), 'Service deactivated', 'warn')}
                      >
                        Deactivate
                      </button>
                    ) : (
                      <>
                        <button
                          className="btn-success px-2 py-1 text-xs"
                          onClick={() => run(() => activateService(s._id), 'Service activated')}
                        >
                          Activate
                        </button>
                        <button className="btn-danger px-2 py-1 text-xs" onClick={() => confirmDelete(s)}>
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </Td>
              </Tr>
            ))}
          </Table>
        </QueryState>
      </div>

      <Modal open={!!modal} onClose={() => setModal(null)} title={modal === 'new' ? 'Add Service' : 'Edit Service'}>
        <FormGrid>
          <Field label="Service Name" required>
            <input className="input" value={form.name} onChange={e => set('name', e.target.value)} />
          </Field>
          <Field label="Category">
            <select className="input" value={form.category} onChange={e => set('category', e.target.value)}>
              {CATS.map(c => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="Description" span>
            <textarea
              className="input resize-none"
              rows={2}
              value={form.description}
              onChange={e => set('description', e.target.value)}
            />
          </Field>
          <Field label="Price (₹)">
            <input className="input" type="number" value={form.price} onChange={e => set('price', e.target.value)} />
          </Field>
          <Field label="Price Type">
            <select className="input" value={form.priceType} onChange={e => set('priceType', e.target.value)}>
              <option value="fixed">Fixed</option>
              <option value="starting_from">Starting From</option>
              <option value="on_request">On Request</option>
            </select>
          </Field>
          <Field label="Duration (mins)">
            <input
              className="input"
              type="number"
              value={form.durationMinutes}
              onChange={e => set('durationMinutes', e.target.value)}
            />
          </Field>
        </FormGrid>
        <FormActions>
          <button className="btn-outline" onClick={() => setModal(null)}>
            Cancel
          </button>
          <button className="btn-primary" onClick={save} disabled={saving}>
            {saving ? <Spinner size="sm" /> : '💾 Save'}
          </button>
        </FormActions>
      </Modal>

      <Confirm
        open={!!confirmState}
        onClose={() => setConfirmState(null)}
        onConfirm={async () => {
          await confirmState?.onConfirm()
          setConfirmState(null)
        }}
        title={confirmState?.title || ''}
        message={confirmState?.message || ''}
        danger
      />
    </div>
  )
}
