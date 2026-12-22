import type { ReactNode } from 'react'
import { BarChart, Sparkline } from '@/shared/ui'
import type { RevenueReport } from '@/shared/types'
import { PaymentModes } from './PaymentModes'

const Panel = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="card p-4">
    <div className="font-heading text-sm font-semibold mb-1">{title}</div>
    {children}
  </div>
)

const revenueChart = (rows: RevenueReport['revenueByBrand']) => (
  <BarChart data={rows} labelKey="_id" valueKey="revenue" prefix="₹" />
)

export function RevenueCharts({ report }: { report: RevenueReport }) {
  return (
    <>
      <div className="grid lg:grid-cols-2 gap-5">
        <Panel title="Revenue by Brand">{revenueChart(report.revenueByBrand)}</Panel>
        <Panel title="By Service Type">{revenueChart(report.revenueByService)}</Panel>
        <Panel title="Top Mechanics">{revenueChart(report.revenueByMechanic)}</Panel>
        <Panel title="Payment Modes">
          <PaymentModes modes={report.revenueByMode} />
        </Panel>
      </div>
      <Panel title="Daily Revenue">
        <Sparkline data={report.dailyRevenue} />
      </Panel>
    </>
  )
}
