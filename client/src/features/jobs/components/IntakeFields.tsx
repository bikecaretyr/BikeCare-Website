import { BranchSelect } from '@/features/branches'
import { BRANDS, SERVICE_MODES } from '@/shared/constants'
import { Field } from '@/shared/ui'
import type { JobCard } from '@/shared/types'
import type { JobFormValues, SetJobValue } from './jobFormValues'
import { VehicleInput } from './VehicleInput'

interface IntakeFieldsProps {
  values: JobFormValues
  set: SetJobValue
  showBranch: boolean
  onVehicleFound?: (lastVisit: JobCard) => void
}

export function IntakeFields({ values, set, showBranch, onVehicleFound }: IntakeFieldsProps) {
  const bind = (field: keyof JobFormValues) => ({
    className: 'input',
    value: values[field],
    onChange: (e: { target: { value: string } }) => set(field, e.target.value),
  })

  return (
    <>
      <Field label="Vehicle Number" required span>
        <VehicleInput
          value={values.vehicleNumber}
          onChange={value => set('vehicleNumber', value)}
          onFound={onVehicleFound}
        />
      </Field>
      <Field label="Brand" required>
        <select {...bind('brand')}>
          <option value="">Select</option>
          {BRANDS.map(brand => (
            <option key={brand}>{brand}</option>
          ))}
        </select>
      </Field>
      <Field label="Model">
        <input {...bind('model')} placeholder="Splendor Plus" />
      </Field>
      <Field label="Customer Name">
        <input {...bind('customerName')} />
      </Field>
      <Field label="Customer Phone">
        <input {...bind('customerPhone')} inputMode="numeric" maxLength={10} />
      </Field>
      <Field label="KM Reading">
        <input {...bind('kmReading')} type="number" placeholder="24500" />
      </Field>
      {showBranch && (
        <Field label="Branch" required>
          <BranchSelect value={values.branch} onChange={branch => set('branch', branch)} />
        </Field>
      )}
      <Field label="Mechanic" required>
        <input {...bind('mechanic')} placeholder="Mechanic name" />
      </Field>
      <Field label="Service Date">
        <input {...bind('serviceInDate')} type="date" />
      </Field>
      <Field label="Expected Delivery">
        <input {...bind('expectedDelivery')} type="date" />
      </Field>
      <Field label="Service Mode">
        <select {...bind('serviceMode')}>
          {SERVICE_MODES.map(mode => (
            <option key={mode}>{mode}</option>
          ))}
        </select>
      </Field>
      <Field label="Complaint" span>
        <textarea
          {...bind('complaint')}
          className="input resize-none"
          rows={2}
          placeholder="What the customer reported..."
        />
      </Field>
    </>
  )
}
