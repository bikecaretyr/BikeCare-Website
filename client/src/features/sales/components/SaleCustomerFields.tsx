import { Field, FormGrid } from '@/shared/ui'
import type { SaleFormState } from './useSaleForm'

export function SaleCustomerFields({ form }: { form: SaleFormState }) {
  const { customer, setCustomer } = form
  const needed = form.balance > 0

  return (
    <FormGrid>
      <Field label="Customer name" required={needed}>
        <input
          className="input"
          required={needed}
          value={customer.customerName}
          onChange={e => setCustomer({ customerName: e.target.value })}
        />
      </Field>
      <Field label="Phone" required={needed}>
        <input
          className="input"
          type="tel"
          inputMode="numeric"
          maxLength={10}
          required={needed}
          value={customer.customerPhone}
          onChange={e => setCustomer({ customerPhone: e.target.value })}
        />
      </Field>
      <Field label="Customer GSTIN" span>
        <input
          className="input uppercase"
          maxLength={15}
          value={customer.customerGstin}
          onChange={e => setCustomer({ customerGstin: e.target.value.toUpperCase() })}
        />
      </Field>
    </FormGrid>
  )
}
