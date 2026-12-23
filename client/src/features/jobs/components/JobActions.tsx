import { ArrowRight, FileText, Printer, Wallet } from 'lucide-react'
import type { JobCard } from '@/shared/types'
import { canCollect, isBillable, isClosed, NEXT_STATUS } from '../jobRules'
import type { OpenDialog } from './JobDialog'

const NEXT_LABEL: Record<string, string> = { 'In Progress': 'Progress', Ready: 'Ready', Delivered: 'Deliver' }

export function JobActions({ job, open }: { job: JobCard; open: (dialog: OpenDialog) => void }) {
  const outline = 'btn-outline gap-1.5 px-2.5 py-1 text-xs'
  const next = isClosed(job) ? undefined : NEXT_STATUS[job.status]

  return (
    <div className="flex flex-wrap gap-1">
      <button type="button" className={outline} onClick={() => open({ kind: 'edit', job })}>
        Edit
      </button>
      <button type="button" className={outline} onClick={() => open({ kind: 'sheet', job })}>
        <FileText size={14} aria-hidden />
        Job Sheet
      </button>
      {isBillable(job) && (
        <button type="button" className={outline} onClick={() => open({ kind: 'bill', job })}>
          <Printer size={14} aria-hidden />
          Bill
        </button>
      )}
      {next && (
        <button
          type="button"
          className="btn-primary gap-1.5 px-2.5 py-1 text-xs"
          onClick={() => open({ kind: 'edit', job, status: next })}
        >
          <ArrowRight size={14} aria-hidden />
          {NEXT_LABEL[next]}
        </button>
      )}
      {canCollect(job) && (
        <button
          type="button"
          className="btn-success gap-1.5 px-2.5 py-1 text-xs"
          onClick={() => open({ kind: 'payment', job })}
        >
          <Wallet size={14} aria-hidden />
          Payment
        </button>
      )}
    </div>
  )
}
