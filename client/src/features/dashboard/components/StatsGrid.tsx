import { useNavigate } from 'react-router-dom'
import { useAccess } from '@/features/auth'
import { StatCard } from '@/shared/ui'
import type { DashboardStats } from '@/shared/types'
import { fmtMoney } from '@/shared/utils/format'

export function StatsGrid({ stats, basePath }: { stats: DashboardStats; basePath: string }) {
  const { isGlobal } = useAccess()
  const navigate = useNavigate()
  const open = (page: string) => () => navigate(`${basePath}/${page}`)

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <StatCard icon="📋" label="Today's Jobs" value={stats.todayJobs} sub={`${stats.totalJobs} total`} />
      <StatCard
        icon="💰"
        label="Today's Revenue"
        value={fmtMoney(stats.todayRevenue)}
        color="text-green-400"
        sub={fmtMoney(stats.totalRevenue) + ' total'}
      />
      <StatCard
        icon="📝"
        label="Pending Approvals"
        value={stats.pendingApprovals}
        color="text-red-400"
        onClick={open('approvals')}
      />
      <StatCard
        icon="📅"
        label="Pending Bookings"
        value={stats.pendingBookings}
        color="text-blue-400"
        onClick={open('bookings')}
      />
      <StatCard
        icon="💳"
        label="Unpaid Credits"
        value={fmtMoney(stats.pendingCredits)}
        color="text-purple-400"
        onClick={isGlobal ? open('credits') : undefined}
      />
      <StatCard
        icon="⚠"
        label="Low Stock Parts"
        value={stats.lowStockCount}
        color={stats.lowStockCount ? 'text-red-400' : 'text-green-400'}
        onClick={open('inventory')}
      />
      <StatCard icon="🏍" label="Total Jobs" value={stats.totalJobs} color="text-gray-300" />
      <StatCard icon="💵" label="Total Revenue" value={fmtMoney(stats.totalRevenue)} color="text-green-400" />
      <StatCard
        icon="🧾"
        label="Counter Sales Today"
        value={fmtMoney(stats.counterSales.today)}
        color="text-green-400"
        onClick={open('sales')}
      />
      <StatCard
        icon="🛒"
        label="Counter Sales Total"
        value={fmtMoney(stats.counterSales.total)}
        color="text-green-400"
        onClick={open('sales')}
      />
    </div>
  )
}
