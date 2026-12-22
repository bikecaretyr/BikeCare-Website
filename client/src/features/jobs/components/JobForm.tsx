import { useState } from 'react'
import { useAccess } from '@/features/auth'
import { FormActions, FormGrid, Spinner, toast } from '@/shared/ui'
import type { JobCard } from '@/shared/types'
import type { JobInput } from '../api'
import { IntakeFields } from './IntakeFields'
import { missingField, startingValues, toJobInput, type JobFormInitial, type JobFormValues } from './jobFormValues'
import { ServiceFields } from './ServiceFields'
import { SparesSection } from './SparesSection'

interface JobFormProps {
  initialData: JobFormInitial
  /** Shows its own errors (useSave does) and acts on success itself: resolving does not mean it saved */
  onSubmit: (input: JobInput) => Promise<void>
  allowSpares?: boolean
  /** The job to edit, as last saved. Without it the form creates a job */
  job?: JobCard
  /** Keeps the branch in initialData, as for a converted booking */
  lockBranch?: boolean
  onCancel?: () => void
  onCollect?: () => void
}

function useJobForm({ initialData, job }: Pick<JobFormProps, 'initialData' | 'job'>) {
  const { user, isEmployee } = useAccess()
  const start = () => {
    const ownName = isEmployee ? (user?.name ?? '') : ''
    const mechanic = initialData.mechanic || job?.mechanic || ownName
    return startingValues({ ...initialData, mechanic }, job)
  }
  const [values, setValues] = useState(start)
  const [spares, setSpares] = useState(() => job?.sparesUsed ?? [])
  // The job's own array until the user changes the lines, so that only real changes are sent
  const [savedSpares] = useState(spares)

  return {
    values,
    spares,
    setSpares,
    sparesChanged: spares !== savedSpares,
    set: (field: keyof JobFormValues, value: string) => setValues(v => ({ ...v, [field]: value })),
    fillBlanks: (last: JobCard) =>
      setValues(v => ({
        ...v,
        customerName: v.customerName || last.customerName || '',
        customerPhone: v.customerPhone || last.customerPhone || '',
        brand: v.brand || last.brand || '',
        model: v.model || last.model || '',
      })),
    clear: () => {
      setValues(start())
      setSpares([])
    },
  }
}

export function JobForm(props: JobFormProps) {
  const { onSubmit, allowSpares = true, job, lockBranch, onCancel, onCollect } = props
  const { isGlobal, canManage, branchId } = useAccess()
  const form = useJobForm(props)
  const [saving, setSaving] = useState(false)
  const chooseBranch = isGlobal && !job && !lockBranch
  const jobBranch = isGlobal || lockBranch ? form.values.branch : branchId

  const toInput = (): JobInput => {
    const input = toJobInput(form.values, canManage)
    if (job) return { ...input, sparesUsed: form.sparesChanged ? form.spares : undefined }
    return { ...input, branch: jobBranch || undefined, sparesUsed: form.spares }
  }

  const submit = () => {
    const missing = missingField(form.values, chooseBranch)
    if (missing) return toast(missing, 'error')
    setSaving(true)
    void Promise.allSettled([onSubmit(toInput())]).then(() => setSaving(false))
  }

  return (
    <div className="space-y-5">
      <FormGrid>
        <IntakeFields
          values={form.values}
          set={form.set}
          showBranch={chooseBranch}
          onVehicleFound={job ? undefined : form.fillBlanks}
        />
        {(canManage || job) && (
          <ServiceFields values={form.values} set={form.set} spares={form.spares} job={job} onCollect={onCollect} />
        )}
      </FormGrid>

      <SparesSection branchId={jobBranch} lines={form.spares} onChange={form.setSpares} allowed={allowSpares} />

      <FormActions>
        <button type="button" className="btn-outline" onClick={onCancel ?? form.clear}>
          {onCancel ? 'Cancel' : 'Clear'}
        </button>
        <button type="button" className="btn-primary" onClick={submit} disabled={saving}>
          {saving ? <Spinner size="sm" /> : job ? '💾 Save' : '💾 Create Job Card'}
        </button>
      </FormActions>
    </div>
  )
}
