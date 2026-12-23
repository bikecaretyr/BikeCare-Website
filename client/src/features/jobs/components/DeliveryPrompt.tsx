import { useState } from 'react'
import { useSave } from '@/shared/api/useSave'
import { FormActions, Modal, Spinner } from '@/shared/ui'
import type { JobCard } from '@/shared/types'
import { fmtRupees } from '@/shared/utils/format'
import { updateJob } from '../api'
import { JOB_KEYS } from '../jobRules'
import { CollectJobPayment } from './CollectJobPayment'

/** Collect the money or agree it as credit before the job counts as delivered */
export function DeliveryPrompt({ job: saved, onDone }: { job: JobCard; onDone: (job: JobCard) => void }) {
  const [job, setJob] = useState(saved)
  const [collecting, setCollecting] = useState(false)
  // Updates and payments answer with the branch ID alone, and the job sheet prints its address
  const done = (latest: JobCard) => onDone({ ...latest, branch: saved.branch })
  const deliver = useSave({
    mutationFn: (paymentMode: string | undefined) => updateJob(job._id, { status: 'Delivered', paymentMode }),
    invalidates: JOB_KEYS,
    success: 'Job delivered',
    onSuccess: data => done(data.job ?? job),
  })
  const owes = job.balanceAmount > 0

  if (collecting) {
    const collected = (paid: JobCard) => {
      setJob(paid)
      if (paid.balanceAmount <= 0) deliver.mutate(undefined)
    }
    return <CollectJobPayment job={job} onClose={() => setCollecting(false)} onCollected={collected} />
  }

  return (
    <Modal open onClose={() => done(job)} title="Payment before delivery">
      <p className="mb-3 text-sm text-muted">
        {owes ? `${job.jobNo} has a balance of ${fmtRupees(job.balanceAmount)}.` : `${job.jobNo} is fully paid.`} It is
        saved, but not delivered yet.
      </p>
      <FormActions>
        <button type="button" className="btn-outline" onClick={() => done(job)}>
          Cancel
        </button>
        {owes && (
          <button
            type="button"
            className="btn-outline"
            disabled={deliver.isPending}
            onClick={() => deliver.mutate('Credit')}
          >
            Deliver on Credit
          </button>
        )}
        <button
          type="button"
          className="btn-primary"
          disabled={deliver.isPending}
          onClick={() => (owes ? setCollecting(true) : deliver.mutate(undefined))}
        >
          {deliver.isPending ? <Spinner size="sm" /> : owes ? 'Collect Now' : 'Mark Delivered'}
        </button>
      </FormActions>
    </Modal>
  )
}
