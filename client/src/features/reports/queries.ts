import { useQuery } from '@tanstack/react-query'
import * as api from './api'

export const useDashboardReport = (params: api.ReportParams = {}) =>
  useQuery({ queryKey: ['reports', 'dashboard', params], queryFn: () => api.getDashboardReport(params) })

export const useRevenueReport = (params: api.ReportParams = {}) =>
  useQuery({ queryKey: ['reports', 'revenue', params], queryFn: () => api.getRevenueReport(params) })

export const useInventoryReport = (params: api.ReportParams = {}) =>
  useQuery({ queryKey: ['reports', 'inventory', params], queryFn: () => api.getInventoryReport(params) })
