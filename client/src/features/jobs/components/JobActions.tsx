import type { JobCard } from '@/shared/types'
import { canCollect, isBillable, isClosed, NEXT_STATUS } from '../jobRules'
import type { OpenDialog } from './JobDialog'

const NEXT_LABEL: Record<string, string> = { 'In Progress': '→ Progress', Ready: '→ Ready', Delivered: '→ Deliver' }

export function JobActions({ job, open }: { job: JobCard; open: (dialog: OpenDialog) => void }) {
  const outline = 'btn-outline px-2 py-1 text-xs'
  const next = isClosed(job) ? undefined : NEXT_STATUS[job.status]

  return (
    <div className="flex flex-wrap gap-1">
      <button type="button" className={outline} onClick={() => open({ kind: 'edit', job })}>
        Edit
      </button>
      <button type="button" className={outline} onClick={() => open({ kind: 'sheet', job })}>
        📄 Job Sheet
      </button>
      {isBillable(job) && (
        <button type="button" className={outline} onClick={() => open({ kind: 'bill', job })}>
          🖨 Bill
        </button>
      )}
      {next && (
        <button
          type="button"
          className="btn-primary px-2 py-1 text-xs"
          onClick={() => open({ kind: 'edit', job, status: next })}
        >
          {NEXT_LABEL[next]}
        </button>
      )}
      {canCollect(job) && (
        <button type="button" className="btn-success px-2 py-1 text-xs" onClick={() => open({ kind: 'payment', job })}>
          💰 Payment
        </button>
      )}
    </div>
  )
}
