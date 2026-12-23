import type { RevenueReport } from '@/shared/types'
import { fmtMoney } from '@/shared/utils/format'
import { sumOf } from '@/shared/utils/money'

export function PaymentModes({ modes }: { modes: RevenueReport['revenueByMode'] }) {
  const total = sumOf(modes.map(mode => mode.revenue || 0))

  return (
    <div className="space-y-2 mt-2">
      {modes.map(mode => {
        const percent = total ? ((mode.revenue / total) * 100).toFixed(0) : 0
        return (
          <div key={mode._id} className="flex items-center justify-between text-sm">
            <span className="text-muted">{mode._id}</span>
            <div className="flex items-center gap-2">
              <div className="w-20 bg-surface-3 rounded h-1.5 overflow-hidden">
                <div className="h-full bg-brand rounded" style={{ width: `${percent}%` }} />
              </div>
              <span className="text-xs text-subtle w-8 text-right">{percent}%</span>
              <span className="font-heading text-sm font-bold text-brand-ink w-14 text-right">
                {fmtMoney(mode.revenue)}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
