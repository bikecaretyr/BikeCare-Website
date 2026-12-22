import { useEffect, useState } from 'react'
import { useAccess } from '@/features/auth'
import { useBranches } from '@/features/branches'
import { PartsPicker } from '@/features/inventory'
import { FormGrid, Field, FormActions, toast, Spinner } from '@/shared/ui'
import type { SpareItem } from '@/shared/types'
import { itemsTotal } from '@/shared/utils/money'
import { lookupVehicle, type JobInput } from '../api'

const BRANDS = ['Hero', 'Honda', 'Bajaj', 'TVS', 'Yamaha', 'Suzuki', 'Royal Enfield', 'KTM', 'Ather', 'Other']
const MODES = [
  'General Service',
  'Engine Repair',
  'Tyre Change',
  'Electrical Work',
  'Body Work',
  'Full Service',
  'Other',
]

interface JobFormProps {
  initialData: Partial<{
    vehicleNumber: string
    brand: string
    model: string
    customerName: string
    customerPhone: string
    kmReading: string
    serviceInDate: string
    expectedDelivery: string
    branch: string
    serviceMode: string
    mechanic: string
    complaint: string
    status: string
  }>
  onSubmit: (input: JobInput) => Promise<void>
  allowSpares?: boolean
}

export function JobForm({ initialData, onSubmit, allowSpares = true }: JobFormProps) {
  const { user, branchId } = useAccess()
  const { data: branchList = [], error: branchError } = useBranches()
  const [submitting, setSubmitting] = useState(false)
  const [autofilling, setAutofilling] = useState(false)
  const [spares, setSpares] = useState<SpareItem[]>([])

  const emptyForm = {
    vehicleNumber: '',
    brand: '',
    model: '',
    customerName: '',
    customerPhone: '',
    kmReading: '',
    serviceInDate: new Date().toISOString().split('T')[0],
    expectedDelivery: '',
    branch: '',
    serviceMode: 'General Service',
    mechanic: '',
    complaint: '',
    status: 'Received',
  }
  const [form, setForm] = useState({ ...emptyForm, ...initialData, mechanic: user?.name ?? '' })
  const setField = (f: string, v: string) => setForm(p => ({ ...p, [f]: v }))

  const defaultBranch = branchId || branchList[0]?._id || ''
  useEffect(() => {
    if (defaultBranch) setForm(f => (f.branch ? f : { ...f, branch: defaultBranch }))
  }, [defaultBranch])

  // ── Vehicle auto-fill via API ─────────────────────────────
  async function autofill(val: string) {
    if (val.length < 4) return
    setAutofilling(true)
    try {
      const d = await lookupVehicle(val)
      if (d.found && d.data) {
        setForm(f => ({
          ...f,
          customerName: f.customerName || d.data!.customerName || '',
          customerPhone: f.customerPhone || d.data!.customerPhone || '',
          brand: f.brand || d.data!.brand || '',
          model: f.model || d.data!.model || '',
        }))
        toast(`Returning customer — details filled in`, 'success')
      }
    } catch (e: unknown) {
      toast(e instanceof Error ? e.message : 'Failed', 'error')
    } finally {
      setAutofilling(false)
    }
  }

  // ── Submit ─────────────────────────────────────────────
  async function submit() {
    if (!form.vehicleNumber) {
      toast('Vehicle number required', 'error')
      return
    }
    if (!form.brand) {
      toast('Brand required', 'error')
      return
    }
    if (!form.mechanic) {
      toast('Mechanic name required', 'error')
      return
    }
    if (!form.branch) {
      toast('Branch required', 'error')
      return
    }

    setSubmitting(true)
    try {
      await onSubmit({
        ...form,
        kmReading: form.kmReading ? +form.kmReading : undefined,
        expectedDelivery: form.expectedDelivery || undefined,
        sparesUsed: spares, // ← structured array sent to backend
        labourCharge: 0,
        waterWash: 0,
        discount: 0,
        paymentMode: 'Cash',
      })
    } catch (e: unknown) {
      toast(e instanceof Error ? e.message : 'Failed', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="p-4 space-y-5">
      <FormGrid>
        {/* Vehicle */}
        <Field label="Vehicle Number" required span>
          <div className="relative">
            <input
              className="input uppercase pr-8"
              placeholder="TN59AB1234"
              value={form.vehicleNumber}
              onChange={e => setField('vehicleNumber', e.target.value.toUpperCase())}
              onBlur={e => {
                if (e.target.value.length >= 4) autofill(e.target.value.toUpperCase())
              }}
            />
            {autofilling && (
              <span className="absolute right-2 top-1/2 -translate-y-1/2">
                <Spinner size="sm" />
              </span>
            )}
          </div>
        </Field>
        <Field label="Brand" required>
          <select className="input" value={form.brand} onChange={e => setField('brand', e.target.value)}>
            <option value="">Select</option>
            {BRANDS.map(b => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </Field>
        <Field label="Model">
          <input
            className="input"
            placeholder="Splendor Plus"
            value={form.model}
            onChange={e => setField('model', e.target.value)}
          />
        </Field>
        <Field label="Customer Name">
          <input className="input" value={form.customerName} onChange={e => setField('customerName', e.target.value)} />
        </Field>
        <Field label="Customer Phone">
          <input
            className="input"
            maxLength={10}
            value={form.customerPhone}
            onChange={e => setField('customerPhone', e.target.value)}
          />
        </Field>
        <Field label="KM Reading">
          <input
            className="input"
            type="number"
            placeholder="24500"
            value={form.kmReading}
            onChange={e => setField('kmReading', e.target.value)}
          />
        </Field>
        <Field label="Branch" required>
          <select className="input" value={form.branch} onChange={e => setField('branch', e.target.value)}>
            {branchList.map(b => (
              <option key={b._id} value={b._id}>
                {b.name}
              </option>
            ))}
          </select>
          {branchError && <p className="mt-1 text-xs text-red-400">{branchError.message}</p>}
        </Field>
        <Field label="Mechanic" required>
          <input
            className="input"
            placeholder="Mechanic name"
            value={form.mechanic}
            onChange={e => setField('mechanic', e.target.value)}
          />
        </Field>
        <Field label="Service Date">
          <input
            className="input"
            type="date"
            value={form.serviceInDate}
            onChange={e => setField('serviceInDate', e.target.value)}
          />
        </Field>
        <Field label="Expected Delivery">
          <input
            className="input"
            type="date"
            value={form.expectedDelivery}
            onChange={e => setField('expectedDelivery', e.target.value)}
          />
        </Field>
        <Field label="Service Mode">
          <select className="input" value={form.serviceMode} onChange={e => setField('serviceMode', e.target.value)}>
            {MODES.map(m => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </Field>
        <Field label="Complaint" span>
          <textarea
            className="input resize-none"
            rows={2}
            placeholder="What the customer reported..."
            value={form.complaint}
            onChange={e => setField('complaint', e.target.value)}
          />
        </Field>
      </FormGrid>

      {/* ── Spares Section ─────────────────────────────────── */}
      <div className="border border-border rounded-xl overflow-hidden">
        <div className="bg-surface-2 px-4 py-3 flex items-center justify-between">
          <div>
            <span className="text-sm font-semibold text-gray-100">Parts / Spares Used</span>
            {spares.length > 0 && (
              <span className="ml-2 text-xs text-amber font-bold">
                {spares.reduce((s, i) => s + i.qty, 0)} items · ₹{itemsTotal(spares).toLocaleString()}
              </span>
            )}
          </div>
        </div>

        <div className="p-4">
          {allowSpares ? (
            <PartsPicker branchId={form.branch} lines={spares} onChange={setSpares} />
          ) : (
            <div className="rounded-xl border border-dashed border-gray-500 bg-gray-950/30 p-4 text-sm text-gray-300">
              Parts cannot be selected during initial job creation. Add them later once the job is moved to{' '}
              <strong>In Progress</strong>.
            </div>
          )}
        </div>
      </div>

      <FormActions>
        <button
          className="btn-outline"
          onClick={() => {
            setForm({ ...emptyForm, ...initialData })
            setSpares([])
          }}
        >
          Clear
        </button>
        <button className="btn-primary" onClick={submit} disabled={submitting}>
          {submitting ? <Spinner size="sm" /> : '💾 Create Job Card'}
        </button>
      </FormActions>
    </div>
  )
}
