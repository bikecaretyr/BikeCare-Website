import { useState } from 'react'
import { useSave } from '@/shared/api/useSave'
import { Field, FormActions, Spinner, toast } from '@/shared/ui'
import type { JobCard } from '@/shared/types'
import { updateJob, type JobInput } from '../api'
import { isClosed, JOB_KEYS, NEXT_STATUS } from '../jobRules'

interface JobProgressProps {
  job: JobCard
  /** After the details are saved without moving the job on */
  onSaved: (job: JobCard) => void
  onClose: () => void
}

/** An employee's work on a job: its details, and Received → In Progress → Ready. Delivery is for managers */
export function JobProgress({ job, onSaved, onClose }: JobProgressProps) {
  const [engineOil, setEngineOil] = useState(job.engineOil ?? '')
  const [workDone, setWorkDone] = useState(job.workDone ?? '')
  const save = useSave({
    mutationFn: (input: JobInput) => updateJob(job._id, input),
    invalidates: JOB_KEYS,
    success: 'Job updated',
    onSuccess: (data, input) => (input.status ? onClose() : data.job && onSaved(data.job)),
  })

  if (isClosed(job)) {
    return <p className="text-xs text-subtle text-center">This job is {job.status.toLowerCase()}.</p>
  }

  const ready = job.status === 'Ready'
  const advance = () => {
    if (job.status === 'In Progress' && !workDone.trim())
      return toast('Work done is required before marking Ready', 'error')
    save.mutate({ status: NEXT_STATUS[job.status], engineOil, workDone })
  }

  return (
    <>
      <Field label="Engine Oil">
        <input className="input" value={engineOil} onChange={e => setEngineOil(e.target.value)} />
      </Field>
      <Field label={job.status === 'In Progress' ? 'Work Done *' : 'Work Done'}>
        <textarea
          className="input resize-none"
          rows={3}
          placeholder="Describe all work done..."
          value={workDone}
          onChange={e => setWorkDone(e.target.value)}
        />
      </Field>
      {ready && (
        <div className="rounded-lg border border-brand/30 bg-brand/10 p-3 text-xs text-brand-ink">
          Employees can move jobs only up to <strong>Ready</strong>. Delivery must be completed by manager/admin.
        </div>
      )}
      <FormActions>
        <button type="button" className="btn-outline" onClick={onClose}>
          Close
        </button>
        <button
          type="button"
          className="btn-outline"
          onClick={() => save.mutate({ engineOil, workDone })}
          disabled={save.isPending}
        >
          Save details
        </button>
        {!ready && (
          <button type="button" className="btn-primary" onClick={advance} disabled={save.isPending}>
            {save.isPending ? <Spinner size="sm" /> : `Mark ${NEXT_STATUS[job.status]}`}
          </button>
        )}
      </FormActions>
    </>
  )
}
