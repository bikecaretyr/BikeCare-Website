import { http, qs } from '@/shared/api/http'
import type { DashboardStats, RevenueReport } from '@/shared/types'

export interface ReportParams {
  period?: string
  branch?: string
}

export const getDashboardReport = (params: ReportParams = {}) =>
  http.get<{ stats: DashboardStats }>(`/reports/dashboard${qs(params)}`).then(d => d.stats)

export const getRevenueReport = (params: ReportParams = {}) => http.get<RevenueReport>(`/reports/revenue${qs(params)}`)
