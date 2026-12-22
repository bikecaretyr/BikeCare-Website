import { useState } from 'react'
import { QueryState } from '@/shared/ui'
import { APPROVAL_STATUSES } from '../components/request'
import { RequestCard } from '../components/RequestCard'
import { useMyApprovals } from '../queries'

export function MyRequestsPage() {
  const [status, setStatus] = useState('')
  const { data: requests = [], isLoading, error, refetch } = useMyApprovals(status)

  return (
    <div className="space-y-3">
      <div className="page-title">📝 My Requests</div>
      <p className="text-xs text-gray-400 bg-surface border border-border rounded-lg px-3 py-2">
        Your modification requests are reviewed by admin before being applied.
      </p>
      <div className="card p-3">
        <select className="input" aria-label="Status" value={status} onChange={e => setStatus(e.target.value)}>
          <option value="">All</option>
          {APPROVAL_STATUSES.map(s => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <QueryState
        isLoading={isLoading}
        error={error}
        onRetry={refetch}
        isEmpty={requests.length === 0}
        emptyIcon="📝"
        emptyText="No requests yet"
      >
        <div className="space-y-2">
          {requests.map(request => (
            <RequestCard key={request._id} request={request} noteLabel="Admin">
              <div className="text-xs text-gray-400">
                Submitted: {new Date(request.createdAt).toLocaleString('en-IN')}
                {request.reason && ` · ${request.reason}`}
              </div>
            </RequestCard>
          ))}
        </div>
      </QueryState>
    </div>
  )
}
