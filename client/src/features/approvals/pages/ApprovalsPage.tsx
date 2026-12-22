import { useState } from 'react'
import { QueryState } from '@/shared/ui'
import type { ApprovalRequest, Branch } from '@/shared/types'
import { fmtDate } from '@/shared/utils/format'
import { APPROVAL_STATUSES } from '../components/request'
import { RequestCard } from '../components/RequestCard'
import { ReviewModal } from '../components/ReviewModal'
import { useReviewQueue } from '../components/useReviewQueue'

export function ApprovalsPage() {
  const [status, setStatus] = useState<ApprovalRequest['status'] | ''>('Pending')
  const [selected, setSelected] = useState<ApprovalRequest | null>(null)
  const { requests, isLoading, error, refetch } = useReviewQueue(status)

  return (
    <div className="space-y-4 max-w-4xl">
      <h1 className="page-title">📝 Approval Requests</h1>
      <div className="flex gap-2">
        <select
          className="input w-auto text-xs"
          aria-label="Status"
          value={status}
          onChange={e => setStatus(e.target.value as ApprovalRequest['status'] | '')}
        >
          {APPROVAL_STATUSES.map(s => (
            <option key={s}>{s}</option>
          ))}
          <option value="">All</option>
        </select>
        <button type="button" className="btn-outline px-3 text-xs" aria-label="Refresh" onClick={refetch}>
          ↺
        </button>
      </div>

      <QueryState
        isLoading={isLoading}
        error={error}
        onRetry={refetch}
        isEmpty={requests.length === 0}
        emptyIcon="✅"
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
                    Review →
                  </button>
                )
              }
            >
              <div className="text-sm">
                {request.requestedBy?.name} <span className="text-gray-500 text-xs">({request.requestedBy?.role})</span>
              </div>
              <div className="text-xs text-gray-500 mt-0.5">
                📍 {(request.branch as Branch | undefined)?.name ?? '—'} · {fmtDate(request.createdAt)}
              </div>
              {request.reason && <div className="text-xs text-gray-400 mt-1 italic">"{request.reason}"</div>}
            </RequestCard>
          ))}
        </div>
      </QueryState>

      {selected && <ReviewModal request={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}
