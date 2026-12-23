import { useQuery } from '@tanstack/react-query'
import * as api from './api'

export const useParts = (params: api.PartListParams = {}) =>
  useQuery({ queryKey: ['parts', 'list', params], queryFn: () => api.listParts(params) })

export const usePart = (id?: string) =>
  useQuery({ queryKey: ['parts', 'detail', id], queryFn: () => api.getPart(id!), enabled: !!id })

/** In-stock parts for a picker. Always re-read, because stock moves with every job and sale */
export function usePickerParts(branchId: string | undefined, search: string) {
  const params = { branch: branchId, search, inStock: true, limit: 100 }
  return useQuery({
    queryKey: ['parts', 'picker', params],
    queryFn: () => api.listParts(params),
    enabled: !!branchId,
    staleTime: 0,
  })
}
