import { JobBill } from '@/features/billing'
import type { JobCard, JobStatus } from '@/shared/types'
import { CollectJobPayment } from './CollectJobPayment'
import { EditJobDialog } from './EditJobDialog'
import { JobDetailsDialog } from './JobDetailsDialog'
import { JobSheet } from './JobSheet'
import { NewJobDialog } from './NewJobDialog'

export type OpenDialog =
  | { kind: 'new' }
  | { kind: 'edit'; job: JobCard; status?: JobStatus }
  | { kind: 'details' | 'sheet' | 'bill' | 'payment'; job: JobCard }

/** The one dialog the jobs screen has open */
export function JobDialog({ dialog, open }: { dialog: OpenDialog; open: (next: OpenDialog | null) => void }) {
  const close = () => open(null)

  switch (dialog.kind) {
    case 'new':
      return <NewJobDialog onClose={close} onCreated={job => open({ kind: 'sheet', job })} />
    case 'edit':
      return <EditJobDialog job={dialog.job} status={dialog.status} onClose={close} />
    case 'details':
      return <JobDetailsDialog job={dialog.job} onClose={close} />
    case 'sheet':
      return <JobSheet job={dialog.job} onClose={close} />
    case 'bill':
      return <JobBill jobId={dialog.job._id} onClose={close} />
    case 'payment':
      return <CollectJobPayment job={dialog.job} onClose={close} />
  }
}
