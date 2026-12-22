import { useState } from 'react'
import { QueryState, StatCard } from '@/shared/ui'
import { fmtMoney } from '@/shared/utils/format'
import { CounterSalesCard } from '../components/CounterSalesCard'
import { RevenueCharts } from '../components/RevenueCharts'
import { useRevenueReport } from '../queries'

export function ReportsPage() {
  const [period, setPeriod] = useState('month')
  const { data, isLoading, error, refetch } = useRevenueReport({ period })

  return (
    <div className="space-y-5 max-w-7xl">
      <div className="flex items-center justify-between gap-3">
        <h1 className="page-title mb-0">📈 Reports</h1>
        <select
          className="input w-auto text-xs"
          aria-label="Period"
          value={period}
          onChange={e => setPeriod(e.target.value)}
        >
          <option value="today">Today</option>
          <option value="week">Last 7 Days</option>
          <option value="month">Last 30 Days</option>
          <option value="year">Last Year</option>
        </select>
      </div>
      <QueryState isLoading={isLoading} error={error} onRetry={refetch}>
        {data && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <StatCard
                icon="💰"
                label="Total Revenue"
                value={fmtMoney(data.totals.totalRevenue ?? 0)}
                color="text-green-400"
              />
              <StatCard icon="📋" label="Total Jobs" value={data.totals.totalJobs ?? 0} />
              <StatCard
                icon="🔧"
                label="Labour Revenue"
                value={fmtMoney(data.totals.totalLabour ?? 0)}
                color="text-blue-400"
              />
              <StatCard
                icon="⚙️"
                label="Spares Revenue"
                value={fmtMoney(data.totals.totalSpares ?? 0)}
                color="text-purple-400"
              />
            </div>
            <CounterSalesCard sales={data.counterSales} />
            <RevenueCharts report={data} />
          </div>
        )}
      </QueryState>
    </div>
  )
}
