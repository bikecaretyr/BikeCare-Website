import { JOB_STATUSES, PAYMENT_MODES } from '@/shared/constants'
import { Field } from '@/shared/ui'
import type { JobCard, SpareItem } from '@/shared/types'
import { fmtRupees } from '@/shared/utils/format'
import { amountDue, jobTotal } from '@/shared/utils/money'
import { canCollect } from '../jobRules'
import { charges, type JobFormValues, type SetJobValue } from './jobFormValues'

const CHARGE_FIELDS = [
  ['labourCharge', 'Labour Charge (₹)'],
  ['waterWash', 'Water Wash (₹)'],
  ['discount', 'Discount (₹)'],
] as const

const READ_ONLY = 'input bg-bg cursor-default'

interface ServiceFieldsProps {
  values: JobFormValues
  set: SetJobValue
  spares: SpareItem[]
  /** The job being edited, as last saved */
  job?: JobCard
  onCollect?: () => void
}

/** Work and charges, filled in by managers and admins */
export function ServiceFields({ values, set, spares, job, onCollect }: ServiceFieldsProps) {
  const total = jobTotal({ ...charges(values), sparesUsed: spares, extraItems: job?.extraItems })
  const bind = (field: keyof JobFormValues) => ({
    className: 'input',
    value: values[field],
    onChange: (e: { target: { value: string } }) => set(field, e.target.value),
  })

  return (
    <>
      <Field label="Status">
        <select {...bind('status')}>
          {JOB_STATUSES.map(status => (
            <option key={status}>{status}</option>
          ))}
        </select>
      </Field>
      <Field label="Engine Oil">
        <input {...bind('engineOil')} />
      </Field>
      <Field label="Work Done" span>
        <textarea {...bind('workDone')} className="input resize-none" rows={2} />
      </Field>
      {CHARGE_FIELDS.map(([field, label]) => (
        <Field key={field} label={label}>
          <input {...bind(field)} type="number" min="0" />
        </Field>
      ))}
      <Field label="Total (₹)">
        <div className={`${READ_ONLY} text-brand-ink font-heading text-lg font-bold`}>{fmtRupees(total)}</div>
      </Field>
      <Field label="Payment Mode">
        <select {...bind('paymentMode')} value={values.paymentMode || job?.paymentMode || 'Cash'}>
          {[...PAYMENT_MODES, 'Credit'].map(mode => (
            <option key={mode}>{mode}</option>
          ))}
        </select>
      </Field>
      {job && (
        <>
          <Field label="Paid (₹)">
            <div className={`${READ_ONLY} text-success font-bold`}>{fmtRupees(job.paidAmount)}</div>
          </Field>
          <Field label="Balance (₹)">
            <div className="flex gap-2">
              <div className={`${READ_ONLY} text-danger font-bold`}>{fmtRupees(amountDue(total, job.paidAmount))}</div>
              {onCollect && canCollect(job) && (
                <button type="button" className="btn-success shrink-0 text-xs" onClick={onCollect}>
                  Collect
                </button>
              )}
            </div>
          </Field>
        </>
      )}
    </>
  )
}
