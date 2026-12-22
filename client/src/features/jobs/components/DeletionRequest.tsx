import { useState } from 'react'
import { useMyApprovals } from '@/features/approvals'
import { useErrorToast } from '@/shared/hooks/useErrorToast'
import { useSave } from '@/shared/api/useSave'
import { Field, FormActions } from '@/shared/ui'
import type { JobCard } from '@/shared/types'
import { deleteJob } from '../api'

/** An employee cannot delete a job, only ask for it */
export function DeletionRequest({ job }: { job: JobCard }) {
  const [asking, setAsking] = useState(false)
  const [reason, setReason] = useState('')
  const { data: waiting = [], error } = useMyApprovals('Pending')
  useErrorToast(error)
  const send = useSave({
    mutationFn: () => deleteJob(job._id, reason.trim()),
    invalidates: ['approvals', 'notifications'],
    success: data => data.message,
    onSuccess: () => setAsking(false),
  })

  if (waiting.some(request => request.type === 'job_delete' && request.targetId === job._id)) {
    return <p className="text-xs text-subtle">Deletion requested. A manager or admin has to approve it.</p>
  }

  if (!asking) {
    return (
      <button type="button" className="btn-outline text-danger text-xs" onClick={() => setAsking(true)}>
        Request deletion
      </button>
    )
  }

  return (
    <div className="space-y-2">
      <Field label="Reason (optional)">
        <input className="input" value={reason} onChange={e => setReason(e.target.value)} />
      </Field>
      <FormActions>
        <button type="button" className="btn-outline" onClick={() => setAsking(false)}>
          Keep job
        </button>
        <button type="button" className="btn-danger" onClick={() => send.mutate()} disabled={send.isPending}>
          Send request
        </button>
      </FormActions>
    </div>
  )
}
