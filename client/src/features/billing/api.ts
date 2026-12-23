import { http } from '@/shared/api/http'
import type { CreditNote, JobCard, Sale } from '@/shared/types'

export const getBillJob = (jobId: string) => http.get<{ job: JobCard }>(`/jobs/${jobId}`).then(d => d.job)

/** Gives the job its invoice number, once, when it is due one */
export const issueJobInvoice = (jobId: string) => http.post<{ job: JobCard }>(`/jobs/${jobId}/invoice`).then(d => d.job)

/** The parts of a job that can be edited from the bill */
export type BillEdit = Pick<JobCard, 'labourCharge' | 'waterWash' | 'discount'> &
  Required<Pick<JobCard, 'workDone' | 'sparesUsed' | 'extraItems'>>

export const updateJobBill = (jobId: string, edit: BillEdit) => http.patch<{ message: string }>(`/jobs/${jobId}`, edit)

export const getSaleBill = (saleId: string) => http.get<{ sale: Sale; creditNotes: CreditNote[] }>(`/sales/${saleId}`)
