import { http, qs } from '@/shared/api/http'
import type { Branch, JobCard, Service } from '@/shared/types'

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
  http.get<{ branches: Branch[] }>('/public/branches?activeOnly=true', open).then(d => d.branches)

export const createBookingRequest = (input: BookingRequest) =>
  http.post<{ message: string; bookingRef: string }>('/public/bookings', input, open)

export const trackVehicle = (params: { vehicle?: string; phone?: string }) =>
  http.get<{ jobs: JobCard[] }>(`/public/track${qs(params)}`, open).then(d => d.jobs)
