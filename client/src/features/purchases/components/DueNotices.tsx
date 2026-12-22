import type { PurchaseSummary } from '../api'

/** Warns about unpaid purchases that are late or due within 3 days */
export function DueNotices({ summary }: { summary?: PurchaseSummary }) {
  if (!summary?.overdue && !summary?.dueSoon) return null
  return (
    <div className="space-y-2 text-xs">
      {summary.overdue > 0 && (
        <p className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg px-3 py-2">
          ⚠ Purchase payments overdue: {summary.overdue}
        </p>
      )}
      {summary.dueSoon > 0 && (
        <p className="bg-amber/5 border border-amber/20 text-amber rounded-lg px-3 py-2">
          ⏳ Purchase payments due within 3 days: {summary.dueSoon}
        </p>
      )}
    </div>
  )
}
