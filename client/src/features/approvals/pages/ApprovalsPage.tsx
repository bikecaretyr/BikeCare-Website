import { ArrowRight, CircleCheck } from 'lucide-react'
import { RotateCw } from 'lucide-react'
import { useState } from 'react'
import { PageHeader, QueryState } from '@/shared/ui'
import type { ApprovalRequest, Branch } from '@/shared/types'
import { fmtDate } from '@/shared/utils/format'
import { APPROVAL_STATUSES } from '../components/request'
import { RequestCard } from '../components/RequestCard'
import { ReviewModal } from '../components/ReviewModal'
import { useApprovals } from '../queries'

export function ApprovalsPage() {
  const [status, setStatus] = useState('Pending')
  const [selected, setSelected] = useState<ApprovalRequest | null>(null)
  const { data: requests = [], isLoading, error, refetch } = useApprovals(status)

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <PageHeader title="Approval Requests" />
      <div className="card flex flex-wrap gap-2 p-3">
        <select
          className="input w-auto flex-1 sm:flex-none"
          aria-label="Status"
          value={status}
          onChange={e => setStatus(e.target.value)}
        >
          {APPROVAL_STATUSES.map(s => (
            <option key={s}>{s}</option>
          ))}
          <option>All</option>
        </select>
        <button type="button" className="btn-outline" onClick={() => refetch()}>
          <RotateCw size={15} aria-hidden />
          Refresh
        </button>
      </div>

      <QueryState
        isLoading={isLoading}
        error={error}
        onRetry={refetch}
        isEmpty={requests.length === 0}
        emptyIcon={<CircleCheck size={26} />}
        emptyText="No requests"
      >
        <div className="space-y-3">
          {requests.map(request => (
            <RequestCard
              key={request._id}
              request={request}
              noteLabel="Review Note"
              action={
                request.status === 'Pending' && (
                  <button
                    type="button"
                    className="btn-primary shrink-0 text-xs px-3 py-1.5"
                    onClick={() => setSelected(request)}
                  >
                    Review
                    <ArrowRight size={14} aria-hidden />
                  </button>
                )
              }
            >
              <div className="text-sm">
                {request.requestedBy?.name} <span className="text-subtle text-xs">({request.requestedBy?.role})</span>
              </div>
              <div className="text-xs text-subtle mt-0.5">
                {(request.branch as Branch | undefined)?.name ?? '—'} · {fmtDate(request.createdAt)}
              </div>
              {request.reason && <div className="text-xs text-muted mt-1 italic">"{request.reason}"</div>}
            </RequestCard>
          ))}
        </div>
      </QueryState>

      {selected && <ReviewModal request={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}
