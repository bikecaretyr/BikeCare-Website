import { useState } from 'react'
import { useSave } from '@/shared/api/useSave'
import { Field, FormActions, Spinner, toast } from '@/shared/ui'
import type { JobCard } from '@/shared/types'
import { updateJob, type JobInput } from '../api'
import { isClosed, JOB_KEYS, NEXT_STATUS } from '../jobRules'

/** An employee's next step: Received → In Progress → Ready. Delivery is for managers and admins */
export function JobProgress({ job, onClose }: { job: JobCard; onClose: () => void }) {
  const [workDone, setWorkDone] = useState(job.workDone ?? '')
  const update = useSave({
    mutationFn: (input: JobInput) => updateJob(job._id, input),
    invalidates: JOB_KEYS,
    success: data => data.message || 'Status updated',
    onSuccess: onClose,
  })

  if (isClosed(job)) {
    return <p className="text-xs text-subtle text-center">This job is {job.status.toLowerCase()}.</p>
  }

  const ready = job.status === 'Ready'
  const advance = () => {
    const status = NEXT_STATUS[job.status]
    if (job.status !== 'In Progress') return update.mutate({ status })
    if (!workDone.trim()) return toast('Work done is required before marking Ready', 'error')
    update.mutate({ status, workDone })
  }

  return (
    <>
      {job.status === 'Received' && (
        <p className="text-xs text-muted">
          Changing to <strong>In Progress</strong> — confirm by tapping the button below.
        </p>
      )}
      {job.status === 'In Progress' && (
        <>
          <p className="text-xs text-muted">
            Changing to <strong>Ready</strong> — describe all work completed:
          </p>
          <Field label="Work Done *">
            <textarea
              className="input resize-none"
              rows={3}
              placeholder="Describe all work done..."
              value={workDone}
              onChange={e => setWorkDone(e.target.value)}
            />
          </Field>
          <p className="text-xs text-subtle">Parts/spares can be assigned directly from this job view.</p>
        </>
      )}
      {ready && (
        <div className="rounded-lg border border-brand/30 bg-brand/10 p-3 text-xs text-brand-ink">
          Employees can move jobs only up to <strong>Ready</strong>. Delivery must be completed by manager/admin.
        </div>
      )}
      <FormActions>
        <button type="button" className="btn-outline" onClick={onClose}>
          Cancel
        </button>
        <button type="button" className="btn-primary" onClick={advance} disabled={update.isPending || ready}>
          {update.isPending ? <Spinner size="sm" /> : ready ? 'Delivery restricted' : `Mark ${NEXT_STATUS[job.status]}`}
        </button>
      </FormActions>
    </>
  )
}
