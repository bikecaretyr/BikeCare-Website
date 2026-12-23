import { useQuery } from '@tanstack/react-query'
import * as api from './api'

export const usePurchases = (params: api.PurchaseListParams = {}) =>
  useQuery({ queryKey: ['purchases', 'list', params], queryFn: () => api.listPurchases(params) })

export const usePurchasableParts = (branch?: string, search?: string) =>
  useQuery({
    queryKey: ['parts', 'purchasable', branch, search],
    queryFn: () => api.listPurchasableParts(branch, search),
  })
