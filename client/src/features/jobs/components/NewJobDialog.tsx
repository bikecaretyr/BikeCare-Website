import { useSave } from '@/shared/api/useSave'
import { Modal } from '@/shared/ui'
import type { JobCard } from '@/shared/types'
import { createJob } from '../api'
import { JOB_KEYS } from '../jobRules'
import { JobForm } from './JobForm'

interface NewJobDialogProps {
  onClose: () => void
  onCreated: (job: JobCard) => void
}

export function NewJobDialog({ onClose, onCreated }: NewJobDialogProps) {
  const create = useSave({
    mutationFn: createJob,
    invalidates: JOB_KEYS,
    success: data => `Created: ${data.job.jobNo}`,
    onSuccess: data => onCreated(data.job),
  })

  return (
    <Modal open onClose={onClose} title="New Job" wide>
      <JobForm
        initialData={{}}
        onSubmit={async input => void (await create.mutateAsync(input))}
        allowSpares={false}
        onCancel={onClose}
      />
    </Modal>
  )
}
