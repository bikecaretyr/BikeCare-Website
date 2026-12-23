import { ClipboardList, IndianRupee, Settings, Wrench } from 'lucide-react'
import { useState } from 'react'
import { PageHeader, QueryState, StatCard } from '@/shared/ui'
import { fmtMoney } from '@/shared/utils/format'
import { CounterSalesCard } from '../components/CounterSalesCard'
import { RevenueCharts } from '../components/RevenueCharts'
import { useRevenueReport } from '../queries'

export function ReportsPage() {
  const [period, setPeriod] = useState('month')
  const { data, isLoading, error, refetch } = useRevenueReport({ period })

  return (
    <div className="space-y-5">
      <PageHeader
        title="Reports"
        actions={
          <select className="input w-auto" aria-label="Period" value={period} onChange={e => setPeriod(e.target.value)}>
            <option value="today">Today</option>
            <option value="week">Last 7 Days</option>
            <option value="month">Last 30 Days</option>
            <option value="year">Last Year</option>
          </select>
        }
      />
      <QueryState isLoading={isLoading} error={error} onRetry={refetch}>
        {data && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <StatCard
                icon={<IndianRupee size={20} />}
                label="Total Revenue"
                value={fmtMoney(data.totals.totalRevenue ?? 0)}
                color="text-success"
              />
              <StatCard icon={<ClipboardList size={20} />} label="Total Jobs" value={data.totals.totalJobs ?? 0} />
              <StatCard
                icon={<Wrench size={20} />}
                label="Labour Revenue"
                value={fmtMoney(data.totals.totalLabour ?? 0)}
                color="text-info"
              />
              <StatCard
                icon={<Settings size={20} />}
                label="Spares Revenue"
                value={fmtMoney(data.totals.totalSpares ?? 0)}
                color="text-accent"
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
