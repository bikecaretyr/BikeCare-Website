import { BRANDS } from '@/shared/constants'
import { Field, FormGrid } from '@/shared/ui'
import { today } from '@/shared/utils/format'
import type { BookingForm } from './useBookingForm'

export function CustomerFields({ form: { values, set } }: { form: BookingForm }) {
  return (
    <FormGrid>
      <Field label="Name" required>
        <input
          className="input"
          autoComplete="name"
          placeholder="Full name"
          value={values.customerName}
          onChange={e => set('customerName', e.target.value)}
        />
      </Field>
      <Field label="Phone" required>
        <input
          className="input"
          type="tel"
          autoComplete="tel-national"
          placeholder="9876543210"
          maxLength={10}
          value={values.customerPhone}
          onChange={e => set('customerPhone', e.target.value)}
        />
      </Field>
    </FormGrid>
  )
}

export function VehicleFields({ form: { values, set } }: { form: BookingForm }) {
  return (
    <>
      <FormGrid>
        <Field label="Vehicle No">
          <input
            className="input uppercase"
            placeholder="TN59AB1234"
            value={values.vehicleNumber}
            onChange={e => set('vehicleNumber', e.target.value.toUpperCase())}
          />
        </Field>
        <Field label="Brand">
          <select className="input" value={values.vehicleBrand} onChange={e => set('vehicleBrand', e.target.value)}>
            <option value="">Select</option>
            {BRANDS.map(brand => (
              <option key={brand}>{brand}</option>
            ))}
          </select>
        </Field>
      </FormGrid>
      <FormGrid>
        <Field label="Model">
          <input
            className="input"
            placeholder="e.g. Splendor, CB350"
            value={values.vehicleModel}
            onChange={e => set('vehicleModel', e.target.value)}
          />
        </Field>
      </FormGrid>
    </>
  )
}

export function VisitFields({ form: { values, set, branches } }: { form: BookingForm }) {
  return (
    <>
      <FormGrid>
        <Field label="Branch" required>
          <select className="input" value={values.branchId} onChange={e => set('branchId', e.target.value)}>
            {!values.branchId && <option value="">{branches.isLoading ? 'Loading...' : 'No branches'}</option>}
            {branches.data?.map(b => (
              <option key={b._id} value={b._id}>
                {b.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Date" required>
          <input
            className="input"
            type="date"
            min={today()}
            value={values.preferredDate}
            onChange={e => set('preferredDate', e.target.value)}
          />
        </Field>
      </FormGrid>
      {branches.error && (
        <p role="alert" className="text-xs text-red-400">
          {branches.error.message}
          <button type="button" className="ml-2 underline font-semibold" onClick={() => branches.refetch()}>
            Retry
          </button>
        </p>
      )}
    </>
  )
}
