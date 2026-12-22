import { useState } from 'react'
import { useSave } from '@/shared/api/useSave'
import { QueryState, Spinner, StatusBadge, Modal, Field, FormActions } from '@/shared/ui'
import type { ApprovalRequest, Branch } from '@/shared/types'
import { fmtDate } from '@/shared/utils/format'
import { reviewApproval } from '../api'
import { useApprovals } from '../queries'

export function ApprovalsPage() {
  const [statusFilter, setStatusFilter] = useState('Pending')
  const [selected, setSelected] = useState<ApprovalRequest | null>(null)
  const [note, setNote] = useState('')

  const { data: requests = [], isLoading, error, refetch } = useApprovals(statusFilter)

  const save = useSave({
    mutationFn: (action: 'approve' | 'reject') => reviewApproval(selected!._id, action, note),
    // Approving changes the job or part the request was about
    invalidates: ['approvals', 'jobs', 'parts', 'notifications'],
    success: data => data.message,
    onSuccess: () => {
      setSelected(null)
      setNote('')
    },
  })

  return (
    <div className="space-y-4 max-w-4xl">
      <h1 className="page-title">📝 Approval Requests</h1>
      <div className="flex gap-2">
        <select className="input w-auto text-xs" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
          <option value="">All</option>
        </select>
        <button className="btn-outline px-3 text-xs" onClick={() => refetch()}>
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
            <div key={request._id} className="card p-4 hover:border-amber/25 transition-colors">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-amber">
                      {request.type.replace(/_/g, ' ')}
                    </span>
                    <StatusBadge status={request.status} />
                  </div>
                  <div className="text-sm font-medium">
                    {request.requestedBy?.name}{' '}
                    <span className="text-gray-500 text-xs">({request.requestedBy?.role})</span>
                  </div>
                  <div className="text-xs text-gray-500 mt-0.5">
                    📍 {(request.branch as Branch)?.name || '—'} · {fmtDate(request.createdAt)}
                  </div>
                  {request.reason && <div className="text-xs text-gray-400 mt-1 italic">"{request.reason}"</div>}
                  {request.reviewNote && (
                    <div
                      className={`text-xs mt-1 px-2 py-1 rounded ${request.status === 'Rejected' ? 'bg-red-500/10 text-red-400' : 'bg-green-500/10 text-green-400'}`}
                    >
                      Review Note: {request.reviewNote}
                    </div>
                  )}
                </div>
                {request.status === 'Pending' && (
                  <button
                    className="btn-primary shrink-0 text-xs px-3 py-1.5"
                    onClick={() => {
                      setSelected(request)
                      setNote('')
                    }}
                  >
                    Review →
                  </button>
                )}
              </div>
              {request.requestedData && (
                <details className="mt-3">
                  <summary className="text-xs text-gray-500 cursor-pointer hover:text-gray-300">View changes</summary>
                  <pre className="mt-2 text-xs bg-[#090b10] border border-border rounded-lg p-3 overflow-x-auto text-gray-400 max-h-32">
                    {JSON.stringify(request.requestedData, null, 2)}
                  </pre>
                </details>
              )}
            </div>
          ))}
        </div>
      </QueryState>

      <Modal open={!!selected} onClose={() => setSelected(null)} title="Review Request">
        {selected && (
          <div className="space-y-4">
            <div className="bg-surface-2 rounded-lg p-3 text-sm space-y-1">
              <div>
                <span className="text-gray-500">Type: </span>
                <span className="font-bold uppercase text-amber">{selected.type.replace(/_/g, ' ')}</span>
              </div>
              <div>
                <span className="text-gray-500">From: </span>
                {selected.requestedBy?.name} ({selected.requestedBy?.role})
              </div>
              {selected.reason && (
                <div>
                  <span className="text-gray-500">Reason: </span>
                  {selected.reason}
                </div>
              )}
            </div>
            <Field label="Note (optional)">
              <textarea
                className="input resize-none"
                rows={2}
                placeholder="Reason for approval or rejection..."
                value={note}
                onChange={e => setNote(e.target.value)}
              />
            </Field>
            <FormActions>
              <button className="btn-outline" onClick={() => setSelected(null)}>
                Cancel
              </button>
              <button className="btn-danger" onClick={() => save.mutate('reject')} disabled={save.isPending}>
                ✕ Reject
              </button>
              <button className="btn-success" onClick={() => save.mutate('approve')} disabled={save.isPending}>
                {save.isPending ? <Spinner size="sm" /> : '✓ Approve'}
              </button>
            </FormActions>
          </div>
        )}
      </Modal>
    </div>
  )
}
