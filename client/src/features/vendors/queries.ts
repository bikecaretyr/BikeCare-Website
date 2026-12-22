import { useQuery } from '@tanstack/react-query'
import * as api from './api'

export const useVendors = (branch?: string) =>
  useQuery({ queryKey: ['vendors', 'list', branch], queryFn: () => api.listVendors({ branch }) })

export const useVendor = (id?: string) =>
  useQuery({ queryKey: ['vendors', 'detail', id], queryFn: () => api.getVendor(id!), enabled: !!id })
