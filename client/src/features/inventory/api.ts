import { http, qs } from '@/shared/api/http'
import { toPage, type ListParams } from '@/shared/api/paged'
import type { Paged, Part } from '@/shared/types'

export interface PartListParams extends ListParams {
  lowStock?: boolean
  inStock?: boolean
}

export interface PartInput {
  partNumber?: string
  partName?: string
  brand?: string
  shelf?: string
  branch?: string
  minStock?: number
  reason?: string
}

export const listParts = (params: PartListParams = {}) =>
  http.get<Paged<'parts', Part>>(`/parts${qs(params)}`).then(d => toPage(d, 'parts'))

export const getPart = (id: string) => http.get<{ part: Part }>(`/parts/${id}`).then(d => d.part)

/** For employees this files an approval request, so no part comes back */
export const createPart = (input: PartInput) => http.post<{ message: string; part?: Part }>('/parts', input)

export const updatePart = (id: string, input: PartInput) =>
  http.patch<{ message: string; part?: Part }>(`/parts/${id}`, input)

export const removePart = (id: string) => http.del<{ message: string }>(`/parts/${id}`)

export const deactivateBatch = (partId: string, batchId: string) =>
  http.patch<{ message: string; part: Part }>(`/parts/${partId}/batches/${batchId}/deactivate`)
