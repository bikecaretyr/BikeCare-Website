import type { JobCard } from '@/shared/types'
import { amountDue, jobTotal } from '@/shared/utils/money'
import type { JobInput } from './api'

/** Whether saving this would hand the vehicle over with money owed and not agreed as credit */
export function owesOnDelivery(job: JobCard | undefined, input: JobInput) {
  if (input.status !== 'Delivered' || job?.status === 'Delivered') return false
  if ((input.paymentMode || job?.paymentMode) === 'Credit') return false
  const total = jobTotal({ ...job, ...input, sparesUsed: input.sparesUsed ?? job?.sparesUsed })
  return amountDue(total, job?.paidAmount ?? 0) > 0
}

/**
 * The status to save while the question is open. A new job waits as Ready, and so does a cancelled one, which
 * cannot take a payment. Any other keeps the status it has.
 */
export const heldStatus = (job: JobCard | undefined) => (!job || job.status === 'Cancelled' ? 'Ready' : undefined)
