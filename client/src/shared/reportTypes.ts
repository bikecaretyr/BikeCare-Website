// Report, dashboard and audit types; import them from './types'

export interface DashboardStats {
  totalJobs: number
  todayJobs: number
  totalRevenue: number
  todayRevenue: number
  pendingCredits: number
  lowStockCount: number
  pendingBookings: number
  pendingApprovals: number
  counterSales: { today: number; total: number }
}

export interface RevenueReport {
  totals: { totalRevenue?: number; totalJobs?: number; totalLabour?: number; totalSpares?: number }
  revenueByBrand: { _id: string; revenue: number; count: number }[]
  revenueByMode: { _id: string; revenue: number; count: number }[]
  revenueByService: { _id: string; revenue: number; count: number }[]
  revenueByMechanic: { _id: string; revenue: number; count: number }[]
  dailyRevenue: { _id: string; revenue: number; count: number }[]
  counterSales: CounterSales
}

/** Counter sales in a report period */
export interface CounterSales {
  count: number
  gross: number
  returned: number
  net: number
}

export interface AuditLog {
  _id: string
  actor: string
  /** Set when the actor is a user in the database */
  actorName?: string
  actorRole: string
  action: string
  targetModel?: string
  severity: string
  ipAddress?: string
  createdAt: string
}
