import { useState } from 'react'
import { useSave } from '@/shared/api/useSave'
import { Modal } from '@/shared/ui'
import type { JobCard, JobStatus } from '@/shared/types'
import { updateJob, type JobInput } from '../api'
import { JOB_KEYS } from '../jobRules'
import { CollectJobPayment } from './CollectJobPayment'
import { JobForm } from './JobForm'

interface EditJobDialogProps {
  job: JobCard
  /** Preselects this status, for the next-status button */
  status?: JobStatus
  onClose: () => void
}

export function EditJobDialog({ job, status, onClose }: EditJobDialogProps) {
  // Kept here, not read from the list, so a refetch cannot reset the form
  const [saved, setSaved] = useState(job)
  const [collecting, setCollecting] = useState(false)
  const update = useSave({
    mutationFn: (input: JobInput) => updateJob(job._id, input),
    invalidates: JOB_KEYS,
    success: 'Job updated',
    onSuccess: onClose,
  })

  return (
    <>
      {/* Escape reaches every open dialog; only the payment one may close while it is up */}
      <Modal open onClose={() => !collecting && onClose()} title="Edit Job" wide>
        <JobForm
          job={saved}
          initialData={status ? { status } : {}}
          onSubmit={async input => void (await update.mutateAsync(input))}
          onCancel={onClose}
          onCollect={() => setCollecting(true)}
        />
      </Modal>
      {collecting && <CollectJobPayment job={saved} onClose={() => setCollecting(false)} onCollected={setSaved} />}
    </>
  )
}
