import type { JobCard, JobStatus } from '@/shared/types'

/** Query keys to refresh after a job changes: a job moves stock and money */
export const JOB_KEYS = ['jobs', 'parts', 'credits', 'reports']

export const NEXT_STATUS: Partial<Record<JobStatus, JobStatus>> = {
  Received: 'In Progress',
  'In Progress': 'Ready',
  Ready: 'Delivered',
}

export const isClosed = (job: JobCard) => job.status === 'Delivered' || job.status === 'Cancelled'

export const isBillable = (job: JobCard) => job.status === 'Ready' || job.status === 'Delivered'

export const canCollect = (job: JobCard) => job.status !== 'Cancelled' && job.balanceAmount > 0

export const branchIdOf = (job: JobCard) => (typeof job.branch === 'string' ? job.branch : job.branch?._id)
