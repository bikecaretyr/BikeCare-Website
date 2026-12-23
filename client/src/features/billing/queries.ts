import { useQuery } from '@tanstack/react-query'
import * as api from './api'

export const useSaleBill = (saleId: string) =>
  useQuery({ queryKey: ['sales', 'bill', saleId], queryFn: () => api.getSaleBill(saleId) })
