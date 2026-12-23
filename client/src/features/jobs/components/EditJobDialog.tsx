import { useState } from 'react'
import { Modal } from '@/shared/ui'
import type { JobCard, JobStatus } from '@/shared/types'
import { updateJob } from '../api'
import { useDeliveringSave } from '../useDeliveringSave'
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
  const update = useDeliveringSave({
    job: saved,
    save: input => updateJob(job._id, input).then(data => data.job ?? saved),
    success: () => 'Job updated',
    onDone: onClose,
  })

  return (
    <>
      <Modal open onClose={onClose} title="Edit Job" wide>
        <JobForm
          job={saved}
          initialData={status ? { status } : {}}
          onSubmit={update.submit}
          onCancel={onClose}
          onCollect={() => setCollecting(true)}
        />
      </Modal>
      {collecting && <CollectJobPayment job={saved} onClose={() => setCollecting(false)} onCollected={setSaved} />}
      {update.prompt}
    </>
  )
}
