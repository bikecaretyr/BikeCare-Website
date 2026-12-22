import { useQuery } from '@tanstack/react-query'
import * as api from './api'

export const useSale = (id?: string) =>
  useQuery({ queryKey: ['sales', 'detail', id], queryFn: () => api.getSale(id!), enabled: !!id })
