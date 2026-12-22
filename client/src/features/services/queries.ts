import { useQuery } from '@tanstack/react-query'
import * as api from './api'

export const useServices = (activeOnly = true) =>
  useQuery({ queryKey: ['services', 'list', activeOnly], queryFn: () => api.listServices(activeOnly) })
