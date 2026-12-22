import { useState, type InputHTMLAttributes } from 'react'
import { useSave } from '@/shared/api/useSave'
import { Field, FormGrid } from '@/shared/ui'
import type { Branch } from '@/shared/types'
import { updateBranchGst } from '../api'

export function GstSettings({ branch, onSaved }: { branch: Branch; onSaved?: () => void }) {
  const [form, setForm] = useState({
    number: branch.gst?.number ?? '',
    partsHsn: branch.gst?.partsHsn ?? '8714',
    partsRate: String(branch.gst?.partsRate ?? 18),
    labourSac: branch.gst?.labourSac ?? '998714',
    labourRate: String(branch.gst?.labourRate ?? 18),
  })
  const save = useSave({
    mutationFn: () =>
      updateBranchGst(branch._id, { ...form, partsRate: Number(form.partsRate), labourRate: Number(form.labourRate) }),
    invalidates: ['branches'],
    success: 'GST details saved',
    onSuccess: () => onSaved?.(),
  })

  const input = (field: keyof typeof form, props: InputHTMLAttributes<HTMLInputElement> = {}) => (
    <input
      className="input"
      value={form[field]}
      onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))}
      {...props}
    />
  )

  return (
    <div className="space-y-3">
      <Field label="GST number (GSTIN)">
        {input('number', {
          maxLength: 15,
          placeholder: '33ABCDE1234F1Z5',
          onChange: e => setForm(f => ({ ...f, number: e.target.value.toUpperCase() })),
        })}
      </Field>
      <FormGrid>
        <Field label="Parts HSN code">{input('partsHsn')}</Field>
        <Field label="Parts GST %">{input('partsRate', { type: 'number', min: 0, max: 40 })}</Field>
        <Field label="Labour SAC code">{input('labourSac')}</Field>
        <Field label="Labour GST %">{input('labourRate', { type: 'number', min: 0, max: 40 })}</Field>
      </FormGrid>
      <p className="text-xs text-gray-500">
        Prices are treated as including GST. Leave the number empty to print bills without tax. Confirm codes and rates
        with your accountant.
      </p>
      <button className="btn-primary w-full" type="button" onClick={() => save.mutate()} disabled={save.isPending}>
        {save.isPending ? 'Saving...' : 'Save GST details'}
      </button>
    </div>
  )
}
