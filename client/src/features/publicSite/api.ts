import { http, qs } from '@/shared/api/http'
import type { Branch, JobCard, Service } from '@/shared/types'

/** What the website is told about a branch */
export type PublicBranch = Pick<
  Branch,
  '_id' | 'name' | 'address' | 'phone' | 'whatsapp' | 'googleMapsUrl' | 'workingHours'
>

export type TrackedJob = Pick<
  JobCard,
  | '_id'
  | 'jobNo'
  | 'vehicleNumber'
  | 'brand'
  | 'model'
  | 'status'
  | 'serviceInDate'
  | 'expectedDelivery'
  | 'actualDelivery'
  | 'serviceMode'
  | 'mechanic'
> & { branch?: { name: string } }

const open = { auth: false }

export interface BookingRequest {
  branchId: string
  customerName: string
  customerPhone: string
  customerEmail?: string
  vehicleNumber?: string
  vehicleBrand?: string
  vehicleModel?: string
  serviceRequested?: string[]
  serviceNote?: string
  preferredDate: string
}

export const listPublicServices = () =>
  http.get<{ services: Service[] }>('/public/services', open).then(d => d.services)

export const listPublicBranches = () =>
  http.get<{ branches: PublicBranch[] }>('/public/branches', open).then(d => d.branches)

export const createBookingRequest = (input: BookingRequest) =>
  http.post<{ message: string; bookingRef: string }>('/public/bookings', input, open)

export const trackVehicle = (params: { vehicle: string; phone: string }) =>
  http.get<{ jobs: TrackedJob[] }>(`/public/track${qs(params)}`, open).then(d => d.jobs)
