import type { CounterSales } from '@/shared/types'
import { fmtRupees } from '@/shared/utils/format'

export function CounterSalesCard({ sales }: { sales: CounterSales }) {
  const figures = [
    { label: 'Sales', value: String(sales.count), color: 'text-brand-ink' },
    { label: 'Gross', value: fmtRupees(sales.gross), color: 'text-fg' },
    { label: 'Returned', value: fmtRupees(sales.returned), color: 'text-danger' },
    { label: 'Net', value: fmtRupees(sales.net), color: 'text-success' },
  ]

  return (
    <div className="card p-4">
      <div className="card-title mb-3">Counter Sales</div>
      <dl className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {figures.map(f => (
          <div key={f.label}>
            <dt className="text-xs text-subtle uppercase tracking-widest">{f.label}</dt>
            <dd className={`font-heading text-xl font-bold ${f.color}`}>{f.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
