import type { CounterSales } from '@/shared/types'
import { fmtRupees } from '@/shared/utils/format'

export function CounterSalesCard({ sales }: { sales: CounterSales }) {
  const figures = [
    { label: 'Sales', value: String(sales.count), color: 'text-amber' },
    { label: 'Gross', value: fmtRupees(sales.gross), color: 'text-gray-100' },
    { label: 'Returned', value: fmtRupees(sales.returned), color: 'text-red-400' },
    { label: 'Net', value: fmtRupees(sales.net), color: 'text-green-400' },
  ]

  return (
    <div className="card p-4">
      <div className="font-heading text-sm font-semibold mb-3">🧾 Counter Sales</div>
      <dl className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {figures.map(f => (
          <div key={f.label}>
            <dt className="text-xs text-gray-500 uppercase tracking-widest">{f.label}</dt>
            <dd className={`font-heading text-xl font-bold ${f.color}`}>{f.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
