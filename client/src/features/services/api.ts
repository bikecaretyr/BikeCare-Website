import { http } from '@/shared/api/http'
import type { Service } from '@/shared/types'

export type ServiceInput = Partial<Omit<Service, '_id' | 'isActive'>>

export const listServices = (activeOnly = true) =>
  http.get<{ services: Service[] }>(`/services${activeOnly ? '' : '?activeOnly=false'}`).then(d => d.services)

export const createService = (input: ServiceInput) => http.post<{ service: Service }>('/services', input)

export const updateService = (id: string, input: ServiceInput) =>
  http.patch<{ service: Service }>(`/services/${id}`, input)

export const activateService = (id: string) => http.patch<{ message: string }>(`/services/${id}/activate`)

export const deactivateService = (id: string) => http.patch<{ message: string }>(`/services/${id}/deactivate`)

export const removeService = (id: string) => http.del<{ message: string }>(`/services/${id}`)
