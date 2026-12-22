import { useQuery } from '@tanstack/react-query'
import * as api from './api'

export const useCredits = (params: Parameters<typeof api.listCredits>[0] = {}) =>
  useQuery({ queryKey: ['credits', 'list', params], queryFn: () => api.listCredits(params) })
