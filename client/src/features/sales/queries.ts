import { useQuery } from '@tanstack/react-query'
import * as api from './api'

export const useSales = (params: api.SaleListParams = {}) =>
  useQuery({ queryKey: ['sales', 'list', params], queryFn: () => api.listSales(params) })

export const useSale = (id?: string) =>
  useQuery({ queryKey: ['sales', 'detail', id], queryFn: () => api.getSale(id!), enabled: !!id })
