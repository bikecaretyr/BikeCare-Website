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

export const createVendor = (input: VendorInput) => http.post<{ vendor: Vendor }>('/vendors', input)

export const updateVendor = (id: string, input: VendorInput) => http.patch<{ vendor: Vendor }>(`/vendors/${id}`, input)
