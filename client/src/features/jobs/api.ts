import { http, qs } from '@/shared/api/http'
import { toPage, type ListParams } from '@/shared/api/paged'
import type { ExtraItem, JobCard, JobStatus, Paged, PaymentInput, SpareItem, StoredPaymentMode } from '@/shared/types'

export interface JobListParams extends ListParams {
  status?: JobStatus
  payment?: StoredPaymentMode
  paymentStatus?: JobCard['paymentStatus']
  brand?: string
  mechanic?: string
  vehicle?: string
  phone?: string
  dateFrom?: string
  dateTo?: string
}

export interface JobInput {
  branch?: string
  vehicleNumber?: string
  brand?: string
  model?: string
  kmReading?: number
  customerName?: string
  customerPhone?: string
  serviceInDate?: string
  expectedDelivery?: string
  actualDelivery?: string
  serviceMode?: string
  mechanic?: string
  complaint?: string
  engineOil?: string
  workDone?: string
  status?: string
  labourCharge?: number
  waterWash?: number
  discount?: number
  paymentMode?: string
  sparesUsed?: SpareItem[]
  extraItems?: ExtraItem[]
}

export const listJobs = (params: JobListParams = {}) =>
  http.get<Paged<'jobs', JobCard>>(`/jobs${qs(params)}`).then(d => toPage(d, 'jobs'))

export const getJob = (id: string) => http.get<{ job: JobCard }>(`/jobs/${id}`).then(d => d.job)

export const createJob = (input: JobInput) => http.post<{ message: string; job: JobCard }>('/jobs', input)

export const updateJob = (id: string, input: JobInput) =>
  http.patch<{ message: string; job?: JobCard }>(`/jobs/${id}`, input)

/** For employees this files an approval request */
export const removeJob = (id: string) => http.del<{ message: string }>(`/jobs/${id}`)

export const lookupVehicle = (vehicle: string) =>
  http.get<{ found: boolean; data?: JobCard }>(`/jobs/vehicle-lookup${qs({ vehicle })}`)

export const addJobSpares = (id: string, sparesUsed: SpareItem[]) =>
  http.post<{ message: string; job: JobCard }>(`/jobs/${id}/spares`, { sparesUsed })

export const payJob = (id: string, payment: PaymentInput) =>
  http.post<{ message: string; job: JobCard }>(`/jobs/${id}/payment`, payment)
