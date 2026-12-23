import { Modal } from '@/shared/ui'
import type { JobCard } from '@/shared/types'
import { createJob } from '../api'
import { useDeliveringSave } from '../useDeliveringSave'
import { JobForm } from './JobForm'

interface NewJobDialogProps {
  onClose: () => void
  onCreated: (job: JobCard) => void
}

export function NewJobDialog({ onClose, onCreated }: NewJobDialogProps) {
  const create = useDeliveringSave({
    save: input => createJob(input).then(data => data.job),
    success: job => `Created: ${job.jobNo}`,
    onDone: onCreated,
  })

  return (
    <>
      <Modal open onClose={onClose} title="New Job" wide>
        <JobForm initialData={{}} onSubmit={create.submit} allowSpares={false} onCancel={onClose} />
      </Modal>
      {create.prompt}
    </>
  )
}
