import {
  Banknote,
  Bike,
  CalendarDays,
  ClipboardCheck,
  ClipboardList,
  CreditCard,
  IndianRupee,
  ReceiptText,
  ShoppingCart,
  TriangleAlert,
} from 'lucide-react'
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
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
      <StatCard
        icon={<ClipboardList size={20} />}
        label="Today's Jobs"
        value={stats.todayJobs}
        sub={`${stats.totalJobs} total`}
      />
      <StatCard
        icon={<IndianRupee size={20} />}
        label="Today's Revenue"
        value={fmtMoney(stats.todayRevenue)}
        color="text-success"
        sub={fmtMoney(stats.totalRevenue) + ' total'}
      />
      <StatCard
        icon={<ClipboardCheck size={20} />}
        label="Pending Approvals"
        value={stats.pendingApprovals}
        color={stats.pendingApprovals ? 'text-danger' : undefined}
        onClick={open('approvals')}
      />
      <StatCard
        icon={<CalendarDays size={20} />}
        label="Pending Bookings"
        value={stats.pendingBookings}
        color={stats.pendingBookings ? 'text-info' : undefined}
        onClick={open('bookings')}
      />
      <StatCard
        icon={<CreditCard size={20} />}
        label="Unpaid Credits"
        value={fmtMoney(stats.pendingCredits)}
        color="text-accent"
        onClick={isGlobal ? open('credits') : undefined}
      />
      <StatCard
        icon={<TriangleAlert size={20} />}
        label="Low Stock Parts"
        value={stats.lowStockCount}
        color={stats.lowStockCount ? 'text-danger' : 'text-success'}
        onClick={open('inventory')}
      />
      <StatCard icon={<Bike size={20} />} label="Total Jobs" value={stats.totalJobs} />
      <StatCard
        icon={<Banknote size={20} />}
        label="Total Revenue"
        value={fmtMoney(stats.totalRevenue)}
        color="text-success"
      />
      <StatCard
        icon={<ReceiptText size={20} />}
        label="Counter Sales Today"
        value={fmtMoney(stats.counterSales.today)}
        color="text-success"
        onClick={open('sales')}
      />
      <StatCard
        icon={<ShoppingCart size={20} />}
        label="Counter Sales Total"
        value={fmtMoney(stats.counterSales.total)}
        color="text-success"
        onClick={open('sales')}
      />
    </div>
  )
}
