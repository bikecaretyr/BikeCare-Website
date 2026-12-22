import { PAYMENT_MODES } from '@/shared/constants'
import type { PaymentMode } from '@/shared/types'
import { Field, FormGrid } from '@/shared/ui'
import { fmtRupees } from '@/shared/utils/format'
import type { SaleFormState } from './useSaleForm'

export function SalePaymentFields({ form }: { form: SaleFormState }) {
  return (
    <>
      <FormGrid>
        {form.canManage && (
          <Field label="Discount ₹" span>
            <input
              className="input"
              type="number"
              min="0"
              step="0.01"
              value={form.discount}
              onChange={e => form.setDiscount(e.target.value)}
            />
          </Field>
        )}
        <Field label="Amount received">
          <input
            className="input"
            type="number"
            min="0"
            step="0.01"
            value={form.amount}
            onChange={e => form.setAmount(e.target.value)}
          />
        </Field>
        <Field label="Payment Mode">
          <select className="input" value={form.mode} onChange={e => form.setMode(e.target.value as PaymentMode)}>
            {PAYMENT_MODES.map(mode => (
              <option key={mode}>{mode}</option>
            ))}
          </select>
        </Field>
      </FormGrid>
      <div className="rounded-xl bg-surface-2 p-3 text-sm">
        <div>Total: {fmtRupees(form.total)}</div>
        <div>Received: {fmtRupees(Number(form.amount))}</div>
        <div className="font-bold text-danger">Balance: {fmtRupees(form.balance)}</div>
        {form.balance > 0 && (
          <p className="mt-1 text-xs text-brand-ink">Name and phone number are required when a balance is due.</p>
        )}
      </div>
    </>
  )
}
