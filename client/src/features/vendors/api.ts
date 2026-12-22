import { http, qs } from '@/shared/api/http'
import type { Vendor } from '@/shared/types'

export interface VendorInput {
  name?: string
  phone?: string
  paymentDueDays?: number
  vehicleModels?: string[]
  branches?: string[]
  isActive?: boolean
}

export const listVendors = (params: { branch?: string } = {}) =>
  http.get<{ vendors: Vendor[] }>(`/vendors${qs(params)}`).then(d => d.vendors)

export const getVendor = (id: string) => http.get<{ vendor: Vendor }>(`/vendors/${id}`).then(d => d.vendor)

export const createVendor = (input: VendorInput) => http.post<{ vendor: Vendor }>('/vendors', input)

export const updateVendor = (id: string, input: VendorInput) => http.patch<{ vendor: Vendor }>(`/vendors/${id}`, input)

export const removeVendor = (id: string) => http.del<{ message: string }>(`/vendors/${id}`)
