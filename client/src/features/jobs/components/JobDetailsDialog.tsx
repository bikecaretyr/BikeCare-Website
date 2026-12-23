import { Wallet } from 'lucide-react'
import { useState } from 'react'
import { Modal } from '@/shared/ui'
import type { JobCard } from '@/shared/types'
import { fmtRupees } from '@/shared/utils/format'
import { canCollect, isClosed } from '../jobRules'
import { AddJobParts } from './AddJobParts'
import { CollectJobPayment } from './CollectJobPayment'
import { DeletionRequest } from './DeletionRequest'
import { JobProgress } from './JobProgress'
import { JobSummary } from './JobSummary'

export function JobDetailsDialog({ job: opened, onClose }: { job: JobCard; onClose: () => void }) {
  const [job, setJob] = useState(opened)
  const [collecting, setCollecting] = useState(false)

  return (
    <>
      <Modal open onClose={onClose} title={job.jobNo} wide>
        <div className="space-y-4">
          <JobSummary job={job} />
          {canCollect(job) && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface-2 p-3 text-sm">
              <span>
                Balance <strong className="text-danger">{fmtRupees(job.balanceAmount)}</strong>
              </span>
              <button type="button" className="btn-success gap-1.5 text-xs" onClick={() => setCollecting(true)}>
                <Wallet size={14} aria-hidden />
                Collect payment
              </button>
            </div>
          )}
          {!isClosed(job) && <AddJobParts job={job} onAdded={setJob} />}
          <div className="border-t border-border pt-4 space-y-3">
            <JobProgress job={job} onSaved={setJob} onClose={onClose} />
          </div>
          <DeletionRequest job={job} />
        </div>
      </Modal>
      {collecting && <CollectJobPayment job={job} onClose={() => setCollecting(false)} onCollected={setJob} />}
    </>
  )
}
