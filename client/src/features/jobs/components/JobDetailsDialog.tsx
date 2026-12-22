import { useState } from 'react'
import { Modal } from '@/shared/ui'
import type { JobCard } from '@/shared/types'
import { isClosed } from '../jobRules'
import { AddJobParts } from './AddJobParts'
import { JobProgress } from './JobProgress'
import { JobSummary } from './JobSummary'

export function JobDetailsDialog({ job: opened, onClose }: { job: JobCard; onClose: () => void }) {
  const [job, setJob] = useState(opened)

  return (
    <Modal open onClose={onClose} title={job.jobNo} wide>
      <div className="space-y-4">
        <JobSummary job={job} />
        {!isClosed(job) && <AddJobParts job={job} onAdded={setJob} />}
        <div className="border-t border-border pt-4 space-y-3">
          <JobProgress job={job} onClose={onClose} />
        </div>
      </div>
    </Modal>
  )
}
