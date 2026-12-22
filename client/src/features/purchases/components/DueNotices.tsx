import type { PurchaseSummary } from '../api'

/** Warns about unpaid purchases that are late or due within 3 days */
export function DueNotices({ summary }: { summary?: PurchaseSummary }) {
  if (!summary?.overdue && !summary?.dueSoon) return null
  return (
    <div className="space-y-2 text-xs">
      {summary.overdue > 0 && (
        <p className="bg-danger/10 border border-danger/20 text-danger rounded-lg px-3 py-2">
          Purchase payments overdue: {summary.overdue}
        </p>
      )}
      {summary.dueSoon > 0 && (
        <p className="bg-brand/5 border border-brand/20 text-brand-ink rounded-lg px-3 py-2">
          Purchase payments due within 3 days: {summary.dueSoon}
        </p>
      )}
    </div>
  )
}
