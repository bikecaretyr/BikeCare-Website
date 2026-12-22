import type { FormEvent } from 'react'
import { BranchSelect } from '@/features/branches'
import { PartsPicker } from '@/features/inventory'
import type { Sale } from '@/shared/types'
import { Field, FormActions, Spinner } from '@/shared/ui'
import { SaleCustomerFields } from './SaleCustomerFields'
import { SalePaymentFields } from './SalePaymentFields'
import { useSaleForm } from './useSaleForm'

export function SaleForm({ onClose, onSaved }: { onClose: () => void; onSaved: (sale: Sale) => void }) {
  const form = useSaleForm(onSaved)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    form.save()
  }

  return (
    // noValidate: the parts picker has number boxes of its own; the server checks the sale and says what is wrong
    <form className="space-y-4" onSubmit={submit} noValidate>
      {form.isGlobal && (
        <Field label="Branch" required>
          <BranchSelect value={form.branchId ?? ''} onChange={form.chooseBranch} />
        </Field>
      )}
      <PartsPicker
        key={form.branchId}
        branchId={form.branchId}
        lines={form.lines}
        onChange={form.setLines}
        canEditPrice={form.canManage}
      />
      <SaleCustomerFields form={form} />
      <SalePaymentFields form={form} />
      <FormActions>
        <button className="btn-outline" type="button" onClick={onClose}>
          Cancel
        </button>
        <button className="btn-primary" type="submit" disabled={form.saving || !form.branchId || !form.lines.length}>
          {form.saving ? <Spinner size="sm" /> : 'Save Sale'}
        </button>
      </FormActions>
    </form>
  )
}
